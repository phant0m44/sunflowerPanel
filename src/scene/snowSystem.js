import * as THREE from 'three';

export function computeSeasonVisuals({ dayOfYear, ambientTemp, albedo }) {
  const isWinterCalendar = dayOfYear >= 335 || dayOfYear <= 58;
  const tempSnow = ambientTemp <= 2 ? Math.min(1, (2 - ambientTemp) / 7) : 0;
  const albedoSnow = albedo >= 0.4 ? Math.min(1, (albedo - 0.4) / 0.25) : 0;
  const calSnow = isWinterCalendar && ambientTemp <= 4 ? 0.65 : 0;
  const snowFactor = Math.max(albedoSnow, tempSnow * 0.9, calSnow);

  let autumnFactor = 0;
  if (dayOfYear >= 245 && dayOfYear <= 335) {
    const mid = 290;
    autumnFactor = Math.max(0, 1 - Math.abs(dayOfYear - mid) / 45);
  }
  autumnFactor *= 1 - snowFactor;

  let springFactor = 0;
  if (dayOfYear >= 60 && dayOfYear <= 150) {
    const mid = 105;
    springFactor = Math.max(0, 1 - Math.abs(dayOfYear - mid) / 45);
  }
  springFactor *= 1 - snowFactor;

  return { snowFactor, autumnFactor, springFactor };
}

function createSnowflakeTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.45, 'rgba(235, 245, 255, 0.75)');
  grad.addColorStop(1.0, 'rgba(220, 235, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSnowSystem(count = 950) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 2);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 56;
    positions[i * 3 + 1] = Math.random() * 16;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 56;
    seeds[i * 2] = 0.7 + Math.random() * 0.9;
    seeds[i * 2 + 1] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    map: createSnowflakeTexture(),
    color: 0xf1f7ff,
    size: 0.16,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });

  const points = new THREE.Points(geo, mat);
  points.name = 'Winter_Snowfall';
  points.frustumCulled = false;
  points.visible = false;

  return {
    points,
    update(dt, elapsed, snowFactor, windStrength, fieldCenter) {
      const visible = snowFactor >= 0.25;
      points.visible = visible;
      if (!visible) return;

      mat.opacity = Math.min(0.85, (snowFactor - 0.25) * 1.15);
      const posAttr = geo.attributes.position;
      const arr = posAttr.array;

      const cx = fieldCenter ? fieldCenter.x : 0;
      const cz = fieldCenter ? fieldCenter.z : 0;

      for (let i = 0; i < count; i += 1) {
        const speed = seeds[i * 2];
        const phase = seeds[i * 2 + 1];
        const ix = i * 3;
        arr[ix + 1] -= dt * (1.25 * speed);
        arr[ix] += dt * (0.45 * windStrength + Math.sin(elapsed * 1.4 + phase) * 0.28);
        arr[ix + 2] += dt * (Math.cos(elapsed * 1.1 + phase) * 0.24);

        if (arr[ix + 1] < 0.05) {
          arr[ix + 1] = 15.5 + Math.random() * 0.5;
          arr[ix] = cx + (Math.random() - 0.5) * 56;
          arr[ix + 2] = cz + (Math.random() - 0.5) * 56;
        }
      }
      posAttr.needsUpdate = true;
    }
  };
}
