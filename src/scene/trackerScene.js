import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { degToRad } from '../physics/solarMath.js';
import { createGrassField } from './grassField.js';
import { createElectronicsStand } from './electronicsStand.js';
import { createInteractiveSun, sunDirectionFromAngles } from './interactiveSun.js';

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const GROUND_SHIFT_Y = 1.32;
const MAST_LIFT_Y = 0.55;
const PANEL_REST_TILT_DEG = 20.0;

const OVERVIEW_CAM = {
  position: new THREE.Vector3(7.4, 4.3, 7.8),
  target: new THREE.Vector3(0.9, 1.35, 0.35)
};

function shortestAngleDeltaDeg(fromDeg, toDeg) {
  let diff = ((toDeg - fromDeg + 540) % 360) - 180;
  return diff;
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
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xcbd5e1, 0.0085);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 160);
  camera.position.copy(OVERVIEW_CAM.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(OVERVIEW_CAM.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.025;
  controls.minDistance = 0.65;
  controls.maxDistance = 32;
  controls.update();

  // PMREM environment for metallic PBR reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;

  // Procedural Sky
  const sky = new Sky();
  sky.scale.setScalar(120);
  scene.add(sky);
  const skyUniforms = sky.material.uniforms;
  skyUniforms.turbidity.value = 4.0;
  skyUniforms.rayleigh.value = 1.6;
  skyUniforms.mieCoefficient.value = 0.005;
  skyUniforms.mieDirectionalG.value = 0.82;

  // Sun DirectionalLight + HemisphereLight
  const sunLight = new THREE.DirectionalLight(0xfff4e0, 2.8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 65;
  sunLight.shadow.camera.left = -9.5;
  sunLight.shadow.camera.right = 9.5;
  sunLight.shadow.camera.top = 9.5;
  sunLight.shadow.camera.bottom = -9.5;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x3f6212, 0.65);
  scene.add(hemiLight);

  // Extended meadow ground plane surrounding Ground_Grass
  const meadowGeo = new THREE.CircleGeometry(55, 64);
  meadowGeo.rotateX(-Math.PI / 2);
  const meadowMat = new THREE.MeshStandardMaterial({
    color: 0x3b5820,
    roughness: 0.95,
    metalness: 0.0
  });
  const meadowMesh = new THREE.Mesh(meadowGeo, meadowMat);
  meadowMesh.position.y = -0.006;
  meadowMesh.receiveShadow = true;
  scene.add(meadowMesh);

  // Subtle compass ring around concrete pad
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
    count: 9500,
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

  // Tracker Rig State
  let azimuthHead = null;
  let tiltPanels = null;
  let tiltGear = null;
  let qInitAz = new THREE.Quaternion();
  const qYaw = new THREE.Quaternion();
  let groundGrassMat = null;

  let currentAzimuthDeg = 0;
  let currentTiltDeg = 20;
  let targetAzimuthDeg = 0;
  let targetTiltDeg = 20;
  let actuatorSpeedDegPerSec = 24;

  // Camera transition state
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
    if (!azimuthHead || !tiltPanels || !tiltGear) return;

    const gammaRad = degToRad(azDeg);
    const yaw = -Math.PI / 2 - gammaRad;
    qYaw.setFromAxisAngle(WORLD_UP, yaw);
    azimuthHead.quaternion.copy(qYaw).multiply(qInitAz);

    const tiltDeltaRad = degToRad(PANEL_REST_TILT_DEG - tiltDeg);
    tiltPanels.rotation.y = tiltDeltaRad;
    tiltGear.rotation.y = -tiltDeltaRad;
  }

  // Load panel.glb
  const gltfLoader = new GLTFLoader();
  gltfLoader.load(
    '/panel.glb',
    (gltf) => {
      const modelRoot = gltf.scene;
      modelRoot.position.y += GROUND_SHIFT_Y;

      let basePoleMat = null;

      modelRoot.traverse((obj) => {
        if (obj.isMesh) {
          const isGrass = obj.name === 'Ground_Grass' || obj.parent?.name === 'Ground_Grass';
          obj.castShadow = !isGrass;
          obj.receiveShadow = true;
          if (isGrass && obj.material) {
            groundGrassMat = obj.material;
          }
          if (obj.name === 'Base_Pole' && obj.material) {
            basePoleMat = obj.material;
          }
        }
      });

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
          riserGroup.add(bolt);
        }
      }
      scene.add(riserGroup);

      scene.add(modelRoot);

      azimuthHead = modelRoot.getObjectByName('Azimuth_Head');
      tiltPanels = modelRoot.getObjectByName('Tilt_Panels');
      tiltGear = modelRoot.getObjectByName('Tilt_Gear');

      if (azimuthHead) {
        qInitAz.copy(azimuthHead.quaternion);
      }

      applyTrackerKinematics(currentAzimuthDeg, currentTiltDeg);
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
      skyUniforms.sunPosition.value.copy(sunDir);
      skyUniforms.turbidity.value = 2.5 + cloudiness * 16;
      skyUniforms.rayleigh.value = Math.max(0.4, 2.2 - cloudiness * 1.4);

      const elev = Math.max(0, solarPos.alphaSDeg);
      const dayFactor = Math.max(0, Math.min(1, (solarPos.alphaSDeg + 2) / 14));
      const clearFactor = 1 - cloudiness * 0.72;

      if (solarPos.alphaSDeg > -2) {
        sunLight.position.copy(sunDir).multiplyScalar(28);
        const warmth = Math.max(0, Math.min(1, elev / 30));
        sunLight.color.setHSL(0.08 + warmth * 0.04, 0.85 - warmth * 0.7, 0.65 + warmth * 0.32);
        sunLight.intensity = (0.3 + dayFactor * 2.8) * clearFactor;
      } else {
        // Subtle moonlight at night so scene remains legible
        sunLight.position.set(-12, 18, -10);
        sunLight.color.setHex(0x64748b);
        sunLight.intensity = 0.25;
      }

      const snowMix = Math.max(0, Math.min(1, (albedo - 0.35) / 0.35));
      meadowMat.color.setRGB(
        THREE.MathUtils.lerp(0.23, 0.78, snowMix),
        THREE.MathUtils.lerp(0.35, 0.83, snowMix),
        THREE.MathUtils.lerp(0.13, 0.88, snowMix)
      );
      if (groundGrassMat) {
        groundGrassMat.color.setRGB(
          THREE.MathUtils.lerp(1.0, 1.35, snowMix),
          THREE.MathUtils.lerp(1.0, 1.42, snowMix),
          THREE.MathUtils.lerp(1.0, 1.55, snowMix)
        );
      }

      hemiLight.intensity = 0.22 + dayFactor * (0.55 - cloudiness * 0.18);
      hemiLight.groundColor.setRGB(
        THREE.MathUtils.lerp(0.22, 0.65, snowMix),
        THREE.MathUtils.lerp(0.34, 0.7, snowMix),
        THREE.MathUtils.lerp(0.12, 0.76, snowMix)
      );

      const fogLuma = 0.06 + dayFactor * (0.72 - cloudiness * 0.22);
      scene.fog.color.setRGB(fogLuma * 0.88, fogLuma * 0.94, fogLuma);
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
        startCameraTransition(OVERVIEW_CAM.position, OVERVIEW_CAM.target);
      }
      return focusMode;
    },
    getFocusMode() {
      return focusMode;
    },
    step() {
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      // Smooth actuator interpolation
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
      pmrem.dispose();
      renderer.dispose();
    }
  };
}
