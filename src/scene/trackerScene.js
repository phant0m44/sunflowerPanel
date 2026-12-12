import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { degToRad } from '../physics/solarMath.js';
import { createGrassField } from './grassField.js';
import { createElectronicsStand } from './electronicsStand.js';
import { createInteractiveSun, sunDirectionFromAngles } from './interactiveSun.js';
import { createSolarRays } from './solarRays.js';
import { createCloudLayer } from './cloudLayer.js';
import { createSnowSystem, computeSeasonVisuals } from './snowSystem.js';

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const GROUND_SHIFT_Y = 1.32;
const MAST_LIFT_Y = 0.55;
const PANEL_REST_TILT_DEG = 20.0;
const FIELD_STEP_X = 7.4;
const FIELD_STEP_Z = 8.4;

const OVERVIEW_CAM = {
  position: new THREE.Vector3(8.0, 4.6, 8.6),
  target: new THREE.Vector3(0.8, 1.35, 0.3)
};

function shortestAngleDeltaDeg(fromDeg, toDeg) {
  return ((toDeg - fromDeg + 540) % 360) - 180;
}

function createCompassSprite(text, bgColor = 'rgba(20, 24, 32, 0.78)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(8, 8, 112, 48, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.75, 0.375, 1);
  return sprite;
}

function computeFieldPositions(count) {
  const n = Math.max(1, Math.min(12, Math.round(count)));
  let cols = 1;
  if (n === 2) cols = 2;
  else if (n === 3) cols = 3;
  else if (n === 4) cols = 2;
  else if (n <= 9) cols = 3;
  else cols = 4;

  const positions = [];
  for (let i = 0; i < n; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    positions.push({
      x: -col * FIELD_STEP_X,
      z: -row * FIELD_STEP_Z
    });
  }
  return positions;
}

function hardenSkyMaterial(skyMesh) {
  const mat = skyMesh.material;
  mat.fragmentShader = mat.fragmentShader
    .replace(
      'vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );',
      'vec3 Lin = pow( max( vec3( 1e-5 ), vSunE * ( ( betaRTheta + betaMTheta ) / max( vec3( 1e-6 ), vBetaR + vBetaM ) ) * ( 1.0 - Fex ) ), vec3( 1.5 ) );'
    )
    .replace(
      'Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - dot( up, vSunDirection ), 5.0 ), 0.0, 1.0 ) );',
      'Lin *= mix( vec3( 1.0 ), pow( max( vec3( 1e-5 ), vSunE * ( ( betaRTheta + betaMTheta ) / max( vec3( 1e-6 ), vBetaR + vBetaM ) ) * Fex ), vec3( 0.5 ) ), clamp( pow( max( 0.0001, 1.0 - dot( up, vSunDirection ) ), 5.0 ), 0.0, 1.0 ) );'
    )
    .replace(
      'L0 += ( vSunE * 19000.0 * Fex ) * sundisk;',
      'L0 += vec3( 0.0 );'
    )
    .replace(
      'vec3 retColor = pow( texColor, vec3( 1.0 / ( 1.2 + ( 1.2 * vSunfade ) ) ) );',
      'vec3 retColor = clamp( pow( max( vec3( 1e-5 ), texColor ), vec3( 1.0 / ( 1.2 + ( 1.2 * vSunfade ) ) ) ), vec3( 0.0 ), vec3( 6.0 ) );'
    );
  mat.needsUpdate = true;
}

function hardenGTAOMaterial(gtaoPass) {
  const mat = gtaoPass.gtaoMaterial;
  mat.fragmentShader = mat.fragmentShader
    .replace(
      'vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));',
      'vec3 rawSliceN = viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent);\nvec3 normalInSlice = rawSliceN / max(length(rawSliceN), 1e-5);'
    )
    .replaceAll(
      'normalize(viewDelta)',
      '(viewDelta / max(length(viewDelta), 1e-5))'
    )
    .replace(
      'vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);',
      'cosHorizons = clamp(cosHorizons, vec2(-0.9999), vec2(0.9999));\nvec2 sinHorizons = sqrt(max(vec2(0.0), 1.0 - cosHorizons * cosHorizons));'
    )
    .replace(
      'ao = pow(ao, scale);',
      'ao = (ao >= 0.0 && ao <= 1.0) ? pow(max(0.0001, ao), scale) : 1.0;'
    );
  mat.needsUpdate = true;
}

const SanitizeHDRShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    float safeVal(float x) {
      return (x >= 0.0 && x <= 10.0) ? x : ((x > 10.0) ? 10.0 : 0.0);
    }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      gl_FragColor = vec4(safeVal(c.r), safeVal(c.g), safeVal(c.b), 1.0);
    }
  `
};

function upgradeToClearcoatSolarCell(mat) {
  const phys = new THREE.MeshPhysicalMaterial({
    name: mat.name,
    color: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
    map: mat.map || null,
    normalMap: mat.normalMap || null,
    normalScale: mat.normalScale ? mat.normalScale.clone() : new THREE.Vector2(1, 1),
    roughnessMap: mat.roughnessMap || null,
    metalnessMap: mat.metalnessMap || null,
    roughness: 0.22,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.14,
    reflectivity: 0.92,
    envMapIntensity: 1.85,
    side: mat.side
  });
  return phys;
}

export function createTrackerScene({
  canvas,
  onDragSolarTime,
  onDragStateChange,
  onModelLoaded,
  onModelError
}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x8bb8e8, 75, 235);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);
  camera.position.copy(OVERVIEW_CAM.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(OVERVIEW_CAM.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.025;
  controls.minDistance = 0.65;
  controls.maxDistance = 68;
  controls.update();

  // Post-processing pipeline: Render -> GTAO contact shadows -> HDR Bloom -> ToneMap Output
  const initW = Math.max(1, canvas.clientWidth || window.innerWidth);
  const initH = Math.max(1, canvas.clientHeight || window.innerHeight);
  const composerTarget = new THREE.WebGLRenderTarget(initW, initH, {
    type: THREE.HalfFloatType,
    samples: 4
  });
  const composer = new EffectComposer(renderer, composerTarget);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const gtaoPass = new GTAOPass(scene, camera, initW, initH);
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.blendIntensity = 0.62;
  gtaoPass.updateGtaoMaterial({
    radius: 0.48,
    distanceExponent: 1.5,
    thickness: 1.0,
    scale: 1.05,
    samples: 12
  });
  gtaoPass.updatePdMaterial({
    lumaPhi: 10,
    depthPhi: 2,
    normalPhi: 3,
    radius: 6,
    samples: 12
  });
  hardenGTAOMaterial(gtaoPass);
  composer.addPass(gtaoPass);

  // Strip any NaN/Inf from FP16 buffer before UnrealBloomPass 5-mip Gaussian blur
  const sanitizePass = new ShaderPass(SanitizeHDRShader);
  composer.addPass(sanitizePass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(initW, initH),
    0.28,
    0.45,
    1.85
  );
  composer.addPass(bloomPass);

  // Exclude sprites, sky, clouds, sun, rays, and transparent meshes from GTAO G-buffer
  gtaoPass.overrideVisibility = function () {
    const cache = this._visibilityCache;
    this.scene.traverse((object) => {
      cache.set(object, object.visible);
      if (object.isPoints || object.isLine || object.isSprite || object.userData?.noAO) {
        object.visible = false;
        return;
      }
      if (object.isMesh && object.material && !Array.isArray(object.material)) {
        if (object.material.transparent || object.material.visible === false) {
          object.visible = false;
        }
      }
    });
  };

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  // Main physical Sky + offscreen contrast Sky+Ground+Sun for PMREMGenerator
  const sky = new Sky();
  sky.scale.setScalar(450);
  sky.userData.noAO = true;
  hardenSkyMaterial(sky);
  scene.add(sky);
  const skyUniforms = sky.material.uniforms;

  const envScene = new THREE.Scene();
  const envSky = new Sky();
  envSky.scale.setScalar(100);
  hardenSkyMaterial(envSky);
  envScene.add(envSky);
  const envSkyUniforms = envSky.material.uniforms;

  const envGroundMat = new THREE.MeshBasicMaterial({ color: 0x1c2614, side: THREE.BackSide });
  const envGroundDome = new THREE.Mesh(
    new THREE.SphereGeometry(90, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    envGroundMat
  );
  envScene.add(envGroundDome);

  const envSunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(6.0, 5.0, 3.2), toneMapped: false })
  );
  envScene.add(envSunDisc);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  let envRT = null;
  let lastEnvAlpha = -999;
  let lastEnvGamma = -999;
  let lastEnvCloud = -1;
  let lastEnvSnow = -1;
  let lastEnvBakeTime = -1;

  // Procedural Cloud Layer
  const cloudLayer = createCloudLayer();
  cloudLayer.mesh.userData.noAO = true;
  scene.add(cloudLayer.mesh);

  // Subtle night starfield
  const starCount = 460;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.08 + Math.random() * 0.92);
    const r = 220;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 1.4,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });
  scene.add(new THREE.Points(starGeo, starMat));

  // Primary contrast Sun DirectionalLight + low fill HemisphereLight
  const sunLight = new THREE.DirectionalLight(0xfff4e0, 3.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 100;
  sunLight.shadow.camera.left = -10;
  sunLight.shadow.camera.right = 10;
  sunLight.shadow.camera.top = 10;
  sunLight.shadow.camera.bottom = -10;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0x7ab8ff, 0x2a3b14, 0.34);
  scene.add(hemiLight);

  // Seamless seasonal & winter sparkling PBR ground circle
  const meadowGeo = new THREE.CircleGeometry(150, 72);
  meadowGeo.rotateX(-Math.PI / 2);
  const meadowUniforms = {
    uSnowFactor: { value: 0.0 },
    uAutumnFactor: { value: 0.0 },
    uSpringFactor: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(0, 0.8, 0.6) }
  };

  const meadowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.90,
    metalness: 0.0
  });
  meadowMat.onBeforeCompile = (shader) => {
    shader.uniforms.uSnowFactor = meadowUniforms.uSnowFactor;
    shader.uniforms.uAutumnFactor = meadowUniforms.uAutumnFactor;
    shader.uniforms.uSpringFactor = meadowUniforms.uSpringFactor;
    shader.uniforms.uSunDir = meadowUniforms.uSunDir;

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGroundWorld;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvGroundWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;'
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uSnowFactor;
        uniform float uAutumnFactor;
        uniform float uSpringFactor;
        uniform vec3 uSunDir;
        varying vec3 vGroundWorld;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 summerG = vec3(0.82, 0.92, 0.72);
        vec3 springG = vec3(0.92, 1.05, 0.78);
        vec3 autumnG = vec3(1.06, 0.82, 0.50);
        vec3 seasonMul = mix(summerG, springG, uSpringFactor);
        seasonMul = mix(seasonMul, autumnG, uAutumnFactor);
        diffuseColor.rgb *= seasonMul;
        vec3 snowAlbedo = vec3(0.88, 0.93, 0.99);
        diffuseColor.rgb = mix(diffuseColor.rgb, snowAlbedo, uSnowFactor * 0.92);
        float snowGlint = pow(max(0.0001, fract(sin(dot(floor(vGroundWorld.xz * 18.0), vec2(12.9898, 78.233))) * 43758.5453)), 18.0);
        diffuseColor.rgb += vec3(0.45, 0.55, 0.70) * snowGlint * uSnowFactor * max(0.0, uSunDir.y);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.85, uSnowFactor);`
      );
  };

  const meadowMesh = new THREE.Mesh(meadowGeo, meadowMat);
  meadowMesh.position.y = 0.0;
  meadowMesh.receiveShadow = true;
  scene.add(meadowMesh);

  // Subtle compass ring around central concrete pad
  const compassRing = new THREE.Mesh(
    new THREE.RingGeometry(2.58, 2.63, 72),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    })
  );
  compassRing.rotation.x = -Math.PI / 2;
  compassRing.position.y = 0.015;
  compassRing.userData.noAO = true;
  scene.add(compassRing);

  const cardinalMarks = [
    { label: 'Пд (0°)', pos: [0, 0.25, 2.95] },
    { label: 'Пн (180°)', pos: [0, 0.25, -2.95] },
    { label: 'Сх (-90°)', pos: [2.95, 0.25, 0] },
    { label: 'Зх (+90°)', pos: [-2.95, 0.25, 0] }
  ];
  for (const cm of cardinalMarks) {
    const sp = createCompassSprite(cm.label);
    sp.position.set(...cm.pos);
    scene.add(sp);
  }

  // Volumetric 3D Grass + Snowfall
  const grassField = createGrassField({
    count: 11000,
    standPos: { x: 4.45, z: 1.55 }
  });
  grassField.mesh.userData.noAO = true;
  scene.add(grassField.mesh);

  const snowSystem = createSnowSystem(950);
  scene.add(snowSystem.points);

  // Concrete pad winter snow dusting material (shared across clones)
  const concreteSnowMat = new THREE.MeshStandardMaterial({
    color: 0xedf4ff,
    roughness: 0.86,
    metalness: 0.02,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });

  // Electronics Stand, Corrugated Conduit, PCBs & Live OLED_Screen
  const stand = createElectronicsStand({
    position: new THREE.Vector3(4.45, 0, 1.55),
    rotationY: -0.48
  });
  scene.add(stand.root);

  // Interactive 3D Sun + Trajectory Arc
  const interactiveSun = createInteractiveSun({
    camera,
    domElement: canvas,
    orbitControls: controls,
    onDragSolarTime,
    onDragStateChange
  });
  interactiveSun.group.userData.noAO = true;
  scene.add(interactiveSun.group);

  // Interactive Solar Rays + Normal/Theta diagram
  const solarRays = createSolarRays();
  solarRays.group.userData.noAO = true;
  scene.add(solarRays.group);

  const panelFieldGroup = new THREE.Group();
  panelFieldGroup.name = 'Panel_Field_Group';
  scene.add(panelFieldGroup);

  let trackerTemplate = null;
  let panelRigs = [];
  let requestedPanelCount = 1;
  let fieldCenter = new THREE.Vector3(0, 1.2, 0);
  let lastSeasonVisuals = { snowFactor: 0, autumnFactor: 0, springFactor: 0 };
  let lastSunDir = new THREE.Vector3(0, 0.8, 0.6);

  const qYaw = new THREE.Quaternion();
  let currentAzimuthDeg = 0;
  let currentTiltDeg = 20;
  let targetAzimuthDeg = 0;
  let targetTiltDeg = 20;
  let actuatorSpeedDegPerSec = 24;

  let camAnim = null;
  let focusMode = 'tracker';

  controls.addEventListener('start', () => {
    camAnim = null;
  });

  function startCameraTransition(toPos, toTarget) {
    camAnim = {
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos: toPos.clone(),
      toTarget: toTarget.clone(),
      progress: 0
    };
  }

  function applyTrackerKinematics(azDeg, tiltDeg) {
    if (panelRigs.length === 0) return;

    const gammaRad = degToRad(azDeg);
    const yaw = -Math.PI / 2 - gammaRad;
    qYaw.setFromAxisAngle(WORLD_UP, yaw);
    const tiltDeltaRad = degToRad(PANEL_REST_TILT_DEG - tiltDeg);

    for (let i = 0; i < panelRigs.length; i += 1) {
      const rig = panelRigs[i];
      if (rig.azimuthHead) {
        rig.azimuthHead.quaternion.copy(qYaw).multiply(rig.qInitAz);
      }
      if (rig.tiltPanels) {
        rig.tiltPanels.rotation.y = tiltDeltaRad;
      }
      if (rig.tiltGear) {
        rig.tiltGear.rotation.y = -tiltDeltaRad;
      }
    }
  }

  function updateShadowBounds(positions) {
    let minX = 0;
    let maxX = 5;
    let minZ = -4;
    let maxZ = 4;
    let cx = 0;
    let cz = 0;
    for (const p of positions) {
      minX = Math.min(minX, p.x - 4.5);
      maxX = Math.max(maxX, p.x + 5.0);
      minZ = Math.min(minZ, p.z - 4.5);
      maxZ = Math.max(maxZ, p.z + 4.5);
      cx += p.x;
      cz += p.z;
    }
    cx /= positions.length;
    cz /= positions.length;
    fieldCenter.set(cx, 1.2, cz);

    const halfSpan = Math.max(10, Math.max(maxX - minX, maxZ - minZ) * 0.62);
    sunLight.shadow.camera.left = -halfSpan;
    sunLight.shadow.camera.right = halfSpan;
    sunLight.shadow.camera.top = halfSpan;
    sunLight.shadow.camera.bottom = -halfSpan;
    sunLight.shadow.camera.updateProjectionMatrix();
    sunLight.target.position.copy(fieldCenter);
    sunLight.target.updateMatrixWorld();
  }

  function rebuildPanelField(count) {
    requestedPanelCount = Math.max(1, Math.min(12, Math.round(count)));
    const positions = computeFieldPositions(requestedPanelCount);

    grassField.setExclusions(positions);
    solarRays.rebuildForPanels(positions);
    updateShadowBounds(positions);

    if (!trackerTemplate) return;

    while (panelFieldGroup.children.length > 0) {
      panelFieldGroup.remove(panelFieldGroup.children[0]);
    }
    panelRigs = [];

    for (const pos of positions) {
      const clone = trackerTemplate.clone(true);
      clone.position.set(pos.x, 0, pos.z);
      panelFieldGroup.add(clone);

      const azimuthHead = clone.getObjectByName('Azimuth_Head');
      const tiltPanels = clone.getObjectByName('Tilt_Panels');
      const tiltGear = clone.getObjectByName('Tilt_Gear');
      const qInitAz = azimuthHead ? azimuthHead.quaternion.clone() : new THREE.Quaternion();

      panelRigs.push({ azimuthHead, tiltPanels, tiltGear, qInitAz });
    }

    applyTrackerKinematics(currentAzimuthDeg, currentTiltDeg);
  }

  function repeatTextureForMeadow(tex, isSRGB = false) {
    if (!tex) return null;
    const cloned = tex.clone();
    cloned.wrapS = THREE.RepeatWrapping;
    cloned.wrapT = THREE.RepeatWrapping;
    cloned.repeat.set(38, 38);
    cloned.anisotropy = 8;
    if (isSRGB) cloned.colorSpace = THREE.SRGBColorSpace;
    cloned.needsUpdate = true;
    return cloned;
  }

  function enhanceModelMaterials(obj) {
    const enhanceOne = (mat) => {
      if (!mat) return mat;
      if (mat.name === 'Матеріал') {
        return upgradeToClearcoatSolarCell(mat);
      }
      if (
        mat.metalness > 0.3 ||
        mat.name.startsWith('material') ||
        mat.name === 'Матеріал.004' ||
        mat.name === 'Матеріал.005'
      ) {
        mat.envMapIntensity = 1.75;
      } else {
        mat.envMapIntensity = 1.15;
      }
      mat.needsUpdate = true;
      return mat;
    };

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(enhanceOne);
    } else if (obj.material) {
      obj.material = enhanceOne(obj.material);
    }
  }

  // Load panel.glb
  const gltfLoader = new GLTFLoader();
  gltfLoader.load(
    '/panel.glb',
    (gltf) => {
      const modelRoot = gltf.scene;
      modelRoot.position.y += GROUND_SHIFT_Y;

      let basePoleMat = null;
      let grassObj = null;

      modelRoot.traverse((obj) => {
        if (obj.isMesh) {
          const isGrass = obj.name === 'Ground_Grass' || obj.parent?.name === 'Ground_Grass';
          if (isGrass) {
            grassObj = obj;
          } else {
            obj.castShadow = true;
            obj.receiveShadow = true;
            enhanceModelMaterials(obj);
          }
          if (obj.name === 'Base_Pole' && obj.material) {
            basePoleMat = obj.material;
          }
        }
      });

      if (grassObj && grassObj.material) {
        const gMat = grassObj.material;
        if (gMat.map) meadowMat.map = repeatTextureForMeadow(gMat.map, true);
        if (gMat.normalMap) meadowMat.normalMap = repeatTextureForMeadow(gMat.normalMap, false);
        if (gMat.roughnessMap) meadowMat.roughnessMap = repeatTextureForMeadow(gMat.roughnessMap, false);
        meadowMat.needsUpdate = true;
        grassObj.visible = false;
        if (grassObj.parent) {
          grassObj.parent.remove(grassObj);
        }
      }

      for (const child of modelRoot.children) {
        if (child.name !== 'Concrete_Base' && child.name !== 'Ground_Grass') {
          child.position.y += MAST_LIFT_Y;
        }
      }

      // Steel riser pedestal bridging Concrete_Base (Y=0.119) to Base_Pole bottom (Y=0.668)
      const riserMat = basePoleMat
        ? basePoleMat.clone()
        : new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.32 });
      riserMat.envMapIntensity = 1.75;

      const riserGroup = new THREE.Group();
      riserGroup.name = 'Mast_Riser_Pedestal';
      const riserColumn = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, MAST_LIFT_Y + 0.01, 0.24),
        riserMat
      );
      riserColumn.position.set(0, 0.119 + MAST_LIFT_Y / 2, 0);
      riserColumn.castShadow = true;
      riserColumn.receiveShadow = true;
      riserGroup.add(riserColumn);

      const baseFlange = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.028, 0.42),
        riserMat
      );
      baseFlange.position.set(0, 0.133, 0);
      baseFlange.castShadow = true;
      baseFlange.receiveShadow = true;
      riserGroup.add(baseFlange);

      const boltGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.032, 8);
      for (const bx of [-0.155, 0.155]) {
        for (const bz of [-0.155, 0.155]) {
          const bolt = new THREE.Mesh(boltGeo, riserMat);
          bolt.position.set(bx, 0.155, bz);
          bolt.castShadow = true;
          riserGroup.add(bolt);
        }
      }

      // Subtle snow dusting rim on Concrete_Base top edges in winter
      const concreteSnowCap = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 2.42, 4, 1),
        concreteSnowMat
      );
      concreteSnowCap.rotation.x = -Math.PI / 2;
      concreteSnowCap.rotation.z = Math.PI / 4;
      concreteSnowCap.position.set(0, 0.123, 0);
      concreteSnowCap.receiveShadow = true;

      const template = new THREE.Group();
      template.add(modelRoot);
      template.add(riserGroup);
      template.add(concreteSnowCap);
      trackerTemplate = template;

      rebuildPanelField(requestedPanelCount);
      onModelLoaded?.();
    },
    undefined,
    (err) => {
      console.error('Failed to load panel.glb:', err);
      onModelError?.(err);
    }
  );

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    gtaoPass.setSize(w, h);
    bloomPass.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const resizeObserver = new ResizeObserver(resize);
  if (canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }
  resize();

  const clock = new THREE.Clock();
  let elapsed = 0;

  return {
    setPanelCount(count) {
      if (count !== requestedPanelCount) {
        rebuildPanelField(count);
      }
    },
    setTargets({ azimuthDeg, tiltDeg, speedDegPerSec }) {
      targetAzimuthDeg = azimuthDeg;
      targetTiltDeg = tiltDeg;
      if (typeof speedDegPerSec === 'number') {
        actuatorSpeedDegPerSec = speedDegPerSec;
      }
    },
    snapToTargets({ azimuthDeg, tiltDeg }) {
      currentAzimuthDeg = azimuthDeg;
      currentTiltDeg = tiltDeg;
      targetAzimuthDeg = azimuthDeg;
      targetTiltDeg = tiltDeg;
      applyTrackerKinematics(currentAzimuthDeg, currentTiltDeg);
    },
    updateEnvironment({ solarPos, cloudiness, albedo, ambientTemp = 20, latDeg, dayOfYear }) {
      interactiveSun.updateTrajectoryArc(latDeg, dayOfYear);
      interactiveSun.updateSunPosition(solarPos, cloudiness);

      const sunDir = sunDirectionFromAngles(solarPos.alphaSDeg, solarPos.gammaSDeg);
      lastSunDir.copy(sunDir);

      const visuals = computeSeasonVisuals({ dayOfYear, ambientTemp, albedo });
      lastSeasonVisuals = visuals;

      const elev = Math.max(0, solarPos.alphaSDeg);
      const dayFactor = Math.max(0, Math.min(1, (solarPos.alphaSDeg + 2) / 14));
      const clearFactor = 1 - cloudiness * 0.72;
      const sunsetFactor = Math.max(0, 1 - Math.abs(solarPos.alphaSDeg - 3) / 11) * (1 - cloudiness * 0.6);

      // Richer blue daytime sky, cooler winter sky, warm dawn/sunset
      const turbidity = 1.6 + cloudiness * 14.0 + sunsetFactor * 2.5;
      const rayleigh = Math.max(0.55, 2.6 - cloudiness * 1.8 + visuals.snowFactor * 0.3);
      const mieCoeff = 0.0035 + cloudiness * 0.022;

      skyUniforms.sunPosition.value.copy(sunDir);
      skyUniforms.turbidity.value = turbidity;
      skyUniforms.rayleigh.value = rayleigh;
      skyUniforms.mieCoefficient.value = mieCoeff;
      skyUniforms.mieDirectionalG.value = 0.82;

      envSkyUniforms.sunPosition.value.copy(sunDir);
      envSkyUniforms.turbidity.value = turbidity;
      envSkyUniforms.rayleigh.value = rayleigh;
      envSkyUniforms.mieCoefficient.value = mieCoeff;
      envSkyUniforms.mieDirectionalG.value = 0.82;

      envSunDisc.position.copy(sunDir).multiplyScalar(82);
      envSunDisc.visible = solarPos.alphaSDeg > -2;
      envGroundMat.color.setRGB(
        THREE.MathUtils.lerp(0.09, 0.52, visuals.snowFactor),
        THREE.MathUtils.lerp(0.13, 0.56, visuals.snowFactor),
        THREE.MathUtils.lerp(0.06, 0.64, visuals.snowFactor)
      );

      // Rebake high-contrast Sky+Ground+Sun PMREM environment when sun/clouds/season shift
      const angleDiff = Math.abs(solarPos.alphaSDeg - lastEnvAlpha) + Math.abs(solarPos.gammaSDeg - lastEnvGamma);
      const cloudDiff = Math.abs(cloudiness - lastEnvCloud);
      const snowDiff = Math.abs(visuals.snowFactor - lastEnvSnow);
      if (
        envRT === null ||
        (elapsed - lastEnvBakeTime > 0.25 && (angleDiff > 1.8 || cloudDiff > 0.05 || snowDiff > 0.1))
      ) {
        const nextRT = pmrem.fromScene(envScene, 0.02);
        scene.environment = nextRT.texture;
        if (envRT) envRT.dispose();
        envRT = nextRT;
        lastEnvAlpha = solarPos.alphaSDeg;
        lastEnvGamma = solarPos.gammaSDeg;
        lastEnvCloud = cloudiness;
        lastEnvSnow = visuals.snowFactor;
        lastEnvBakeTime = elapsed;
      }

      scene.environmentIntensity = 0.40 + dayFactor * (0.95 - cloudiness * 0.25);
      renderer.toneMappingExposure = 0.46 + dayFactor * 0.14;
      starMat.opacity = Math.max(0, Math.min(0.85, (-solarPos.alphaSDeg - 1) / 8)) * (1 - cloudiness * 0.8);

      if (solarPos.alphaSDeg > -2) {
        sunLight.position.copy(fieldCenter).addScaledVector(sunDir, 42);
        const warmth = Math.max(0, Math.min(1, elev / 30));
        sunLight.color.setHSL(0.08 + warmth * 0.04, 0.85 - warmth * 0.7, 0.65 + warmth * 0.32);
        sunLight.intensity = (0.45 + dayFactor * 3.95) * clearFactor;
      } else {
        sunLight.position.set(fieldCenter.x - 14, 20, fieldCenter.z - 12);
        sunLight.color.setHex(0x64748b);
        sunLight.intensity = 0.32;
      }

      // Low fill HemisphereLight so DirectionalLight shadows stay crisp and contrastive
      hemiLight.intensity = 0.14 + dayFactor * (0.34 - cloudiness * 0.08);
      hemiLight.color.setRGB(
        THREE.MathUtils.lerp(0.45, 0.56, visuals.snowFactor),
        THREE.MathUtils.lerp(0.70, 0.78, visuals.snowFactor),
        1.0
      );
      hemiLight.groundColor.setRGB(
        THREE.MathUtils.lerp(0.14, 0.52, visuals.snowFactor),
        THREE.MathUtils.lerp(0.20, 0.58, visuals.snowFactor),
        THREE.MathUtils.lerp(0.08, 0.66, visuals.snowFactor)
      );

      // Update seamless seasonal ground & concrete snow dusting
      meadowUniforms.uSnowFactor.value = visuals.snowFactor;
      meadowUniforms.uAutumnFactor.value = visuals.autumnFactor;
      meadowUniforms.uSpringFactor.value = visuals.springFactor;
      meadowUniforms.uSunDir.value.copy(sunDir);
      concreteSnowMat.opacity = visuals.snowFactor * 0.88;

      // Update procedural cloud dome
      cloudLayer.update({
        elapsed,
        cloudiness,
        sunDir,
        dayFactor,
        sunsetFactor
      });

      // Distant horizon fog without whitewashing nearby terrain
      const dayFogR = THREE.MathUtils.lerp(0.05, 0.56 - cloudiness * 0.08, dayFactor);
      const dayFogG = THREE.MathUtils.lerp(0.07, 0.72 - cloudiness * 0.12, dayFactor);
      const dayFogB = THREE.MathUtils.lerp(0.14, 0.90 - cloudiness * 0.16, dayFactor);
      scene.fog.color.setRGB(
        THREE.MathUtils.lerp(dayFogR, 0.86, sunsetFactor * 0.45),
        THREE.MathUtils.lerp(dayFogG, 0.64, sunsetFactor * 0.45),
        THREE.MathUtils.lerp(dayFogB, 0.52, sunsetFactor * 0.45)
      );
    },
    updateSolarRays({ enabled, solarPos, panelTiltDeg, panelAzimuthDeg, cosTheta, cloudiness }) {
      const sunDir = sunDirectionFromAngles(solarPos.alphaSDeg, solarPos.gammaSDeg);
      solarRays.update({
        enabled,
        elapsed,
        solarPos,
        sunDir,
        panelTiltDeg,
        panelAzimuthDeg,
        cosTheta,
        cloudiness
      });
    },
    updateOLED(telemetry) {
      stand.updateOLED(telemetry, elapsed);
    },
    toggleCameraFocus() {
      if (focusMode === 'tracker') {
        focusMode = 'electronics';
        const pose = stand.getFocusCameraPose();
        startCameraTransition(pose.position, pose.target);
      } else {
        focusMode = 'tracker';
        const dist = Math.max(8.0, 7.6 + (requestedPanelCount - 1) * 1.15);
        startCameraTransition(
          new THREE.Vector3(fieldCenter.x + dist, 4.4 + requestedPanelCount * 0.25, fieldCenter.z + dist),
          fieldCenter
        );
      }
      return focusMode;
    },
    getFocusMode() {
      return focusMode;
    },
    step(windStrength = 1.0) {
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      const maxStep = actuatorSpeedDegPerSec * dt;
      const errAz = shortestAngleDeltaDeg(currentAzimuthDeg, targetAzimuthDeg);
      const errTilt = targetTiltDeg - currentTiltDeg;
      const isMotorMoving = Math.abs(errAz) > 0.1 || Math.abs(errTilt) > 0.1;

      if (Math.abs(errAz) <= maxStep) {
        currentAzimuthDeg = targetAzimuthDeg;
      } else {
        currentAzimuthDeg += Math.sign(errAz) * maxStep;
      }
      currentAzimuthDeg = ((currentAzimuthDeg + 540) % 360) - 180;

      if (Math.abs(errTilt) <= maxStep) {
        currentTiltDeg = targetTiltDeg;
      } else {
        currentTiltDeg += Math.sign(errTilt) * maxStep;
      }

      applyTrackerKinematics(currentAzimuthDeg, currentTiltDeg);

      grassField.update(elapsed, windStrength, lastSeasonVisuals, lastSunDir);
      snowSystem.update(dt, elapsed, lastSeasonVisuals.snowFactor, windStrength, fieldCenter);

      if (camAnim) {
        camAnim.progress = Math.min(1, camAnim.progress + dt / 0.85);
        const t = 1 - Math.pow(1 - camAnim.progress, 3);
        camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, t);
        controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, t);
        if (camAnim.progress >= 1) camAnim = null;
      }

      controls.update();
      composer.render();

      return {
        dt,
        elapsed,
        currentAzimuthDeg,
        currentTiltDeg,
        isMotorMoving
      };
    },
    dispose() {
      resizeObserver.disconnect();
      interactiveSun.dispose();
      controls.dispose();
      if (envRT) envRT.dispose();
      composer.dispose();
      pmrem.dispose();
      renderer.dispose();
    }
  };
}
