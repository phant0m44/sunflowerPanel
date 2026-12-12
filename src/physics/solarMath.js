export const I_SC = 1367;
export const HOTTEL_A0 = 0.128;
export const HOTTEL_A1 = 0.756;
export const HOTTEL_K = 0.387;
export const NOCT = 45;
export const ALPHA_T = 0.004;
export const MAX_TILT_DEG = 85;

export const UKRAINE_CITIES = [
  { id: 'kyiv', name: 'Київ', lat: 50.45 },
  { id: 'lviv', name: 'Львів', lat: 49.84 },
  { id: 'odesa', name: 'Одеса', lat: 46.48 },
  { id: 'irshava', name: 'Ужгород / Іршава', lat: 48.32 }
];

export const SEASONS = {
  winter: { id: 'winter', label: 'Зима', dayOfYear: 355, ambientTemp: -5, albedo: 0.65 },
  spring: { id: 'spring', label: 'Весна', dayOfYear: 80, ambientTemp: 12, albedo: 0.25 },
  summer: { id: 'summer', label: 'Літо', dayOfYear: 172, ambientTemp: 28, albedo: 0.20 },
  autumn: { id: 'autumn', label: 'Осінь', dayOfYear: 266, ambientTemp: 13, albedo: 0.25 }
};

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MONTH_NAMES_GEN = [
  'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
  'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'
];

export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad) {
  return (rad * 180) / Math.PI;
}

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function dayOfYearToDateLabel(dayOfYear) {
  let rem = Math.round(clamp(dayOfYear, 1, 365));
  for (let m = 0; m < 12; m += 1) {
    if (rem <= MONTH_DAYS[m]) {
      return `${rem} ${MONTH_NAMES_GEN[m]}`;
    }
    rem -= MONTH_DAYS[m];
  }
  return '31 грудня';
}

