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
import { createDailyPowerChart } from './ui/dailyPowerChart.js';
import { bindUIControls } from './ui/controls.js';

const state = {
  cityId: 'kyiv',
  latDeg: 50.45,
  seasonId: 'summer',
  dayOfYear: 172,
  solarTime: 12.0,
  isPlaying: false,
  simSpeed: 10,
  simMode: 'day',

  cloudiness: 0.10,
  ambientTemp: 28,
  albedo: 0.20,
  etaSTC: 0.21,
  area: 18.0,
  panelCount: 1,
  showSolarRays: true,

  mode: 'seasonal',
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
  return '2AX-CMP';
}

const sceneCanvas = document.getElementById('scene-canvas');
const chartCanvas = document.getElementById('annual-chart');
const annualChart = createAnnualChart(chartCanvas);
const dailyPowerChart = createDailyPowerChart(document.getElementById('daily-power-chart'));

let ui = null;

const modelLoaderEl = document.getElementById('model-loader');
const modelLoaderTextEl = document.getElementById('model-loader-text');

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
  },
  onModelProgress(pct) {
    if (modelLoaderTextEl && pct !== null) {
      modelLoaderTextEl.textContent = `Завантаження 3D-моделі… ${pct}%`;
    }
  },
  onModelLoaded() {
    modelLoaderEl?.classList.add('is-hidden');
  },
  onModelError() {
    if (modelLoaderTextEl) {
      modelLoaderTextEl.textContent = 'Не вдалося завантажити 3D-модель (panel.glb)';
    }
  }
});

function effectiveState() {
  return {
    ...state,
    N: state.dayOfYear,
    area: state.area * state.panelCount,
    motorPowerW: state.motorPowerW * state.panelCount
  };
}

function recomputeDailyAndAnnual(updateAnnual = true) {
  const eff = effectiveState();
  dailyMetricsCache = computeDailyMetrics(eff);
  dailyPowerChart.render(eff);
  if (updateAnnual) {
    annualMetricsCache = computeAnnualComparison(eff);
    annualChart.render(annualMetricsCache, state.mode, state.seasonalN);
    ui?.updateComparisonSummary(annualMetricsCache);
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
    ambientTemp: state.ambientTemp,
    latDeg: state.latDeg,
    dayOfYear: state.dayOfYear
  });
}

ui = bindUIControls(state, {
  onStateChange(scope) {
    ui.syncControls();
    if (scope === 'field') {
      trackerScene.setPanelCount(state.panelCount);
      recomputeDailyAndAnnual(true);
    } else if (scope === 'annual') {
      recomputeDailyAndAnnual(true);
    } else if (scope === 'mech' || scope === 'env') {
      recomputeDailyAndAnnual(false);
    }
    if (scope === 'mech') {
      annualChart.render(annualMetricsCache, state.mode, state.seasonalN);
      ui.updateComparisonSummary(annualMetricsCache);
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
    dailyPowerChart.refreshTheme();
  }
});

recomputeDailyAndAnnual(true);
recomputeAndApply();

// Snap initial rig pose directly to summer seasonal south-facing tilt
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

let dayProgress = state.dayOfYear;

function seasonIdForDay(N) {
  if (N >= 335 || N <= 59) return 'winter';
  if (N >= 60 && N <= 151) return 'spring';
  if (N >= 152 && N <= 243) return 'summer';
  return 'autumn';
}

function applyDayClimate(N) {
  state.seasonId = seasonIdForDay(N);
  state.ambientTemp = Math.round(10 - 15 * Math.cos((2 * Math.PI * (N - 18)) / 365));
  state.albedo = state.ambientTemp <= 0 ? 0.65 : 0.20;
}

let lastMarkerTime = -1;
let lastMarkerPower = -1;

function animate() {
  requestAnimationFrame(animate);

  const windStrength = state.protection === 'storm' ? 2.4 : 1.0;
  const frame = trackerScene.step(windStrength);

  if (state.isPlaying) {
    if (state.simMode === 'year') {
      const daysPerSec = state.simSpeed === 60 ? 30 : state.simSpeed === 10 ? 14 : 6;
      dayProgress += frame.dt * daysPerSec;
      while (dayProgress > 365) dayProgress -= 365;
      const nextDay = Math.max(1, Math.min(365, Math.floor(dayProgress)));
      if (nextDay !== state.dayOfYear) {
        state.dayOfYear = nextDay;
        applyDayClimate(nextDay);
        recomputeDailyAndAnnual(false);
      }
    } else {
      // 1x = 1 solar min/sec, 10x = 10 min/sec, 60x = 1 hr/sec; rolls into next day at 24:00
      const deltaHours = (frame.dt * state.simSpeed) / 60;
      state.solarTime += deltaHours;
      if (state.solarTime >= 24) {
        state.solarTime -= 24;
        state.dayOfYear = (state.dayOfYear % 365) + 1;
        dayProgress = state.dayOfYear;
        applyDayClimate(state.dayOfYear);
        recomputeDailyAndAnnual(false);
      }
    }
    ui.syncControls();
    recomputeAndApply();
  } else {
    dayProgress = state.dayOfYear;
  }

  const solarPos = solarPosition(state.latDeg, state.dayOfYear, state.solarTime);
  const totalMotorNominalW = state.motorPowerW * state.panelCount;
  let activeMotorW = 0.02 * state.panelCount;
  let statusTag = 'SLEEP';

  if (state.mode === 'two_axis' && state.protection === 'none') {
    if (solarPos.isDaylight) {
      activeMotorW = frame.isMotorMoving ? totalMotorNominalW : totalMotorNominalW * 0.65;
      statusTag = 'TRACK';
    } else {
      activeMotorW = 0.5 * state.panelCount;
      statusTag = 'STBY';
    }
  } else if (frame.isMotorMoving) {
    activeMotorW = totalMotorNominalW;
    statusTag = 'MOVE';
  }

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
    area: state.area * state.panelCount,
    motorPowerW: activeMotorW
  });

  trackerScene.updateSolarRays({
    enabled: state.showSolarRays,
    solarPos,
    panelTiltDeg: frame.currentTiltDeg,
    panelAzimuthDeg: frame.currentAzimuthDeg,
    cosTheta: inst.cosTheta,
    cloudiness: state.cloudiness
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
    statusTag,
    azimuthDeg: frame.currentAzimuthDeg,
    tiltDeg: frame.currentTiltDeg,
    grossPowerW: inst.grossPowerW,
    motorPowerW: activeMotorW,
    netPowerW: Math.max(0, inst.netPowerW),
    irradiance: inst.It,
    cellTemp: inst.cellTemp,
    batterySoc: state.batterySoc,
    batteryVoltage: batVoltage,
    batteryCurrentA: batCurrentA
  });

  const netPowerPos = Math.max(0, inst.netPowerW);
  if (
    Math.abs(state.solarTime - lastMarkerTime) > 1e-4 ||
    Math.abs(netPowerPos - lastMarkerPower) > 0.5
  ) {
    lastMarkerTime = state.solarTime;
    lastMarkerPower = netPowerPos;
    dailyPowerChart.setCurrentTime(state.solarTime, netPowerPos);
  }

  ui.updateReadouts({
    solarPos,
    inst,
    daily: dailyMetricsCache,
    currentAzimuthDeg: frame.currentAzimuthDeg,
    currentTiltDeg: frame.currentTiltDeg,
    isMotorMoving: frame.isMotorMoving,
    activeMotorW
  });
}

requestAnimationFrame(animate);
