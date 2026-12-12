import * as THREE from 'three';

export function createCloudLayer() {
  const uniforms = {
    uTime: { value: 0 },
    uCloudiness: { value: 0.1 },
    uSunDir: { value: new THREE.Vector3(0, 0.8, 0.6) },
    uDayFactor: { value: 1.0 },
    uSunsetFactor: { value: 0.0 }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uCloudiness;
      uniform vec3 uSunDir;
      uniform float uDayFactor;
      uniform float uSunsetFactor;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float val = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          val += amp * noise(p);
          p = p * 2.04 + vec2(17.3, 9.2);
          amp *= 0.5;
        }
        return val;
      }

      void main() {
        if (uCloudiness <= 0.01 || vWorldDir.y < 0.015) discard;

        // Project onto horizontal cloud plane for natural perspective foreshortening
        vec2 uv = vWorldDir.xz / (vWorldDir.y + 0.16);
        vec2 wind = vec2(uTime * 0.016, uTime * 0.009);

        float n1 = fbm(uv * 0.42 + wind);
        float n2 = fbm(uv * 0.92 - wind * 0.7 + vec2(3.1, 5.4));
        float f = n1 * 0.68 + n2 * 0.32;

        float coverage = mix(0.84, 0.18, clamp(uCloudiness, 0.0, 1.0));
        float cloudMask = smoothstep(coverage, coverage + 0.24, f);
        float horizonFade = smoothstep(0.015, 0.20, vWorldDir.y);
        float alpha = cloudMask * horizonFade * mix(0.25, 0.92, uCloudiness);

        if (alpha < 0.01) discard;

        float sunAlign = max(0.0, dot(normalize(vWorldDir), normalize(uSunDir)));
        float silver = pow(max(0.0001, sunAlign), 6.0) * (1.0 - 0.55 * uCloudiness);

        vec3 dayCloud = mix(vec3(0.76, 0.80, 0.86), vec3(0.99, 0.99, 1.0), smoothstep(0.3, 0.8, f));
        vec3 sunsetCloud = vec3(1.0, 0.68, 0.44);
        vec3 nightCloud = vec3(0.08, 0.11, 0.17);

        vec3 baseCol = mix(nightCloud, dayCloud, uDayFactor);
        baseCol = mix(baseCol, sunsetCloud, uSunsetFactor * 0.65);
        baseCol += vec3(1.0, 0.92, 0.72) * silver * 0.55 * uDayFactor;

        gl_FragColor = vec4(baseCol, alpha);
      }
    `
  });

  const geo = new THREE.SphereGeometry(210, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.48);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Procedural_Cloud_Dome';
  mesh.frustumCulled = false;

  return {
    mesh,
    update({ elapsed, cloudiness, sunDir, dayFactor, sunsetFactor }) {
      uniforms.uTime.value = elapsed;
      uniforms.uCloudiness.value = cloudiness;
      uniforms.uSunDir.value.copy(sunDir);
      uniforms.uDayFactor.value = dayFactor;
      uniforms.uSunsetFactor.value = sunsetFactor;
      mesh.visible = cloudiness > 0.015;
    }
  };
}
