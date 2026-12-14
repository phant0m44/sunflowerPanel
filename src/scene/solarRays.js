import * as THREE from 'three';
import { degToRad } from '../physics/solarMath.js';

const UP_VEC = new THREE.Vector3(0, 1, 0);
const PIVOT_Y = 1.9734;
const GLASS_OFFSET = 0.185;

function createAngleLabelSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 76;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.0, 0.48, 1);
  sprite.renderOrder = 10;

  let lastKey = '';

  function redraw(thetaDeg, cosTheta) {
    const key = `${thetaDeg.toFixed(1)}|${cosTheta.toFixed(2)}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.beginPath();
    ctx.roundRect(6, 6, 308, 64, 32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`θ=${thetaDeg.toFixed(1)}°  cos θ=${cosTheta.toFixed(2)}`, 160, 39);
    tex.needsUpdate = true;
  }

  redraw(0, 1);
  return { sprite, redraw };
}

function createArrow(colorHex, length = 2.1, headLen = 0.28, headRad = 0.085) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false
  });
  const shaftLen = Math.max(0.2, length - headLen);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, shaftLen, 10),
    mat
  );
  shaft.position.y = shaftLen / 2;
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(headRad, headLen, 12),
    mat
  );
  head.position.y = shaftLen + headLen / 2;
  group.add(shaft, head);
  return { group, mat };
}

function createGlowSpotTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 248, 196, 0.9)');
  grad.addColorStop(0.45, 'rgba(253, 224, 71, 0.35)');
  grad.addColorStop(1.0, 'rgba(251, 191, 36, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSolarRays() {
  const group = new THREE.Group();
  group.name = 'Solar_Rays_System';

  const raysGroup = new THREE.Group();
  group.add(raysGroup);

  const RAY_LEN = 9.6;
  const beamGeo = new THREE.CylinderGeometry(0.24, 0.34, RAY_LEN, 16, 1, true);
  beamGeo.translate(0, RAY_LEN / 2, 0);

  const beamUniforms = {
    uTime: { value: 0 },
    uStrength: { value: 1.0 },
    uSunColor: { value: new THREE.Color(0xffe8a3) }
  };

  const beamMat = new THREE.ShaderMaterial({
    uniforms: beamUniforms,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uStrength;
      uniform vec3 uSunColor;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewPos);
        float edgeSoft = pow(max(0.0001, abs(dot(n, v))), 2.8);
        float topFade = smoothstep(1.0, 0.45, vUv.y);
        float bottomFade = smoothstep(0.0, 0.08, vUv.y);
        float f1 = 0.55 + 0.45 * sin(vUv.y * 10.0 + uTime * 2.4 + vUv.x * 6.2831);
        float f2 = 0.55 + 0.45 * sin(vUv.y * 17.0 - uTime * 3.1 + vUv.x * 12.566);
        float pulse = f1 * 0.65 + f2 * 0.35;
        float impactGlow = exp(-vUv.y * 8.5) * 0.55;
        float alpha = edgeSoft * topFade * bottomFade * (0.18 * pulse + impactGlow * 0.35) * uStrength;
        vec3 col = mix(uSunColor, vec3(1.0, 0.98, 0.90), 0.35 * pulse + impactGlow * 0.5);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  const spotGeo = new THREE.PlaneGeometry(1.1, 1.1);
  const spotMat = new THREE.MeshBasicMaterial({
    map: createGlowSpotTexture(),
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  let rayItems = [];

  function rebuildForPanels(panelPositions) {
    while (raysGroup.children.length > 0) {
      raysGroup.remove(raysGroup.children[0]);
    }
    rayItems = [];

    const positions = panelPositions && panelPositions.length > 0
      ? panelPositions
      : [{ x: 0, z: 0 }];

    const offsets = positions.length <= 4
      ? [
          [-1.85, -0.85], [0, -0.85], [1.85, -0.85],
          [-1.85, 0.85], [0, 0.85], [1.85, 0.85]
        ]
      : [
          [-1.6, -0.6], [0, 0.6], [1.6, -0.6]
        ];

    for (const p of positions) {
      for (const [su, sv] of offsets) {
        const beam = new THREE.Mesh(beamGeo, beamMat);
        const spot = new THREE.Mesh(spotGeo, spotMat);
        raysGroup.add(beam, spot);
        rayItems.push({ baseX: p.x, baseZ: p.z, su, sv, beam, spot });
      }
    }
  }

  // Central panel normal vector (n), sun vector (s), and theta sector arc
  const diagGroup = new THREE.Group();
  diagGroup.position.set(0, PIVOT_Y, 0);
  group.add(diagGroup);

  const normalArrow = createArrow(0x38bdf8, 2.15);
  const sunArrow = createArrow(0xfacc15, 2.15);
  diagGroup.add(normalArrow.group, sunArrow.group);

  const ARC_SEGMENTS = 24;
  const ARC_RADIUS = 1.38;

  const sectorGeo = new THREE.BufferGeometry();
  const sectorPos = new Float32Array((ARC_SEGMENTS + 2) * 3);
  const sectorIndices = [];
  for (let i = 1; i <= ARC_SEGMENTS; i += 1) {
    sectorIndices.push(0, i, i + 1);
  }
  sectorGeo.setAttribute('position', new THREE.BufferAttribute(sectorPos, 3));
  sectorGeo.setIndex(sectorIndices);
  const sectorMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const sectorMesh = new THREE.Mesh(sectorGeo, sectorMat);
  diagGroup.add(sectorMesh);

  const arcLineGeo = new THREE.BufferGeometry();
  const arcLinePos = new Float32Array((ARC_SEGMENTS + 1) * 3);
  arcLineGeo.setAttribute('position', new THREE.BufferAttribute(arcLinePos, 3));
  const arcLineMat = new THREE.LineBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.9
  });
  const arcLine = new THREE.Line(arcLineGeo, arcLineMat);
  diagGroup.add(arcLine);

  const angleLabel = createAngleLabelSprite();
  diagGroup.add(angleLabel.sprite);

  const panelNormal = new THREE.Vector3();
  const panelU = new THREE.Vector3();
  const panelV = new THREE.Vector3();
  const quatRay = new THREE.Quaternion();
  const quatSpot = new THREE.Quaternion();
  const arcVec = new THREE.Vector3();
  const midVec = new THREE.Vector3();
  const PLANE_UP = new THREE.Vector3(0, 0, 1);

  rebuildForPanels([{ x: 0, z: 0 }]);

  return {
    group,
    rebuildForPanels,
    update({
      enabled,
      elapsed,
      solarPos,
      sunDir,
      panelTiltDeg,
      panelAzimuthDeg,
      cosTheta,
      cloudiness,
      sunColor
    }) {
      const beta = degToRad(panelTiltDeg);
      const gamma = degToRad(panelAzimuthDeg);

      panelNormal.set(
        -Math.sin(beta) * Math.sin(gamma),
        Math.cos(beta),
        Math.sin(beta) * Math.cos(gamma)
      ).normalize();

      const frontDot = panelNormal.dot(sunDir);
      const visible = Boolean(
        enabled && solarPos.isDaylight && solarPos.alphaSDeg > 1.0 && frontDot > 0.03
      );
      group.visible = visible;
      if (!visible) return;

      const elevFade = Math.min(1, Math.max(0.18, (solarPos.alphaSDeg - 1) / 16));
      const cloudFade = 1 - 0.76 * Math.min(1, Math.max(0, cloudiness));
      const frontFade = Math.min(1, (frontDot - 0.03) / 0.15);
      const strength = elevFade * cloudFade * frontFade;

      beamUniforms.uTime.value = elapsed;
      beamUniforms.uStrength.value = strength;
      if (sunColor) {
        beamUniforms.uSunColor.value.copy(sunColor);
        spotMat.color.copy(sunColor);
      }
      spotMat.opacity = 0.34 * strength;

      // Tangent basis of the panel glass plane
      panelU.set(Math.cos(gamma), 0, Math.sin(gamma)).normalize();
      panelV.set(
        Math.cos(beta) * Math.sin(gamma),
        Math.sin(beta),
        -Math.cos(beta) * Math.cos(gamma)
      ).normalize();

      quatRay.setFromUnitVectors(UP_VEC, sunDir);
      quatSpot.setFromUnitVectors(PLANE_UP, panelNormal);

      for (let i = 0; i < rayItems.length; i += 1) {
        const item = rayItems[i];
        const hx = item.baseX + panelNormal.x * GLASS_OFFSET + panelU.x * item.su + panelV.x * item.sv;
        const hy = PIVOT_Y + panelNormal.y * GLASS_OFFSET + panelU.y * item.su + panelV.y * item.sv;
        const hz = item.baseZ + panelNormal.z * GLASS_OFFSET + panelU.z * item.su + panelV.z * item.sv;

        item.beam.position.set(hx, hy, hz);
        item.beam.quaternion.copy(quatRay);

        item.spot.position.set(
          hx + panelNormal.x * 0.012,
          hy + panelNormal.y * 0.012,
          hz + panelNormal.z * 0.012
        );
        item.spot.quaternion.copy(quatSpot);
      }

      diagGroup.position.set(0, PIVOT_Y, 0).addScaledVector(panelNormal, GLASS_OFFSET + 0.02);

      normalArrow.group.quaternion.setFromUnitVectors(UP_VEC, panelNormal);
      sunArrow.group.quaternion.setFromUnitVectors(UP_VEC, sunDir);

      const clampedCos = Math.max(-1, Math.min(1, frontDot));
      const thetaDeg = (Math.acos(clampedCos) * 180) / Math.PI;
      const displayCos = Math.max(0, cosTheta);

      const showArc = thetaDeg > 1.0 && thetaDeg < 178.0;
      sectorMesh.visible = showArc;
      arcLine.visible = showArc;

      if (showArc) {
        sectorPos[0] = 0;
        sectorPos[1] = 0;
        sectorPos[2] = 0;
        for (let i = 0; i <= ARC_SEGMENTS; i += 1) {
          const frac = i / ARC_SEGMENTS;
          arcVec.copy(panelNormal).lerp(sunDir, frac).normalize().multiplyScalar(ARC_RADIUS);
          const sIdx = (i + 1) * 3;
          sectorPos[sIdx] = arcVec.x;
          sectorPos[sIdx + 1] = arcVec.y;
          sectorPos[sIdx + 2] = arcVec.z;

          const lIdx = i * 3;
          arcLinePos[lIdx] = arcVec.x;
          arcLinePos[lIdx + 1] = arcVec.y;
          arcLinePos[lIdx + 2] = arcVec.z;
        }
        sectorGeo.attributes.position.needsUpdate = true;
        arcLineGeo.attributes.position.needsUpdate = true;

        midVec.copy(panelNormal).add(sunDir).normalize().multiplyScalar(ARC_RADIUS + 0.42);
        angleLabel.sprite.position.copy(midVec);
      } else {
        angleLabel.sprite.position.copy(panelNormal).multiplyScalar(2.45);
      }

      sectorMat.opacity = 0.26 * strength;
      arcLineMat.opacity = 0.9 * strength;
      angleLabel.redraw(thetaDeg, displayCos);
    }
  };
}
