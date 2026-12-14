import * as THREE from 'three';

function createCorrugatedTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 128, 64);

  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = '#2d323b';
    ctx.fillRect(x, 0, 4, 64);
    ctx.fillStyle = '#0c0d10';
    ctx.fillRect(x + 4, 0, 4, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 1);
  return tex;
}

function createBatteryLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#151921';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('LiFePO4 12.8V', 22, 48);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px monospace';
  ctx.fillText('20Ah  256Wh', 22, 80);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px monospace';
  ctx.fillText('BMS PROTECTED', 22, 104);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWire(points, colorHex, radius = 0.0045) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'catmullrom',
    0.2
  );
  const geo = new THREE.TubeGeometry(curve, 28, radius, 6, false);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.55,
    metalness: 0.1
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function createElectronicsStand({
  position = new THREE.Vector3(4.45, 0, 1.55),
  rotationY = -0.48
} = {}) {
  const root = new THREE.Group();
  root.name = 'Electronics_Stand_Root';

  const standGroup = new THREE.Group();
  standGroup.position.copy(position);
  standGroup.rotation.y = rotationY;
  root.add(standGroup);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.78,
    roughness: 0.35
  });
  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.65,
    roughness: 0.42
  });
  const backplateMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.72,
    roughness: 0.36
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x8b8e93,
    roughness: 0.9,
    metalness: 0.05
  });

  // Concrete footing
  const footing = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.11, 0.72), concreteMat);
  footing.position.set(0, 0.055, 0);
  footing.receiveShadow = true;
  footing.castShadow = true;
  standGroup.add(footing);

  // Two galvanized support legs
  for (const lx of [-0.30, 0.30]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.80, 0.055), steelMat);
    leg.position.set(lx, 0.50, -0.04);
    leg.castShadow = true;
    leg.receiveShadow = true;
    standGroup.add(leg);

    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.14), steelMat);
    flange.position.set(lx, 0.119, -0.04);
    flange.receiveShadow = true;
    standGroup.add(flange);
  }

  // Cabinet centered at Y = 1.32, Z = -0.02 (depth 0.28, width 0.84, height 0.92)
  const cabCenterY = 1.32;
  const cabW = 0.84;
  const cabH = 0.92;
  const cabD = 0.28;
  const wallT = 0.022;

  const cabGroup = new THREE.Group();
  cabGroup.position.set(0, cabCenterY, -0.02);
  standGroup.add(cabGroup);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(cabW, cabH, wallT), cabinetMat);
  backWall.position.set(0, 0, -cabD / 2 + wallT / 2);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  cabGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, cabH, cabD), cabinetMat);
  leftWall.position.set(-cabW / 2 + wallT / 2, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  cabGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, cabH, cabD), cabinetMat);
  rightWall.position.set(cabW / 2 - wallT / 2, 0, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  cabGroup.add(rightWall);

  const topWall = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.04, wallT, cabD + 0.04), cabinetMat);
  topWall.position.set(0, cabH / 2 - wallT / 2, 0.01);
  topWall.castShadow = true;
  topWall.receiveShadow = true;
  cabGroup.add(topWall);

  const bottomWall = new THREE.Mesh(new THREE.BoxGeometry(cabW, wallT, cabD), cabinetMat);
  bottomWall.position.set(0, -cabH / 2 + wallT / 2, 0);
  bottomWall.castShadow = true;
  bottomWall.receiveShadow = true;
  cabGroup.add(bottomWall);

  // Interior mounting plate (DIN backplate)
  const backplate = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.08, cabH - 0.08, 0.012), backplateMat);
  backplate.position.set(0, 0, -cabD / 2 + wallT + 0.016);
  backplate.receiveShadow = true;
  cabGroup.add(backplate);

  // Open transparent inspection door on left hinges
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-cabW / 2 + 0.015, 0, cabD / 2);
  doorPivot.rotation.y = -2.05;
  cabGroup.add(doorPivot);

  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(cabW - 0.04, cabH - 0.04, 0.01),
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.05
    })
  );
  doorGlass.position.set((cabW - 0.04) / 2, 0, 0);
  doorPivot.add(doorGlass);

  // PCB mounting Z plane
  const boardZ = -cabD / 2 + wallT + 0.032;
  const loader = new THREE.TextureLoader();

  const addBoard = (texFile, x, y, w, h, thickness = 0.014, edgeColor = 0x16181c) => {
    const tex = loader.load(`./textures/boards/${texFile}`);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const group = new THREE.Group();
    group.position.set(x, y, boardZ + thickness / 2);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.96, h * 0.96, thickness),
      new THREE.MeshStandardMaterial({ color: edgeColor, roughness: 0.65, metalness: 0.18 })
    );
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.35,
        roughness: 0.42,
        metalness: 0.12
      })
    );
    face.position.z = thickness / 2 + 0.001;
    face.receiveShadow = true;
    group.add(face);

    cabGroup.add(group);
    return group;
  };

  // Layout of 7 boards inside cabinet using exact cropped aspect ratios
  addBoard('esp32.png', -0.23, 0.29, 0.24, 0.24 / 1.8315, 0.016, 0x15181c);
  addBoard('rtc.png', 0.00, 0.30, 0.14, 0.14 / 1.7281, 0.014, 0x0d3b66);
  addBoard('ina219.png', 0.00, 0.12, 0.105, 0.105 / 1.1163, 0.014, 0x0a4475);

  addBoard('driver.png', -0.26, 0.11, 0.115, 0.115 / 1.3227, 0.014, 0x18181b);
  addBoard('driver.png', -0.13, 0.11, 0.115, 0.115 / 1.3227, 0.014, 0x18181b);

  addBoard('mppt.png', 0.21, 0.06, 0.21, 0.21 / 1.1257, 0.036, 0x0066aa);
  addBoard('lm2596.png', -0.14, -0.04, 0.165, 0.165 / 2.0328, 0.018, 0x0d3b66);

  // Live OLED_Screen module in upper right
  const oledGroup = new THREE.Group();
  oledGroup.position.set(0.21, 0.28, boardZ + 0.01);
  cabGroup.add(oledGroup);

  const oledBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.13, 0.018),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.2 })
  );
  oledBezel.castShadow = true;
  oledGroup.add(oledBezel);

  const oledCanvas = document.createElement('canvas');
  oledCanvas.width = 256;
  oledCanvas.height = 128;
  const oledCtx = oledCanvas.getContext('2d');
  const oledTex = new THREE.CanvasTexture(oledCanvas);
  oledTex.colorSpace = THREE.SRGBColorSpace;
  oledTex.minFilter = THREE.LinearFilter;

  const oledMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.185, 0.096),
    new THREE.MeshBasicMaterial({ map: oledTex, toneMapped: false })
  );
  oledMesh.name = 'OLED_Screen';
  oledMesh.position.set(0, 0, 0.0105);
  oledGroup.add(oledMesh);

  // 12V LiFePO4 Battery pack at bottom left
  const batGroup = new THREE.Group();
  batGroup.position.set(-0.16, -0.31, -0.02);
  cabGroup.add(batGroup);

  const batBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.20, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.2 })
  );
  batBody.castShadow = true;
  batBody.receiveShadow = true;
  batGroup.add(batBody);

  const batLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.12),
    new THREE.MeshStandardMaterial({ map: createBatteryLabelTexture(), roughness: 0.5 })
  );
  batLabel.position.set(0, 0, 0.076);
  batGroup.add(batLabel);

  // Battery terminals (+ red, - black)
  const termRed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.025, 12),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
  );
  termRed.position.set(0.11, 0.11, 0.03);
  batGroup.add(termRed);

  const termBlk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.025, 12),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 })
  );
  termBlk.position.set(-0.11, 0.11, 0.03);
  batGroup.add(termBlk);

  // DIN Terminal Block at bottom right
  const dinBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55 })
  );
  dinBlock.position.set(0.20, -0.27, boardZ + 0.03);
  dinBlock.castShadow = true;
  cabGroup.add(dinBlock);

  // Color-coded wiring harness inside cabinet
  const bz = boardZ + 0.018;
  cabGroup.add(
    // PV+ (DIN -> MPPT)
    createWire([[0.220, -0.23, bz + 0.01], [0.220, -0.13, bz + 0.015], [0.220, -0.025, bz]], 0xdc2626),
    // PV- (DIN -> MPPT)
    createWire([[0.200, -0.23, bz + 0.01], [0.200, -0.13, bz + 0.015], [0.200, -0.025, bz]], 0x18181b),
    // BATT+ (Battery + -> MPPT)
    createWire([[-0.05, -0.195, 0.01], [0.03, -0.145, bz + 0.025], [0.13, -0.115, bz + 0.015], [0.174, -0.025, bz]], 0xef4444),
    // BATT- (Battery - -> MPPT, routed above battery housing)
    createWire([[-0.27, -0.195, 0.01], [-0.25, -0.145, 0.005], [-0.03, -0.130, bz + 0.02], [0.11, -0.105, bz + 0.015], [0.154, -0.025, bz]], 0x27272a),
    // MPPT LOAD+ -> INA219 Vin+
    createWire([[0.268, -0.025, bz], [0.268, -0.08, bz + 0.01], [0.080, -0.08, bz + 0.01], [0.080, 0.165, bz + 0.01], [0.008, 0.153, bz]], 0xf59e0b),
    // INA219 Vin- -> LM2596 IN+
    createWire([[-0.008, 0.153, bz], [-0.058, 0.180, bz + 0.01], [-0.062, 0.032, bz + 0.01], [-0.215, 0.022, bz + 0.01], [-0.215, -0.008, bz]], 0xea580c),
    // LM2596 OUT+ -> ESP32 5V (around left channel)
    createWire([[-0.064, -0.008, bz], [-0.064, 0.038, bz + 0.015], [-0.340, 0.038, bz + 0.015], [-0.340, 0.205, bz + 0.01], [-0.320, 0.232, bz]], 0x3b82f6),
    // I2C ESP32 -> RTC DS3231
    createWire([[-0.130, 0.232, bz], [-0.095, 0.265, bz + 0.012], [-0.064, 0.290, bz]], 0x22c55e),
    // I2C RTC -> OLED
    createWire([[0.064, 0.290, bz], [0.085, 0.290, bz + 0.012], [0.106, 0.290, bz]], 0x06b6d4),
    // I2C RTC -> INA219 SCL/SDA
    createWire([[-0.040, 0.264, bz], [-0.058, 0.215, bz + 0.01], [-0.058, 0.065, bz + 0.01], [-0.006, 0.081, bz]], 0x14b8a6),
    // STEP/DIR ESP32 -> Driver 1
    createWire([[-0.260, 0.232, bz], [-0.260, 0.190, bz + 0.012], [-0.260, 0.148, bz]], 0xa855f7),
    // STEP/DIR ESP32 -> Driver 2
    createWire([[-0.180, 0.232, bz], [-0.155, 0.190, bz + 0.012], [-0.130, 0.148, bz]], 0xec4899)
  );

  // Corrugated conduit (goffra) from Base_Pole -> Concrete_Base -> Grass -> bottom of cabinet
  const glandLocal = new THREE.Vector3(0.20, -cabH / 2 - 0.01, -0.02);
  const glandWorld = glandLocal.clone().add(new THREE.Vector3(0, cabCenterY, 0));
  glandWorld.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY).add(position);

  const approachWorld = new THREE.Vector3(0.20, 0.032, 0.18)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY)
    .add(position);

  const conduitPts = [
    new THREE.Vector3(0.08, 1.50, 0.06),
    new THREE.Vector3(0.11, 0.95, 0.08),
    new THREE.Vector3(0.15, 0.24, 0.12),
    new THREE.Vector3(0.38, 0.148, 0.18),
    new THREE.Vector3(1.66, 0.148, 0.54),
    new THREE.Vector3(1.88, 0.032, 0.62),
    new THREE.Vector3(3.15, 0.032, 1.08),
    approachWorld,
    new THREE.Vector3(glandWorld.x, 0.35, glandWorld.z),
    new THREE.Vector3(glandWorld.x, glandWorld.y + 0.04, glandWorld.z)
  ];

  const conduitCurve = new THREE.CatmullRomCurve3(conduitPts, false, 'catmullrom', 0.22);
  const conduitTex = createCorrugatedTexture();
  const conduitGeo = new THREE.TubeGeometry(conduitCurve, 96, 0.026, 12, false);
  const conduitMat = new THREE.MeshStandardMaterial({
    color: 0x20232a,
    map: conduitTex,
    bumpMap: conduitTex,
    bumpScale: 0.008,
    roughness: 0.72,
    metalness: 0.12
  });
  const conduitMesh = new THREE.Mesh(conduitGeo, conduitMat);
  conduitMesh.castShadow = true;
  conduitMesh.receiveShadow = true;
  root.add(conduitMesh);

  // Pole mounting clamps holding conduit along Base_Pole
  for (const cy of [1.28, 0.85, 0.42]) {
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.009, 8, 24), steelMat);
    clamp.rotation.x = Math.PI / 2;
    clamp.position.set(0, cy, 0);
    root.add(clamp);
  }

  let lastOledUpdate = -1;

  function drawOLED({
    modeLabel = 'SEAS-4',
    timeStr = '12:00',
    statusTag = 'SLEEP',
    azimuthDeg = 0,
    tiltDeg = 0,
    grossPowerW = 0,
    motorPowerW = 0,
    netPowerW = 0,
    irradiance = 0,
    cellTemp = 20,
    batterySoc = 78,
    batteryVoltage = 13.1,
    batteryCurrentA = 0
  }) {
    oledCtx.fillStyle = '#03080d';
    oledCtx.fillRect(0, 0, 256, 128);

    // Top yellow SSD1306 zone (0..24px)
    oledCtx.fillStyle = '#0d1a24';
    oledCtx.fillRect(0, 0, 256, 24);
    oledCtx.fillStyle = '#fde047';
    oledCtx.font = 'bold 13px monospace';
    oledCtx.fillText(modeLabel, 6, 17);
    oledCtx.fillText(timeStr, 78, 17);
    oledCtx.fillStyle = statusTag === 'SLEEP' ? '#34d399' : '#fb923c';
    oledCtx.fillText(statusTag, 134, 17);
    oledCtx.fillStyle = '#fde047';
    oledCtx.fillText(`${Math.round(batterySoc)}%`, 212, 17);

    // Divider
    oledCtx.fillStyle = '#0ea5e9';
    oledCtx.fillRect(0, 24, 256, 2);

    // Main cyan/mint telemetry zone
    oledCtx.fillStyle = '#38f8e2';
    oledCtx.font = 'bold 14px monospace';
    const azSign = azimuthDeg >= 0 ? '+' : '';
    oledCtx.fillText(`AZ:${azSign}${azimuthDeg.toFixed(1)}°`, 8, 46);
    oledCtx.fillText(`TILT:${tiltDeg.toFixed(1)}°`, 130, 46);

    oledCtx.fillStyle = '#7dd3fc';
    oledCtx.fillText(`GEN:${Math.round(grossPowerW)}W`, 8, 70);
    oledCtx.fillStyle = motorPowerW >= 0.5 ? '#fda4af' : '#34d399';
    const motStr = motorPowerW < 0.1 ? '0' : Math.round(motorPowerW);
    oledCtx.fillText(`MOT:-${motStr}W`, 130, 70);

    oledCtx.fillStyle = '#34d399';
    oledCtx.fillText(`NET:${Math.round(netPowerW)}W`, 8, 94);
    oledCtx.fillStyle = '#a5f3fc';
    oledCtx.fillText(`It:${Math.round(irradiance)}`, 130, 94);

    const curSign = batteryCurrentA >= 0 ? '+' : '';
    oledCtx.fillStyle = '#a5f3fc';
    oledCtx.font = '13px monospace';
    oledCtx.fillText(`BAT:${batteryVoltage.toFixed(1)}V ${curSign}${batteryCurrentA.toFixed(1)}A`, 8, 117);
    oledCtx.fillText(`Tc:${cellTemp.toFixed(0)}C`, 184, 117);

    oledTex.needsUpdate = true;
  }

  // Initial OLED render
  drawOLED({});

  return {
    root,
    updateOLED(telemetry, nowSec = performance.now() * 0.001) {
      if (lastOledUpdate >= 0 && nowSec - lastOledUpdate < 0.1) return;
      lastOledUpdate = nowSec;
      drawOLED(telemetry);
    },
    getFocusCameraPose() {
      const localCam = new THREE.Vector3(0.05, 1.38, 0.92);
      const localTarget = new THREE.Vector3(0.02, 1.32, -0.02);
      return {
        position: localCam.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY).add(position),
        target: localTarget.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY).add(position)
      };
    }
  };
}