export function formatSolarTime(hours) {
  const clamped = clamp(hours, 0, 24);
  let h = Math.floor(clamped);
  let m = Math.round((clamped - h) * 60);
  if (m === 60) {
    h += 1;
    m = 0;
  }
  if (h === 24) {
    return '24:00';
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Solar declination (Cooper model) in degrees.
 */
export function solarDeclinationDeg(N) {
  return 23.45 * Math.sin(degToRad((360 * (284 + N)) / 365));
}

/**
 * Hour angle in degrees from solar noon (negative morning, positive afternoon).
 */
export function hourAngleDeg(t) {
  return 15 * (t - 12);
}

/**
 * Sunset hour angle in degrees.
 */
export function sunsetHourAngleDeg(latDeg, declDeg) {
  const cosWs = clamp(-Math.tan(degToRad(latDeg)) * Math.tan(degToRad(declDeg)), -1, 1);
  return radToDeg(Math.acos(cosWs));
}

export function sunriseSunsetHours(latDeg, N) {
  const declDeg = solarDeclinationDeg(N);
  const omegaSDeg = sunsetHourAngleDeg(latDeg, declDeg);
  const halfDay = omegaSDeg / 15;
  return {
    sunrise: 12 - halfDay,
    sunset: 12 + halfDay,
    daylightHours: halfDay * 2,
    omegaSDeg
  };
}

/**
 * Computes solar zenith, altitude, and azimuth (from South, negative East, positive West).
 */
export function solarPosition(latDeg, N, t) {
  const declDeg = solarDeclinationDeg(N);
  const omegaDeg = hourAngleDeg(t);
  const phi = degToRad(latDeg);
  const delta = degToRad(declDeg);
  const omega = degToRad(omegaDeg);

  const cosThetaZ = clamp(
    Math.cos(phi) * Math.cos(delta) * Math.cos(omega) + Math.sin(phi) * Math.sin(delta),
    -1,
    1
  );
  const thetaZDeg = radToDeg(Math.acos(cosThetaZ));
  const alphaSDeg = 90 - thetaZDeg;
  const alphaS = degToRad(alphaSDeg);
  const cosAlpha = Math.cos(alphaS);

  let gammaSDeg = 0;
  if (Math.abs(cosAlpha) > 1e-6 && Math.abs(Math.cos(phi)) > 1e-6) {
    const cosGammaS = clamp(
      (Math.sin(alphaS) * Math.sin(phi) - Math.sin(delta)) / (cosAlpha * Math.cos(phi)),
      -1,
      1
    );
    const sign = omegaDeg === 0 ? 0 : Math.sign(omegaDeg);
    gammaSDeg = sign * radToDeg(Math.acos(cosGammaS));
  }

  return {
    declDeg,
    omegaDeg,
    cosThetaZ,
    thetaZDeg,
    alphaSDeg,
    gammaSDeg,
    isDaylight: cosThetaZ > 0.05
  };
}

/**
 * Angle of incidence cosine on tilted panel.
 * Uses Mode 1 for south-facing fixed/seasonal panels and Mode 2 (Duffie & Beckman) otherwise.
 */
export function incidenceCosine({
  mode,
  latDeg,
  declDeg,
  omegaDeg,
  cosThetaZ,
  thetaZDeg,
  gammaSDeg,
  panelTiltDeg,
  panelAzimuthDeg
}) {
  const beta = degToRad(panelTiltDeg);
  let cosTheta;

  if ((mode === 'fixed' || mode === 'seasonal') && Math.abs(panelAzimuthDeg) < 1e-4) {
    const phiMinusBeta = degToRad(latDeg - panelTiltDeg);
    const delta = degToRad(declDeg);
    const omega = degToRad(omegaDeg);
    cosTheta = Math.sin(delta) * Math.sin(phiMinusBeta) +
      Math.cos(delta) * Math.cos(omega) * Math.cos(phiMinusBeta);
  } else {
    const thetaZ = degToRad(thetaZDeg);
    const gammaDiff = degToRad(gammaSDeg - panelAzimuthDeg);
    cosTheta = cosThetaZ * Math.cos(beta) +
      Math.sin(thetaZ) * Math.sin(beta) * Math.cos(gammaDiff);
  }

  return Math.max(0, Math.min(1, cosTheta));
}

/**
 * Hottel clear-sky + cloudiness + Liu & Jordan isotropic tilted irradiance (W/m^2).
 */
export function computeIrradiance({ N, cosThetaZ, cosTheta, panelTiltDeg, cloudiness, albedo }) {
  if (cosThetaZ <= 0.05) {
    return { I0: 0, Idir: 0, Idif: 0, Ib: 0, Id: 0, I: 0, Rb: 0, It: 0 };
  }

  const I0 = I_SC * (1 + 0.033 * Math.cos(degToRad((360 * N) / 365)));
  const Idir = I0 * (HOTTEL_A0 + HOTTEL_A1 * Math.exp(-HOTTEL_K / cosThetaZ));
  const Idif = Math.max(0, (0.271 * I0 - 0.2939 * Idir) * cosThetaZ);

  const C = clamp(cloudiness, 0, 1);
  const Ib = Idir * cosThetaZ * (1 - 0.85 * C);
  const Id = Idif * (1 - 0.4 * C) + Idir * cosThetaZ * 0.25 * C;
  const I = Ib + Id;

  const beta = degToRad(panelTiltDeg);
  const Rb = Math.max(0, cosTheta) / cosThetaZ;
  const It = Math.max(
    0,
    Ib * Rb +
      Id * ((1 + Math.cos(beta)) / 2) +
      I * albedo * ((1 - Math.cos(beta)) / 2)
  );

  return { I0, Idir, Idif, Ib, Id, I, Rb, It };
}

const tiltOptCache = new Map();

/**
 * Optimizes fixed tilt angle beta in [0..90] deg over a day range [dayStart..dayEnd].
 */
export function optimizeTiltForDayRange(dayStart, dayEnd, latDeg, cloudiness, albedo) {
  const key = `${dayStart}|${dayEnd}|${latDeg.toFixed(2)}|${cloudiness.toFixed(2)}|${albedo.toFixed(2)}`;
  if (tiltOptCache.has(key)) {
    return tiltOptCache.get(key);
  }

  const span = dayEnd - dayStart + 1;
  const stepDays = span > 60 ? 5 : span > 20 ? 2 : 1;
  const sampleDays = [];
  for (let d = dayStart; d <= dayEnd; d += stepDays) {
    sampleDays.push(d);
  }
  if (sampleDays[sampleDays.length - 1] !== dayEnd) {
    sampleDays.push(dayEnd);
  }

  let bestBeta = 35;
  let bestEnergy = -1;

  // Precompute solar positions and horizontal irradiance for sampled days/hours
  const samples = [];
  for (const N of sampleDays) {
    const declDeg = solarDeclinationDeg(N);
    for (let h = 0; h < 24; h += 1) {
      const t = h + 0.5;
      const pos = solarPosition(latDeg, N, t);
      if (pos.cosThetaZ <= 0.05) continue;
      const I0 = I_SC * (1 + 0.033 * Math.cos(degToRad((360 * N) / 365)));
      const Idir = I0 * (HOTTEL_A0 + HOTTEL_A1 * Math.exp(-HOTTEL_K / pos.cosThetaZ));
      const Idif = Math.max(0, (0.271 * I0 - 0.2939 * Idir) * pos.cosThetaZ);
      const C = clamp(cloudiness, 0, 1);
      const Ib = Idir * pos.cosThetaZ * (1 - 0.85 * C);
      const Id = Idif * (1 - 0.4 * C) + Idir * pos.cosThetaZ * 0.25 * C;
      samples.push({
        declRad: degToRad(declDeg),
        omegaRad: degToRad(pos.omegaDeg),
        cosThetaZ: pos.cosThetaZ,
        Ib,
        Id,
        I: Ib + Id
      });
    }
  }

  const phiRad = degToRad(latDeg);
  for (let betaDeg = 0; betaDeg <= 90; betaDeg += 1) {
    const betaRad = degToRad(betaDeg);
    const phiMinusBeta = phiRad - betaRad;
    const sinPhiBeta = Math.sin(phiMinusBeta);
    const cosPhiBeta = Math.cos(phiMinusBeta);
    const tiltSkyFactor = (1 + Math.cos(betaRad)) / 2;
    const tiltGroundFactor = (1 - Math.cos(betaRad)) / 2;

    let sumIt = 0;
    for (let i = 0; i < samples.length; i += 1) {
      const s = samples[i];
      const cosTheta = Math.max(
        0,
        Math.sin(s.declRad) * sinPhiBeta +
          Math.cos(s.declRad) * Math.cos(s.omegaRad) * cosPhiBeta
      );
      const Rb = cosTheta / s.cosThetaZ;
      sumIt += s.Ib * Rb + s.Id * tiltSkyFactor + s.I * albedo * tiltGroundFactor;
    }

    if (sumIt > bestEnergy) {
      bestEnergy = sumIt;
      bestBeta = betaDeg;
    }
  }

  const scale = span / sampleDays.length;
  const result = {
    betaOpt: bestBeta,
    energyKwhPerM2: (bestEnergy * scale) / 1000
  };
  tiltOptCache.set(key, result);
  return result;
}

export function getSeasonRangeForDay(N, nSlices) {
  const sliceLen = 365 / nSlices;
  const idx = Math.min(nSlices - 1, Math.floor((N - 1) / sliceLen));
  const dayStart = Math.floor(idx * sliceLen) + 1;
  const dayEnd = idx === nSlices - 1 ? 365 : Math.floor((idx + 1) * sliceLen);
  return { idx, dayStart, dayEnd };
}

export function computeAnnualMotorKwh({ mode, seasonalN = 4, motorPowerW = 18 }) {
  if (mode === 'fixed' || (mode === 'seasonal' && seasonalN <= 1)) {
    return 0;
  }
  if (mode === 'seasonal') {
    const actuationKwh = (seasonalN * motorPowerW * (45 / 3600)) / 1000;
    const sleepKwh = (0.02 * 8760) / 1000;
    return actuationKwh + sleepKwh;
  }
  // Continuous 2-axis tracking: daytime motor/holding + overnight controller standby
  return (motorPowerW * 4380 + 0.5 * 4380) / 1000;
}

export function computeDailyMotorWh({ mode, seasonalN = 4, motorPowerW = 18, latDeg, N }) {
  if (mode === 'fixed' || (mode === 'seasonal' && seasonalN <= 1)) {
    return 0;
  }
  if (mode === 'seasonal') {
    return (computeAnnualMotorKwh({ mode, seasonalN, motorPowerW }) * 1000) / 365;
  }
  const { daylightHours } = sunriseSunsetHours(latDeg, N);
  return motorPowerW * daylightHours + 0.5 * (24 - daylightHours);
}

/**
 * Resolves target panel tilt (beta) and azimuth (gamma) for the active tracker mode.
 */
export function computeTargetAngles({
  mode,
  oneAxisType = 'azimuth',
  seasonalN = 4,
  protection = 'none',
  latDeg,
  N,
  solarPos,
  manualTiltDeg,
  manualAzimuthDeg,
  cloudiness,
  albedo
}) {
  if (protection === 'storm') {
    return {
      beta: 0,
      gamma: mode === 'seasonal' ? 0 : manualAzimuthDeg
    };
  }
  if (protection === 'snow') {
    return { beta: 80, gamma: 0 };
  }

  if (mode === 'fixed') {
    return {
      beta: clamp(manualTiltDeg, 0, MAX_TILT_DEG),
      gamma: clamp(manualAzimuthDeg, -180, 180)
    };
  }

  if (mode === 'seasonal') {
    const { dayStart, dayEnd } = getSeasonRangeForDay(N, seasonalN);
    const { betaOpt } = optimizeTiltForDayRange(dayStart, dayEnd, latDeg, cloudiness, albedo);
    return {
      beta: clamp(betaOpt, 0, MAX_TILT_DEG),
      gamma: 0
    };
  }

  if (mode === 'one_axis') {
    if (oneAxisType === 'tilt') {
      return {
        beta: solarPos.isDaylight ? clamp(solarPos.thetaZDeg, 0, MAX_TILT_DEG) : 0,
        gamma: 0
      };
    }
    return {
      beta: clamp(manualTiltDeg, 0, MAX_TILT_DEG),
      gamma: solarPos.isDaylight ? solarPos.gammaSDeg : 0
    };
  }

  return {
    beta: solarPos.isDaylight ? clamp(solarPos.thetaZDeg, 0, MAX_TILT_DEG) : 0,
    gamma: solarPos.isDaylight ? solarPos.gammaSDeg : 0
  };
}

/**
 * Full instantaneous electrical & thermal calculation.
 */
export function computeInstantaneous({
  latDeg,
  N,
  t,
  mode,
  panelTiltDeg,
  panelAzimuthDeg,
  cloudiness,
  ambientTemp,
  albedo,
  etaSTC,
  area,
  motorPowerW = 0
}) {
  const solarPos = solarPosition(latDeg, N, t);
  const cosTheta = incidenceCosine({
    mode,
    latDeg,
    declDeg: solarPos.declDeg,
    omegaDeg: solarPos.omegaDeg,
    cosThetaZ: solarPos.cosThetaZ,
    thetaZDeg: solarPos.thetaZDeg,
    gammaSDeg: solarPos.gammaSDeg,
    panelTiltDeg,
    panelAzimuthDeg
  });

  const irr = computeIrradiance({
    N,
    cosThetaZ: solarPos.cosThetaZ,
    cosTheta,
    panelTiltDeg,
    cloudiness,
    albedo
  });

  const cellTemp = ambientTemp + ((NOCT - 20) / 800) * irr.It;
  const eta = Math.max(0, etaSTC * (1 - ALPHA_T * (cellTemp - 25)));
  const grossPowerW = irr.It * area * eta;
  const netPowerW = grossPowerW - motorPowerW;

  return {
    solarPos,
    cosTheta,
    ...irr,
    cellTemp,
    eta,
    grossPowerW,
    motorPowerW,
    netPowerW
  };
}

/**
 * Integrates daily energy (kWh/m^2 and kWh) over 24 hours (dt = 1 h)
 * and compares against fixed south-facing baseline panel.
 */
export function computeDailyMetrics({
  latDeg,
  N,
  dayOfYear,
  mode,
  oneAxisType,
  seasonalN,
  protection,
  manualTiltDeg,
  manualAzimuthDeg,
  cloudiness,
  ambientTemp,
  albedo,
  etaSTC,
  area,
  motorPowerW = 18
}) {
  const dayN = Number.isFinite(N) ? N : dayOfYear;
  let seasonalBeta = manualTiltDeg;
  if (mode === 'seasonal') {
    const { dayStart, dayEnd } = getSeasonRangeForDay(dayN, seasonalN);
    seasonalBeta = clamp(
      optimizeTiltForDayRange(dayStart, dayEnd, latDeg, cloudiness, albedo).betaOpt,
      0,
      MAX_TILT_DEG
    );
  }

  const baselineTilt = mode === 'fixed'
    ? clamp(manualTiltDeg, 0, MAX_TILT_DEG)
    : clamp(optimizeTiltForDayRange(1, 365, latDeg, cloudiness, albedo).betaOpt, 0, MAX_TILT_DEG);

  let activeGrossKwh = 0;
  let activeKwhPerM2 = 0;
  let fixedKwh = 0;

  for (let h = 0; h < 24; h += 1) {
    const t = h + 0.5;
    const pos = solarPosition(latDeg, dayN, t);
    if (!Number.isFinite(pos.cosThetaZ) || pos.cosThetaZ <= 0.05) continue;

    let beta = baselineTilt;
    let gamma = 0;
    if (protection === 'storm') {
      beta = 0;
      gamma = mode === 'seasonal' ? 0 : manualAzimuthDeg;
    } else if (protection === 'snow') {
      beta = 80;
      gamma = 0;
    } else if (mode === 'fixed') {
      beta = clamp(manualTiltDeg, 0, MAX_TILT_DEG);
      gamma = clamp(manualAzimuthDeg, -180, 180);
    } else if (mode === 'seasonal') {
      beta = seasonalBeta;
      gamma = 0;
    } else if (mode === 'one_axis') {
      if (oneAxisType === 'tilt') {
        beta = clamp(pos.thetaZDeg, 0, MAX_TILT_DEG);
        gamma = 0;
      } else {
        beta = clamp(manualTiltDeg, 0, MAX_TILT_DEG);
        gamma = pos.gammaSDeg;
      }
    } else {
      beta = clamp(pos.thetaZDeg, 0, MAX_TILT_DEG);
      gamma = pos.gammaSDeg;
    }

    const activeInst = computeInstantaneous({
      latDeg,
      N: dayN,
      t,
      mode,
      panelTiltDeg: beta,
      panelAzimuthDeg: gamma,
      cloudiness,
      ambientTemp,
      albedo,
      etaSTC,
      area,
      motorPowerW: 0
    });
    activeGrossKwh += activeInst.grossPowerW / 1000;
    activeKwhPerM2 += activeInst.It / 1000;

    const fixedInst = computeInstantaneous({
      latDeg,
      N: dayN,
      t,
      mode: 'fixed',
      panelTiltDeg: baselineTilt,
      panelAzimuthDeg: 0,
      cloudiness,
      ambientTemp,
      albedo,
      etaSTC,
      area,
      motorPowerW: 0
    });
    fixedKwh += fixedInst.grossPowerW / 1000;
  }

  const dailyMotorWh = computeDailyMotorWh({ mode, seasonalN, motorPowerW, latDeg, N: dayN });
  const dailyMotorKwh = dailyMotorWh / 1000;
  const dailyNetKwh = Math.max(0, activeGrossKwh - dailyMotorKwh);
  const gainPct = fixedKwh > 1e-6 ? ((dailyNetKwh - fixedKwh) / fixedKwh) * 100 : 0;

  return {
    dailyKwhPerM2: activeKwhPerM2,
    dailyGrossKwh: activeGrossKwh,
    dailyMotorWh,
    dailyMotorKwh,
    dailyKwh: dailyNetKwh,
    fixedDailyKwh: fixedKwh,
    gainPct
  };
}

const annualCache = new Map();

/**
 * Computes net annual yield (generation minus motor draw) for seasonal intervals
 * n in {1,2,4,12,26,52} and continuous 2-axis tracking.
 */
export function computeAnnualComparison({
  latDeg,
  cloudiness,
  albedo,
  area,
  etaSTC,
  ambientTemp,
  motorPowerW = 18
}) {
  const key = `${latDeg.toFixed(2)}|${cloudiness.toFixed(2)}|${albedo.toFixed(2)}|${area.toFixed(1)}|${etaSTC.toFixed(3)}|${ambientTemp.toFixed(0)}|${motorPowerW.toFixed(0)}`;
  if (annualCache.has(key)) {
    return annualCache.get(key);
  }

  const slicesList = [1, 2, 4, 12, 26, 52];
  const results = [];

  for (const n of slicesList) {
    let grossKwh = 0;
    const sliceLen = 365 / n;

    for (let i = 0; i < n; i += 1) {
      const dayStart = Math.floor(i * sliceLen) + 1;
      const dayEnd = i === n - 1 ? 365 : Math.floor((i + 1) * sliceLen);
      const span = dayEnd - dayStart + 1;
      const { betaOpt } = optimizeTiltForDayRange(dayStart, dayEnd, latDeg, cloudiness, albedo);
      const betaClamped = clamp(betaOpt, 0, MAX_TILT_DEG);

      const stepDays = span > 45 ? 5 : span > 14 ? 2 : 1;
      let sampleKwh = 0;
      let countDays = 0;
      for (let d = dayStart; d <= dayEnd; d += stepDays) {
        countDays += 1;
        for (let h = 0; h < 24; h += 1) {
          const inst = computeInstantaneous({
            latDeg,
            N: d,
            t: h + 0.5,
            mode: 'seasonal',
            panelTiltDeg: betaClamped,
            panelAzimuthDeg: 0,
            cloudiness,
            ambientTemp,
            albedo,
            etaSTC,
            area,
            motorPowerW: 0
          });
          sampleKwh += inst.grossPowerW / 1000;
        }
      }
      grossKwh += (sampleKwh / Math.max(1, countDays)) * span;
    }

    const motorKwh = computeAnnualMotorKwh({ mode: 'seasonal', seasonalN: n, motorPowerW });
    const netKwh = Math.max(0, grossKwh - motorKwh);

    results.push({
      id: `n_${n}`,
      label: n === 1 ? '1×/рік' : `${n}×/рік`,
      n,
      grossKwh,
      motorKwh,
      kwh: netKwh,
      gainPct: 0
    });
  }

  let twoAxisSampleKwh = 0;
  let twoAxisDays = 0;
  for (let d = 1; d <= 365; d += 5) {
    twoAxisDays += 1;
    for (let h = 0; h < 24; h += 1) {
      const t = h + 0.5;
      const pos = solarPosition(latDeg, d, t);
      if (pos.cosThetaZ <= 0.05) continue;
      const inst = computeInstantaneous({
        latDeg,
        N: d,
        t,
        mode: 'two_axis',
        panelTiltDeg: clamp(pos.thetaZDeg, 0, MAX_TILT_DEG),
        panelAzimuthDeg: pos.gammaSDeg,
        cloudiness,
        ambientTemp,
        albedo,
        etaSTC,
        area,
        motorPowerW: 0
      });
      twoAxisSampleKwh += inst.grossPowerW / 1000;
    }
  }
  const twoAxisGrossKwh = (twoAxisSampleKwh / twoAxisDays) * 365;
  const twoAxisMotorKwh = computeAnnualMotorKwh({ mode: 'two_axis', motorPowerW });
  const twoAxisNetKwh = Math.max(0, twoAxisGrossKwh - twoAxisMotorKwh);

  results.push({
    id: 'two_axis',
    label: '2-віс. стеж.',
    n: Infinity,
    grossKwh: twoAxisGrossKwh,
    motorKwh: twoAxisMotorKwh,
    kwh: twoAxisNetKwh,
    gainPct: 0
  });

  const baseKwh = results[0].kwh;
  for (const item of results) {
    item.gainPct = baseKwh > 1e-6 ? ((item.kwh - baseKwh) / baseKwh) * 100 : 0;
  }

  annualCache.set(key, results);
  return results;
}
