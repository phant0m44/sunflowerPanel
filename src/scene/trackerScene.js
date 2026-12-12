import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { degToRad } from '../physics/solarMath.js';
import { createGrassField } from './grassField.js';
import { createElectronicsStand } from './electronicsStand.js';
import { createInteractiveSun, sunDirectionFromAngles } from './interactiveSun.js';
import { createSolarRays } from './solarRays.js';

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
  scene.fog = new THREE.Fog(0xc6d8ec, 42, 145);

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

  // Main physical Sky + offscreen Sky for PMREMGenerator environment baking
  const sky = new Sky();
  sky.scale.setScalar(450);
  scene.add(sky);
  const skyUniforms = sky.material.uniforms;

  const envScene = new THREE.Scene();
  const envSky = new Sky();
  envSky.scale.setScalar(100);
  envScene.add(envSky);
  const envSkyUniforms = envSky.material.uniforms;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  let envRT = null;
  let lastEnvAlpha = -999;
  let lastEnvGamma = -999;
  let lastEnvCloud = -1;
  let lastEnvBakeTime = -1;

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

  // Sun DirectionalLight + HemisphereLight
  const sunLight = new THREE.DirectionalLight(0xfff4e0, 2.8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 95;
  sunLight.shadow.camera.left = -10;
  sunLight.shadow.camera.right = 10;
  sunLight.shadow.camera.top = 10;
  sunLight.shadow.camera.bottom = -10;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x3f6212, 0.65);
  scene.add(hemiLight);

  // Seamless PBR ground circle (receives Grass005 maps from panel.glb once loaded)
  const meadowGeo = new THREE.CircleGeometry(150, 72);
  meadowGeo.rotateX(-Math.PI / 2);
  const meadowMat = new THREE.MeshStandardMaterial({
    color: 0x527332,
    roughness: 0.92,
    metalness: 0.0
  });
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

  // Volumetric 3D Grass
  const grassField = createGrassField({
    count: 11000,
    standPos: { x: 4.45, z: 1.55 }
  });
  scene.add(grassField.mesh);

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
  scene.add(interactiveSun.group);

  // Interactive Solar Rays + Normal/Theta diagram
  const solarRays = createSolarRays();
  scene.add(solarRays.group);

  // Multi-panel field group & clone rigs
  const panelFieldGroup = new THREE.Group();
  panelFieldGroup.name = 'Panel_Field_Group';
  scene.add(panelFieldGroup);

  let trackerTemplate = null;
  let panelRigs = [];
  let requestedPanelCount = 1;
  let fieldCenter = new THREE.Vector3(0, 1.2, 0);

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
          }
          if (obj.name === 'Base_Pole' && obj.material) {
            basePoleMat = obj.material;
          }
        }
      });

      // Apply Ground_Grass PBR textures seamlessly to the large meadow plane and remove square patch
      if (grassObj && grassObj.material) {
        const gMat = grassObj.material;
        if (gMat.map) meadowMat.map = repeatTextureForMeadow(gMat.map, true);
        if (gMat.normalMap) meadowMat.normalMap = repeatTextureForMeadow(gMat.normalMap, false);
        if (gMat.roughnessMap) meadowMat.roughnessMap = repeatTextureForMeadow(gMat.roughnessMap, false);
        meadowMat.color.setHex(0xffffff);
        meadowMat.needsUpdate = true;
        grassObj.visible = false;
        if (grassObj.parent) {
          grassObj.parent.remove(grassObj);
        }
      }

      // Lift all tracker mechanism root nodes so lower panel edge clears concrete at 85 deg
      for (const child of modelRoot.children) {
        if (child.name !== 'Concrete_Base' && child.name !== 'Ground_Grass') {
          child.position.y += MAST_LIFT_Y;
        }
      }

      // Add steel riser pedestal bridging Concrete_Base (Y=0.119) to Base_Pole bottom (Y=0.668)
      const riserMat = basePoleMat
        ? basePoleMat.clone()
        : new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.35 });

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

      const template = new THREE.Group();
      template.add(modelRoot);
      template.add(riserGroup);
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
    updateEnvironment({ solarPos, cloudiness, albedo, latDeg, dayOfYear }) {
      interactiveSun.updateTrajectoryArc(latDeg, dayOfYear);
      interactiveSun.updateSunPosition(solarPos, cloudiness);

      const sunDir = sunDirectionFromAngles(solarPos.alphaSDeg, solarPos.gammaSDeg);
      const turbidity = 2.2 + cloudiness * 16.0;
      const rayleigh = Math.max(0.45, 2.2 - cloudiness * 1.45);
      const mieCoeff = 0.004 + cloudiness * 0.024;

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

      // Rebake PMREM environment from Sky when sun or clouds shift meaningfully
      const angleDiff = Math.abs(solarPos.alphaSDeg - lastEnvAlpha) + Math.abs(solarPos.gammaSDeg - lastEnvGamma);
      const cloudDiff = Math.abs(cloudiness - lastEnvCloud);
      if (envRT === null || (elapsed - lastEnvBakeTime > 0.25 && (angleDiff > 1.8 || cloudDiff > 0.05))) {
        const nextRT = pmrem.fromScene(envScene, 0.02);
        scene.environment = nextRT.texture;
        if (envRT) envRT.dispose();
        envRT = nextRT;
        lastEnvAlpha = solarPos.alphaSDeg;
        lastEnvGamma = solarPos.gammaSDeg;
        lastEnvCloud = cloudiness;
        lastEnvBakeTime = elapsed;
      }

      const elev = Math.max(0, solarPos.alphaSDeg);
      const dayFactor = Math.max(0, Math.min(1, (solarPos.alphaSDeg + 2) / 14));
      const clearFactor = 1 - cloudiness * 0.72;

      scene.environmentIntensity = 0.28 + dayFactor * (0.68 - cloudiness * 0.2);
      renderer.toneMappingExposure = 0.78 + dayFactor * 0.24;
      starMat.opacity = Math.max(0, Math.min(0.85, (-solarPos.alphaSDeg - 1) / 8)) * (1 - cloudiness * 0.8);

      if (solarPos.alphaSDeg > -2) {
        sunLight.position.copy(fieldCenter).addScaledVector(sunDir, 38);
        const warmth = Math.max(0, Math.min(1, elev / 30));
        sunLight.color.setHSL(0.08 + warmth * 0.04, 0.85 - warmth * 0.7, 0.65 + warmth * 0.32);
        sunLight.intensity = (0.3 + dayFactor * 2.8) * clearFactor;
      } else {
        sunLight.position.set(fieldCenter.x - 14, 20, fieldCenter.z - 12);
        sunLight.color.setHex(0x64748b);
        sunLight.intensity = 0.28;
      }

      const snowMix = Math.max(0, Math.min(1, (albedo - 0.35) / 0.35));
      meadowMat.color.setRGB(
        THREE.MathUtils.lerp(1.0, 1.48, snowMix),
        THREE.MathUtils.lerp(1.0, 1.54, snowMix),
        THREE.MathUtils.lerp(1.0, 1.65, snowMix)
      );

      hemiLight.intensity = 0.24 + dayFactor * (0.58 - cloudiness * 0.16);
      hemiLight.groundColor.setRGB(
        THREE.MathUtils.lerp(0.22, 0.65, snowMix),
        THREE.MathUtils.lerp(0.34, 0.7, snowMix),
        THREE.MathUtils.lerp(0.12, 0.76, snowMix)
      );

      // Horizon fog color blended smoothly between night navy, warm dawn/sunset, and bright day sky
      const sunsetFactor = Math.max(0, 1 - Math.abs(solarPos.alphaSDeg - 3) / 11) * (1 - cloudiness * 0.6);
      const dayFogR = THREE.MathUtils.lerp(0.05, 0.74 - cloudiness * 0.15, dayFactor);
      const dayFogG = THREE.MathUtils.lerp(0.07, 0.82 - cloudiness * 0.18, dayFactor);
      const dayFogB = THREE.MathUtils.lerp(0.14, 0.90 - cloudiness * 0.16, dayFactor);
      scene.fog.color.setRGB(
        THREE.MathUtils.lerp(dayFogR, 0.88, sunsetFactor * 0.45),
        THREE.MathUtils.lerp(dayFogG, 0.68, sunsetFactor * 0.45),
        THREE.MathUtils.lerp(dayFogB, 0.56, sunsetFactor * 0.45)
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
    step() {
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

      if (camAnim) {
        camAnim.progress = Math.min(1, camAnim.progress + dt / 0.85);
        const t = 1 - Math.pow(1 - camAnim.progress, 3);
        camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, t);
        controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, t);
        if (camAnim.progress >= 1) camAnim = null;
      }

      controls.update();
      renderer.render(scene, camera);

      return {
        dt,
        elapsed,
        currentAzimuthDeg,
        currentTiltDeg,
        isMotorMoving,
        grassField
      };
    },
    dispose() {
      resizeObserver.disconnect();
      interactiveSun.dispose();
      controls.dispose();
      if (envRT) envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    }
  };
}
