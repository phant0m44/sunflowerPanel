import * as THREE from 'three';
import { degToRad } from '../physics/solarMath.js';

const UP_VEC = new THREE.Vector3(0, 1, 0);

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

export function createSolarRays() {
  const group = new THREE.Group();
  group.name = 'Solar_Rays_System';

  const raysGroup = new THREE.Group();
  group.add(raysGroup);

  const shaftGeo = new THREE.CylinderGeometry(0.02, 0.02, 7.6, 8);
  shaftGeo.translate(0, 3.8, 0);
  const headGeo = new THREE.ConeGeometry(0.09, 0.34, 10);
  headGeo.rotateX(Math.PI);
  headGeo.translate(0, 0.17, 0);
  const pulseGeo = new THREE.CylinderGeometry(0.042, 0.042, 1.35, 8);

  const rayShaftMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const rayPulseMat = new THREE.MeshBasicMaterial({
    color: 0xfef9c3,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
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
          [-1.3, -0.7], [0, -0.7], [1.3, -0.7],
          [-1.3, 0.7], [0, 0.7], [1.3, 0.7]
        ]
      : [
          [-1.2, -0.4], [0, 0.5], [1.2, -0.4]
        ];

    let idx = 0;
    for (const p of positions) {
      for (const [ox, oz] of offsets) {
        const holder = new THREE.Group();
        holder.position.set(p.x + ox, 2.05, p.z + oz);

        const shaft = new THREE.Mesh(shaftGeo, rayShaftMat);
        const head = new THREE.Mesh(headGeo, rayShaftMat);
        const pulse = new THREE.Mesh(pulseGeo, rayPulseMat);
        holder.add(shaft, head, pulse);
        raysGroup.add(holder);

        rayItems.push({
          holder,
          pulse,
          phase: (idx * 0.23) % 1
        });
        idx += 1;
      }
    }
  }

  // Central panel normal vector (n), sun vector (s), and theta sector arc
  const diagGroup = new THREE.Group();
  diagGroup.position.set(0, 2.05, 0);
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
  const quatTmp = new THREE.Quaternion();
  const arcVec = new THREE.Vector3();
  const midVec = new THREE.Vector3();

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
      cloudiness
    }) {
      const visible = Boolean(enabled && solarPos.isDaylight && solarPos.alphaSDeg > 1.0);
      group.visible = visible;
      if (!visible) return;

      const elevFade = Math.min(1, Math.max(0.18, (solarPos.alphaSDeg - 1) / 16));
      const cloudFade = 1 - 0.76 * Math.min(1, Math.max(0, cloudiness));
      const strength = elevFade * cloudFade;

      rayShaftMat.opacity = 0.36 * strength;
      rayPulseMat.opacity = 0.78 * strength;

      quatTmp.setFromUnitVectors(UP_VEC, sunDir);
      for (let i = 0; i < rayItems.length; i += 1) {
        const item = rayItems[i];
        item.holder.quaternion.copy(quatTmp);
        const t = (elapsed * 0.75 + item.phase) % 1;
        item.pulse.position.y = 7.1 * (1 - t) + 0.5;
      }

      // Compute panel normal matching geographic world axes: +X East, +Y Up, +Z South
      const beta = degToRad(panelTiltDeg);
      const gamma = degToRad(panelAzimuthDeg);
      panelNormal.set(
        -Math.sin(beta) * Math.sin(gamma),
        Math.cos(beta),
        Math.sin(beta) * Math.cos(gamma)
      ).normalize();

      diagGroup.position.set(0, 1.98, 0).addScaledVector(panelNormal, 0.14);

      normalArrow.group.quaternion.setFromUnitVectors(UP_VEC, panelNormal);
      sunArrow.group.quaternion.setFromUnitVectors(UP_VEC, sunDir);

      const clampedCos = Math.max(-1, Math.min(1, panelNormal.dot(sunDir)));
      const thetaRad = Math.acos(clampedCos);
      const thetaDeg = (thetaRad * 180) / Math.PI;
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
