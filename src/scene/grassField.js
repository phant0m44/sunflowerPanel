import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createBladeGeometry() {
  // 5-vertex tapered curved grass blade (base width 0.045m, height 0.24m)
  const positions = new Float32Array([
    -0.022, 0.0, 0.0,
     0.022, 0.0, 0.0,
    -0.015, 0.11, 0.012,
     0.015, 0.11, 0.012,
     0.0,   0.24, 0.036
  ]);
  const normals = new Float32Array([
    0, 0.2, 0.98,
    0, 0.2, 0.98,
    0, 0.35, 0.94,
    0, 0.35, 0.94,
    0, 0.55, 0.83
  ]);
  const indices = [0, 1, 2, 1, 3, 2, 2, 3, 4];

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

function distToSegmentSq(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq)) : 0;
  const dx = px - (ax + t * vx);
  const dz = pz - (az + t * vz);
  return dx * dx + dz * dz;
}

export function createGrassField({
  count = 11000,
  standPos = { x: 4.45, z: 1.55 }
} = {}) {
  const geo = createBladeGeometry();

  const uniforms = {
    uTime: { value: 0 },
    uWindStrength: { value: 1.0 },
    uSnowFactor: { value: 0.0 }
  };

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.0,
    side: THREE.DoubleSide
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWindStrength = uniforms.uWindStrength;
    shader.uniforms.uSnowFactor = uniforms.uSnowFactor;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWindStrength;
        varying float vBladeH;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBladeH = clamp(position.y / 0.24, 0.0, 1.0);
        vec4 instOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float swayPhase = uTime * 2.1 + instOrigin.x * 0.75 + instOrigin.z * 0.55;
        float sway = (sin(swayPhase) + 0.38 * sin(swayPhase * 2.3 + 1.1)) * uWindStrength;
        float bend = vBladeH * vBladeH;
        transformed.x += sway * 0.065 * bend;
        transformed.z += cos(swayPhase * 0.85) * 0.032 * bend * uWindStrength;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uSnowFactor;
        varying float vBladeH;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 baseTint = mix(vec3(0.22, 0.38, 0.14), vec3(0.45, 0.64, 0.22), vBladeH);
        vec3 snowTint = vec3(0.84, 0.89, 0.94);
        diffuseColor.rgb *= mix(baseTint, snowTint, uSnowFactor * (0.45 + 0.55 * vBladeH));`
      );
  };

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.receiveShadow = true;
  mesh.castShadow = false;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  function setExclusions(panelPositions = [{ x: 0, z: 0 }]) {
    const panels = panelPositions && panelPositions.length > 0 ? panelPositions : [{ x: 0, z: 0 }];

    let minX = -10;
    let maxX = 10;
    let minZ = -10;
    let maxZ = 10;
    for (const p of panels) {
      minX = Math.min(minX, p.x - 8);
      maxX = Math.max(maxX, p.x + 8);
      minZ = Math.min(minZ, p.z - 8);
      maxZ = Math.max(maxZ, p.z + 8);
    }

    const rand = mulberry32(421337);
    let placed = 0;
    let attempts = 0;

    while (placed < count && attempts < count * 8) {
      attempts += 1;
      const x = minX + rand() * (maxX - minX);
      const z = minZ + rand() * (maxZ - minZ);

      let excluded = false;
      for (let i = 0; i < panels.length; i += 1) {
        const p = panels[i];
        if (Math.abs(x - p.x) < 1.94 && Math.abs(z - p.z) < 1.94) {
          excluded = true;
          break;
        }
      }
      if (excluded) continue;

      if (Math.hypot(x - standPos.x, z - standPos.z) < 0.92) continue;
      if (distToSegmentSq(x, z, 1.72, 0.56, standPos.x, standPos.z) < 0.055) continue;

      dummy.position.set(x, 0, z);
      dummy.rotation.set(
        (rand() - 0.5) * 0.18,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.18
      );
      const scaleY = 0.65 + rand() * 0.85;
      const scaleXZ = 0.8 + rand() * 0.55;
      dummy.scale.set(scaleXZ, scaleY, scaleXZ);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);

      const gHue = 0.24 + (rand() - 0.5) * 0.05;
      const gSat = 0.42 + rand() * 0.2;
      const gLit = 0.36 + rand() * 0.16;
      color.setHSL(gHue, gSat, gLit);
      mesh.setColorAt(placed, color);
      placed += 1;
    }

    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  setExclusions([{ x: 0, z: 0 }]);

  return {
    mesh,
    setExclusions,
    update(elapsed, windStrength, albedo) {
      uniforms.uTime.value = elapsed;
      uniforms.uWindStrength.value = windStrength;
      const snow = Math.max(0, Math.min(1, (albedo - 0.35) / 0.35));
      uniforms.uSnowFactor.value = snow;
    }
  };
}
