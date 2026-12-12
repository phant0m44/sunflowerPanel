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
    uSnowFactor: { value: 0.0 },
    uAutumnFactor: { value: 0.0 },
    uSpringFactor: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(0, 0.8, 0.6) }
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
    shader.uniforms.uAutumnFactor = uniforms.uAutumnFactor;
    shader.uniforms.uSpringFactor = uniforms.uSpringFactor;
    shader.uniforms.uSunDir = uniforms.uSunDir;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWindStrength;
        uniform float uSnowFactor;
        varying float vBladeH;
        varying vec3 vWorldPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBladeH = clamp(position.y / 0.24, 0.0, 1.0);
        transformed.y *= (1.0 - 0.68 * uSnowFactor);
        vec4 instOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float wave = sin(uTime * 2.1 + instOrigin.x * 0.55 + instOrigin.z * 0.42);
        float gust = 0.42 * sin(uTime * 3.7 - instOrigin.x * 0.9 + instOrigin.z * 0.65);
        float sway = (wave + gust) * uWindStrength * (1.0 - 0.55 * uSnowFactor);
        float bend = vBladeH * vBladeH;
        transformed.x += sway * 0.072 * bend;
        transformed.z += cos(uTime * 1.7 + instOrigin.z * 0.6) * 0.036 * bend * uWindStrength;
        vWorldPos = (instanceMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uSnowFactor;
        uniform float uAutumnFactor;
        uniform float uSpringFactor;
        uniform vec3 uSunDir;
        varying float vBladeH;
        varying vec3 vWorldPos;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float rootAO = mix(0.32, 1.0, smoothstep(0.0, 0.58, vBladeH));
        vec3 summerTint = mix(vec3(0.20, 0.36, 0.12), vec3(0.42, 0.64, 0.20), vBladeH);
        vec3 springTint = mix(vec3(0.24, 0.44, 0.14), vec3(0.52, 0.78, 0.24), vBladeH);
        vec3 autumnTint = mix(vec3(0.38, 0.26, 0.10), vec3(0.76, 0.54, 0.18), vBladeH);
        vec3 grassCol = mix(summerTint, springTint, uSpringFactor);
        grassCol = mix(grassCol, autumnTint, uAutumnFactor);
        vec3 snowTint = mix(vec3(0.74, 0.84, 0.96), vec3(0.96, 0.98, 1.0), vBladeH);
        diffuseColor.rgb *= mix(grassCol, snowTint, uSnowFactor * (0.55 + 0.45 * vBladeH)) * rootAO;
        float glint = pow(max(0.0001, fract(sin(dot(floor(vWorldPos.xz * 26.0), vec2(12.9898, 78.233))) * 43758.5453)), 16.0);
        diffuseColor.rgb += vec3(0.55, 0.65, 0.80) * glint * uSnowFactor * max(0.0, uSunDir.y);`
      );
  };

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.receiveShadow = true;
  mesh.castShadow = false;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  function setExclusions(panelPositions = [{ x: 0, z: 0 }]) {
    const panels = panelPositions && panelPositions.length > 0 ? panelPositions : [{ x: 0, z: 0 }];

    let minX = -8;
    let maxX = 8;
    let minZ = -8;
    let maxZ = 8;
    for (const p of panels) {
      minX = Math.min(minX, p.x - 9.5);
      maxX = Math.max(maxX, p.x + 9.5);
      minZ = Math.min(minZ, p.z - 9.5);
      maxZ = Math.max(maxZ, p.z + 9.5);
    }
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const rx = (maxX - minX) * 0.52;
    const rz = (maxZ - minZ) * 0.52;

    const rand = mulberry32(421337);
    let placed = 0;
    let attempts = 0;

    while (placed < count && attempts < count * 10) {
      attempts += 1;
      const radial = Math.sqrt(rand());
      const theta = rand() * Math.PI * 2;
      // Softly feather density near outer 25% of field ellipse so there is no rectangular seam
      if (radial > 0.75 && rand() > (1 - radial) / 0.25) continue;

      const x = cx + Math.cos(theta) * rx * radial;
      const z = cz + Math.sin(theta) * rz * radial;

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
    update(elapsed, windStrength, visuals, sunDir) {
      uniforms.uTime.value = elapsed;
      uniforms.uWindStrength.value = windStrength;
      uniforms.uSnowFactor.value = visuals.snowFactor;
      uniforms.uAutumnFactor.value = visuals.autumnFactor;
      uniforms.uSpringFactor.value = visuals.springFactor;
      if (sunDir) uniforms.uSunDir.value.copy(sunDir);
    }
  };
}
