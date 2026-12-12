import './styles/m3-tokens.css';
import './styles/app.css';

import {
  clamp,
  formatSolarTime,
  solarPosition,
  computeTargetAngles,
  computeInstantaneous,
  computeDailyMetrics,
  computeAnnualComparison
} from './physics/solarMath.js';
import { createTrackerScene } from './scene/trackerScene.js';
import { createAnnualChart } from './ui/annualChart.js';
import { bindUIControls } from './ui/controls.js';

const state = {
  cityId: 'kyiv',
  latDeg: 50.45,
  seasonId: 'summer',
  dayOfYear: 172,
  solarTime: 12.0,
  isPlaying: false,
  simSpeed: 10,

  cloudiness: 0.10,
  ambientTemp: 28,
  albedo: 0.20,
  etaSTC: 0.21,
  area: 10.0,

  mode: 'two_axis',
  oneAxisType: 'azimuth',
  seasonalN: 4,
  protection: 'none',
  manualTiltDeg: 35,
  manualAzimuthDeg: 0,
  actuatorSpeed: 24,
  motorPowerW: 18,

  batterySoc: 76.0
};

let dailyMetricsCache = null;
let annualMetricsCache = null;

function modeCodeForOLED() {
  if (state.protection === 'storm') return 'STORM';
  if (state.protection === 'snow') return 'SNOW';
  if (state.mode === 'fixed') return 'FIXED';
  if (state.mode === 'seasonal') return `SEAS-${state.seasonalN}`;
  if (state.mode === 'one_axis') return '1-AXIS';
  return '2-AXIS';
}

const sceneCanvas = document.getElementById('scene-canvas');
const chartCanvas = document.getElementById('annual-chart');
const annualChart = createAnnualChart(chartCanvas);

let ui = null;

const trackerScene = createTrackerScene({
  canvas: sceneCanvas,
  onDragSolarTime(newTime) {
    state.isPlaying = false;
    state.solarTime = clamp(newTime, 0, 24);
    ui?.syncControls();
    recomputeAndApply();
  },
  onDragStateChange(isDragging) {
    const hint = document.getElementById('sun-hint-pill');
    if (hint) {
      hint.style.opacity = isDragging ? '0.35' : '1';
    }
  }
});

function recomputeDailyAndAnnual(updateAnnual = true) {
  dailyMetricsCache = computeDailyMetrics(state);
  if (updateAnnual) {
    annualMetricsCache = computeAnnualComparison(state);
    annualChart.render(annualMetricsCache, state.mode, state.seasonalN);
  }
}

function recomputeAndApply() {
  const solarPos = solarPosition(state.latDeg, state.dayOfYear, state.solarTime);
  const targets = computeTargetAngles({
    mode: state.mode,
    oneAxisType: state.oneAxisType,
    seasonalN: state.seasonalN,
    protection: state.protection,
    latDeg: state.latDeg,
    N: state.dayOfYear,
    solarPos,
    manualTiltDeg: state.manualTiltDeg,
    manualAzimuthDeg: state.manualAzimuthDeg,
    cloudiness: state.cloudiness,
    albedo: state.albedo
  });

  trackerScene.setTargets({
    azimuthDeg: targets.gamma,
    tiltDeg: targets.beta,
    speedDegPerSec: state.actuatorSpeed
  });

  trackerScene.updateEnvironment({
    solarPos,
    cloudiness: state.cloudiness,
    albedo: state.albedo,
    latDeg: state.latDeg,
    dayOfYear: state.dayOfYear
  });
}

ui = bindUIControls(state, {
  onStateChange(scope) {
    ui.syncControls();
    if (scope === 'annual') {
      recomputeDailyAndAnnual(true);
    } else if (scope === 'mech' || scope === 'env') {
      recomputeDailyAndAnnual(false);
    }
    if (scope === 'mech') {
      annualChart.render(annualMetricsCache, state.mode, state.seasonalN);
    }
    recomputeAndApply();
  },
  onToggleFocus() {
    return trackerScene.toggleCameraFocus();
  },
  onThemeChange() {
    if (annualMetricsCache) {
      annualChart.render(annualMetricsCache, state.mode, state.seasonalN);
    }
  }
});

recomputeDailyAndAnnual(true);
recomputeAndApply();

// Snap initial rig pose directly to summer noon
const initPos = solarPosition(state.latDeg, state.dayOfYear, state.solarTime);
const initTarget = computeTargetAngles({
  mode: state.mode,
  oneAxisType: state.oneAxisType,
  seasonalN: state.seasonalN,
  protection: state.protection,
  latDeg: state.latDeg,
  N: state.dayOfYear,
  solarPos: initPos,
  manualTiltDeg: state.manualTiltDeg,
  manualAzimuthDeg: state.manualAzimuthDeg,
  cloudiness: state.cloudiness,
  albedo: state.albedo
});
trackerScene.snapToTargets({ azimuthDeg: initTarget.gamma, tiltDeg: initTarget.beta });

function animate() {
  requestAnimationFrame(animate);

  const frame = trackerScene.step();

  if (state.isPlaying) {
    // 1x = 1 solar min/sec (1/60 hr/sec), 10x = 10 min/sec, 60x = 1 hr/sec
    const deltaHours = (frame.dt * state.simSpeed) / 60;
    state.solarTime = (state.solarTime + deltaHours) % 24;
    ui.syncControls();
    recomputeAndApply();
  }

  const windStrength = state.protection === 'storm' ? 2.4 : 1.0;
  frame.grassField.update(frame.elapsed, windStrength, state.albedo);

  const solarPos = solarPosition(state.latDeg, state.dayOfYear, state.solarTime);
  const activeMotorW = frame.isMotorMoving ? state.motorPowerW : 0;

  const inst = computeInstantaneous({
    latDeg: state.latDeg,
    N: state.dayOfYear,
    t: state.solarTime,
    mode: state.mode,
    panelTiltDeg: frame.currentTiltDeg,
    panelAzimuthDeg: frame.currentAzimuthDeg,
    cloudiness: state.cloudiness,
    ambientTemp: state.ambientTemp,
    albedo: state.albedo,
    etaSTC: state.etaSTC,
    area: state.area,
    motorPowerW: activeMotorW
  });

  // Update 12V 20Ah (256 Wh) battery telemetry
  const batCurrentA = clamp(inst.netPowerW / 13.2 - 0.15, -6, 25);
  if (state.isPlaying) {
    const simDtHours = (frame.dt * state.simSpeed) / 60;
    state.batterySoc = clamp(state.batterySoc + ((batCurrentA * 12.8 * simDtHours) / 256) * 100, 12, 100);
  }
  const batVoltage = 12.0 + (state.batterySoc / 100) * 1.6 + (batCurrentA > 0 ? 0.2 : -0.15);

  trackerScene.updateOLED({
    modeLabel: modeCodeForOLED(),
    timeStr: formatSolarTime(state.solarTime),
    azimuthDeg: frame.currentAzimuthDeg,
    tiltDeg: frame.currentTiltDeg,
    powerW: Math.max(0, inst.netPowerW),
    irradiance: inst.It,
    cellTemp: inst.cellTemp,
    etaPct: inst.eta * 100,
    batterySoc: state.batterySoc,
    batteryVoltage: batVoltage,
    batteryCurrentA: batCurrentA
  });

  ui.updateReadouts({
    solarPos,
    inst,
    daily: dailyMetricsCache,
    currentAzimuthDeg: frame.currentAzimuthDeg,
    currentTiltDeg: frame.currentTiltDeg,
    isMotorMoving: frame.isMotorMoving
  });
}

requestAnimationFrame(animate);
