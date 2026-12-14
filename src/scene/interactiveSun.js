import * as THREE from 'three';
import { degToRad, solarPosition, sunriseSunsetHours } from '../physics/solarMath.js';

export const SKY_RADIUS = 260;
const DOME_CENTER = new THREE.Vector3(0, 1.4, 0);

/**
 * Geographic direction vector to the Sun:
 * +X = East, -X = West, +Y = Up, +Z = South (gamma = 0), -Z = North.
 */
export function sunDirectionFromAngles(alphaSDeg, gammaSDeg) {
  const alpha = degToRad(alphaSDeg);
  const gamma = degToRad(gammaSDeg);
  const cosA = Math.cos(alpha);
  return new THREE.Vector3(
    -cosA * Math.sin(gamma),
    Math.sin(alpha),
    cosA * Math.cos(gamma)
  ).normalize();
}

function createSunCoronaTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 12, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 252, 224, 1.0)');
  grad.addColorStop(0.18, 'rgba(255, 220, 110, 0.92)');
  grad.addColorStop(0.45, 'rgba(255, 165, 45, 0.38)');
  grad.addColorStop(1.0, 'rgba(255, 140, 20, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createInteractiveSun({
  camera,
  domElement,
  orbitControls,
  onDragSolarTime,
  onDragStateChange
}) {
  const group = new THREE.Group();
  group.name = 'Interactive_Sun_System';

  // Core Sun sphere (HDR-bright for UnrealBloomPass, ignored by GTAO)
  const sunGeo = new THREE.SphereGeometry(10.5, 32, 32);
  const sunMat = new THREE.MeshBasicMaterial({
    color: 0xfff8d6,
    toneMapped: false,
    depthWrite: false,
    fog: false
  });
  const sunMesh = new THREE.Mesh(sunGeo, sunMat);
  sunMesh.renderOrder = 2;
  group.add(sunMesh);

  // Dual-layer corona glow sprites
  const coronaTex = createSunCoronaTexture();
  const coronaMat = new THREE.SpriteMaterial({
    map: coronaTex,
    transparent: true,
    depthWrite: false,
    fog: false,
    blending: THREE.AdditiveBlending
  });
  const coronaSprite = new THREE.Sprite(coronaMat);
  coronaSprite.scale.set(46, 46, 1);
  coronaSprite.renderOrder = 3;
  sunMesh.add(coronaSprite);

  const outerGlowMat = new THREE.SpriteMaterial({
    map: coronaTex,
    color: 0xffb732,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    fog: false,
    blending: THREE.AdditiveBlending
  });
  const outerGlowSprite = new THREE.Sprite(outerGlowMat);
  outerGlowSprite.scale.set(88, 88, 1);
  outerGlowSprite.renderOrder = 3;
  sunMesh.add(outerGlowSprite);

  // Larger invisible hit sphere for easy mouse grabbing at R=260m
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(26, 16, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  sunMesh.add(hitMesh);

  // Invisible celestial dome for raycasting drag direction
  const domeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SKY_RADIUS, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.BackSide })
  );
  domeMesh.position.copy(DOME_CENTER);
  group.add(domeMesh);

  // Dashed daily trajectory arc
  const arcGeo = new THREE.BufferGeometry();
  const arcMat = new THREE.LineDashedMaterial({
    color: 0xfbbf24,
    dashSize: 5.5,
    gapSize: 3.0,
    transparent: true,
    opacity: 0.78,
    fog: false
  });
  const arcLine = new THREE.Line(arcGeo, arcMat);
  arcLine.renderOrder = 1;
  group.add(arcLine);

  // Horizon sunrise/sunset markers
  const markerGeo = new THREE.SphereGeometry(2.2, 14, 14);
  const markerMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.78,
    fog: false
  });
  const sunriseMarker = new THREE.Mesh(markerGeo, markerMat);
  const sunsetMarker = new THREE.Mesh(markerGeo, markerMat);
  sunriseMarker.renderOrder = 1;
  sunsetMarker.renderOrder = 1;
  group.add(sunriseMarker, sunsetMarker);

  let currentLat = 50.45;
  let currentDay = 172;
  let isDragging = false;
  let isHovered = false;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function updatePointer(ev) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function solveTimeForDirection(targetDir) {
    const { sunrise, sunset } = sunriseSunsetHours(currentLat, currentDay);
    const tMin = Math.max(0.2, sunrise);
    const tMax = Math.min(23.8, sunset);

    const score = (t) => {
      const pos = solarPosition(currentLat, currentDay, t);
      const dir = sunDirectionFromAngles(pos.alphaSDeg, pos.gammaSDeg);
      return dir.dot(targetDir);
    };

    const steps = 48;
    let bestT = (tMin + tMax) * 0.5;
    let bestDot = -2;
    for (let i = 0; i <= steps; i += 1) {
      const t = tMin + ((tMax - tMin) * i) / steps;
      const d = score(t);
      if (d > bestDot) {
        bestDot = d;
        bestT = t;
      }
    }

    // Golden-section local refinement around coarse best
    const halfStep = (tMax - tMin) / steps;
    let a = Math.max(tMin, bestT - halfStep);
    let b = Math.min(tMax, bestT + halfStep);
    const phi = (Math.sqrt(5) - 1) / 2;
    for (let iter = 0; iter < 10; iter += 1) {
      const c = b - phi * (b - a);
      const d = a + phi * (b - a);
      if (score(c) > score(d)) {
        b = d;
      } else {
        a = c;
      }
    }
    return (a + b) * 0.5;
  }

  function onPointerDown(ev) {
    if (ev.button !== 0) return;
    updatePointer(ev);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(hitMesh, false);
    if (hits.length > 0) {
      isDragging = true;
      orbitControls.enabled = false;
      domElement.style.cursor = 'grabbing';
      if (domElement.setPointerCapture) {
        try {
          domElement.setPointerCapture(ev.pointerId);
        } catch {
          // Ignore synthetic pointer events
        }
      }
      onDragStateChange?.(true);
    }
  }

  function onPointerMove(ev) {
    updatePointer(ev);
    raycaster.setFromCamera(pointer, camera);

    if (isDragging) {
      const hits = raycaster.intersectObject(domeMesh, false);
      if (hits.length > 0) {
        const dir = hits[0].point.clone().sub(DOME_CENTER).normalize();
        const t = solveTimeForDirection(dir);
        onDragSolarTime?.(t);
      }
      return;
    }

    const hits = raycaster.intersectObject(hitMesh, false);
    const nextHover = hits.length > 0 && sunMesh.visible;
    if (nextHover !== isHovered) {
      isHovered = nextHover;
      domElement.style.cursor = isHovered ? 'grab' : '';
      const s = isHovered ? 54 : 46;
      const os = isHovered ? 102 : 88;
      coronaSprite.scale.set(s, s, 1);
      outerGlowSprite.scale.set(os, os, 1);
    }
  }

  function onPointerUp(ev) {
    if (!isDragging) return;
    isDragging = false;
    orbitControls.enabled = true;
    domElement.style.cursor = isHovered ? 'grab' : '';
    if (domElement.hasPointerCapture?.(ev.pointerId)) {
      domElement.releasePointerCapture(ev.pointerId);
    }
    onDragStateChange?.(false);
  }

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  function updateTrajectoryArc(latDeg, N) {
    currentLat = latDeg;
    currentDay = N;
    const { sunrise, sunset } = sunriseSunsetHours(latDeg, N);
    const segments = 96;
    const pts = [];
    for (let i = 0; i <= segments; i += 1) {
      const t = sunrise + ((sunset - sunrise) * i) / segments;
      const pos = solarPosition(latDeg, N, t);
      const dir = sunDirectionFromAngles(pos.alphaSDeg, pos.gammaSDeg);
      const worldPt = dir.multiplyScalar(SKY_RADIUS).add(DOME_CENTER);
      worldPt.y = Math.max(0.15, worldPt.y);
      pts.push(worldPt);
    }
    arcGeo.setFromPoints(pts);
    arcLine.computeLineDistances();

    if (pts.length >= 2) {
      sunriseMarker.position.copy(pts[0]);
      sunsetMarker.position.copy(pts[pts.length - 1]);
    }
  }

  function updateSunPosition(solarPos, cloudiness) {
    const dir = sunDirectionFromAngles(solarPos.alphaSDeg, solarPos.gammaSDeg);
    const pos = dir.clone().multiplyScalar(SKY_RADIUS).add(DOME_CENTER);
    sunMesh.position.copy(pos);

    const aboveHorizon = solarPos.alphaSDeg > -2.5;
    sunMesh.visible = aboveHorizon;

    const horizonFade = Math.max(0, Math.min(1, (solarPos.alphaSDeg + 2.5) / 4.0));
    const elevFactor = Math.max(0, Math.min(1, solarPos.alphaSDeg / 45));
    const cloudFade = 1 - cloudiness * 0.55;
    const hdrGain = Math.min(6.0, (0.4 + horizonFade * (2.2 + elevFactor * 3.4)) * cloudFade);
    sunMat.color.setRGB(hdrGain, hdrGain * (0.76 + elevFactor * 0.18), hdrGain * (0.38 + elevFactor * 0.36));
    coronaMat.opacity = (0.55 + elevFactor * 0.35) * cloudFade * horizonFade;
    outerGlowMat.opacity = (0.30 + elevFactor * 0.30) * cloudFade * horizonFade;
    arcMat.opacity = aboveHorizon ? 0.78 * (1 - cloudiness * 0.4) : 0.22;
  }

  return {
    group,
    updateTrajectoryArc,
    updateSunPosition,
    dispose() {
      domElement.removeEventListener('pointerdown', onPointerDown);
      domElement.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    }
  };
}
