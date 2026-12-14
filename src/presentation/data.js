import {
  ALPHA_T,
  HOTTEL_A0,
  HOTTEL_A1,
  HOTTEL_K,
  MAX_TILT_DEG,
  NOCT,
  SEASONS,
  UKRAINE_CITIES,
  clamp,
  computeAnnualComparison,
  computeAnnualMotorKwh,
  computeDailyMotorWh,
  computeInstantaneous,
  getSeasonRangeForDay,
  optimizeTiltForDayRange
} from '../physics/solarMath.js';

export { ALPHA_T, HOTTEL_A0, HOTTEL_A1, HOTTEL_K, MAX_TILT_DEG, NOCT, UKRAINE_CITIES };

/* Mirrors simulator defaults in src/main.js */
export const PANEL = {
  area: 18.0,
  etaSTC: 0.21,
  motorPowerW: 18
};

export const KYIV_LAT = 50.45;
export const BUCHAREST_LAT = 44.44;

export const ARTICLE = {
  peakW: 700,
  meanH: 142,
  meanCold: 80,
  meanWarm: 204,
  e15: 1360,
  gainPct: 5
};

/**
 * Iterates every hour of a 365-day year (t = h + 0.5) for a fixed south-facing 1 m^2 surface.
 */
export function hourlyYear(lat, beta, C, albedo, fn) {
  for (let N = 1; N <= 365; N += 1) {
    for (let h = 0; h < 24; h += 1) {
      const t = h + 0.5;
      const inst = computeInstantaneous({
        latDeg: lat,
        N,
        t,
        mode: 'fixed',
        panelTiltDeg: beta,
        panelAzimuthDeg: 0,
        cloudiness: C,
        ambientTemp: 25,
        albedo,
        etaSTC: PANEL.etaSTC,
        area: 1
      });
      fn({ N, h, t, inst });
    }
  }
}

export function deviation(model, article) {
  return (model / article - 1) * 100;
}

function computeValidationScenario(C) {
  let peakJune15 = 0;
  for (let t = 4; t <= 20; t += 0.05) {
    const { It } = computeInstantaneous({
      latDeg: BUCHAREST_LAT,
      N: 166,
      t,
      mode: 'fixed',
      panelTiltDeg: 30,
      panelAzimuthDeg: 0,
      cloudiness: C,
      ambientTemp: 25,
      albedo: 0.2,
      etaSTC: PANEL.etaSTC,
      area: 1
    });
    if (It > peakJune15) peakJune15 = It;
  }

  let sumH = 0;
  let sumCold = 0;
  let coldHours = 0;
  let sumWarm = 0;
  let warmHours = 0;
  let sumIt15 = 0;
  let sumIt30 = 0;

  hourlyYear(BUCHAREST_LAT, 15, C, 0.2, ({ N, inst }) => {
    sumH += inst.I;
    sumIt15 += inst.It;
    if (N >= 91 && N <= 273) {
      sumWarm += inst.I;
      warmHours += 1;
    } else {
      sumCold += inst.I;
      coldHours += 1;
    }
  });

  hourlyYear(BUCHAREST_LAT, 30, C, 0.2, ({ inst }) => {
    sumIt30 += inst.It;
  });

  const e15 = sumIt15 / 1000;
  const e30 = sumIt30 / 1000;

  return {
    peakJune15,
    meanH: sumH / 8760,
    meanCold: sumCold / coldHours,
    meanWarm: sumWarm / warmHours,
    e15,
    e30,
    gainPct: (e30 / e15 - 1) * 100
  };
}

/**
 * Computes Bucharest validation metrics (Baracu et al., 2014) at C=0% and C=40%.
 */
export function computeValidation() {
  return {
    c0: computeValidationScenario(0),
    c40: computeValidationScenario(0.4)
  };
}

export function annualTiltEnergy(lat, beta, C, albedo) {
  let sumIt = 0;
  hourlyYear(lat, beta, C, albedo, ({ inst }) => {
    sumIt += inst.It;
  });
  return sumIt / 1000;
}

export function fixedTiltLoss(lat, C, albedo, beta = 15) {
  const { betaOpt } = optimizeTiltForDayRange(1, 365, lat, C, albedo);
  const eFixed = annualTiltEnergy(lat, beta, C, albedo);
  const eOpt = annualTiltEnergy(lat, betaOpt, C, albedo);
  return {
    betaOpt,
    eFixed,
    eOpt,
    lossPct: (1 - eFixed / eOpt) * 100
  };
}

export function computeMotorEnergy(lat = KYIV_LAT) {
  const seasonal4 = computeAnnualMotorKwh({
    mode: 'seasonal',
    seasonalN: 4,
    motorPowerW: PANEL.motorPowerW
  });
  const twoAxis = computeAnnualMotorKwh({
    mode: 'two_axis',
    motorPowerW: PANEL.motorPowerW
  });
  const seasonalDailyWh = computeDailyMotorWh({
    mode: 'seasonal',
    seasonalN: 4,
    motorPowerW: PANEL.motorPowerW,
    latDeg: lat,
    N: SEASONS.summer.dayOfYear
  });
  const twoAxisSummerWh = computeDailyMotorWh({
    mode: 'two_axis',
    motorPowerW: PANEL.motorPowerW,
    latDeg: lat,
    N: SEASONS.summer.dayOfYear
  });
  const twoAxisWinterWh = computeDailyMotorWh({
    mode: 'two_axis',
    motorPowerW: PANEL.motorPowerW,
    latDeg: lat,
    N: SEASONS.winter.dayOfYear
  });

  return {
    seasonal4,
    twoAxis,
    seasonalDailyWh,
    twoAxisSummerWh,
    twoAxisWinterWh,
    ratio: twoAxis / seasonal4
  };
}

function computeSeasonDailyProfile(season, lat, C) {
  const { dayStart, dayEnd } = getSeasonRangeForDay(season.dayOfYear, 4);
  const { betaOpt } = optimizeTiltForDayRange(dayStart, dayEnd, lat, C, season.albedo);
  const beta = clamp(betaOpt, 0, MAX_TILT_DEG);

  const points = [];
  let peakW = 0;
  let peakCellTemp = season.ambientTemp;

  for (let i = 0; i <= 96; i += 1) {
    const t = i * 0.25;
    const inst = computeInstantaneous({
      latDeg: lat,
      N: season.dayOfYear,
      t,
      mode: 'seasonal',
      panelTiltDeg: beta,
      panelAzimuthDeg: 0,
      cloudiness: C,
      ambientTemp: season.ambientTemp,
      albedo: season.albedo,
      etaSTC: PANEL.etaSTC,
      area: PANEL.area,
      motorPowerW: 0
    });
    points.push({ t, powerW: inst.netPowerW, cellTemp: inst.cellTemp });
    if (inst.netPowerW > peakW) {
      peakW = inst.netPowerW;
      peakCellTemp = inst.cellTemp;
    }
  }

  let wh = 0;
  for (let i = 1; i < points.length; i += 1) {
    wh += 0.5 * (points[i - 1].powerW + points[i].powerW) * 0.25;
  }

  return {
    id: season.id,
    label: season.label,
    dayOfYear: season.dayOfYear,
    ambientTemp: season.ambientTemp,
    albedo: season.albedo,
    beta,
    points,
    dailyKwh: wh / 1000,
    peakW,
    peakCellTemp
  };
}

export function computeDailyProfiles(lat = KYIV_LAT, C = 0.1) {
  return {
    summer: computeSeasonDailyProfile(SEASONS.summer, lat, C),
    winter: computeSeasonDailyProfile(SEASONS.winter, lat, C)
  };
}

export function computeCloudEffect(lat = KYIV_LAT) {
  const rows = [];
  for (let i = 0; i <= 8; i += 1) {
    const C = Number((i * 0.1).toFixed(1));
    const { betaOpt } = optimizeTiltForDayRange(1, 365, lat, C, 0.2);
    rows.push({ C, betaOpt });
  }
  return rows;
}

export function computeTempSnow(lat = KYIV_LAT, C = 0.4) {
  const summerRange = getSeasonRangeForDay(SEASONS.summer.dayOfYear, 4);
  const summerBeta = clamp(
    optimizeTiltForDayRange(summerRange.dayStart, summerRange.dayEnd, lat, C, SEASONS.summer.albedo).betaOpt,
    0,
    MAX_TILT_DEG
  );
  const summerNoon = computeInstantaneous({
    latDeg: lat,
    N: SEASONS.summer.dayOfYear,
    t: 12,
    mode: 'seasonal',
    panelTiltDeg: summerBeta,
    panelAzimuthDeg: 0,
    cloudiness: C,
    ambientTemp: SEASONS.summer.ambientTemp,
    albedo: SEASONS.summer.albedo,
    etaSTC: PANEL.etaSTC,
    area: PANEL.area,
    motorPowerW: 0
  });

  const winterRange = getSeasonRangeForDay(SEASONS.winter.dayOfYear, 4);
  const winterBeta = clamp(
    optimizeTiltForDayRange(winterRange.dayStart, winterRange.dayEnd, lat, C, SEASONS.winter.albedo).betaOpt,
    0,
    MAX_TILT_DEG
  );
  const winterNoon = computeInstantaneous({
    latDeg: lat,
    N: SEASONS.winter.dayOfYear,
    t: 12,
    mode: 'seasonal',
    panelTiltDeg: winterBeta,
    panelAzimuthDeg: 0,
    cloudiness: C,
    ambientTemp: SEASONS.winter.ambientTemp,
    albedo: SEASONS.winter.albedo,
    etaSTC: PANEL.etaSTC,
    area: PANEL.area,
    motorPowerW: 0
  });

  let winterSnowKwh = 0;
  let winterBareKwh = 0;
  for (let h = 0; h < 24; h += 1) {
    const t = h + 0.5;
    const snowInst = computeInstantaneous({
      latDeg: lat,
      N: SEASONS.winter.dayOfYear,
      t,
      mode: 'seasonal',
      panelTiltDeg: winterBeta,
      panelAzimuthDeg: 0,
      cloudiness: C,
      ambientTemp: SEASONS.winter.ambientTemp,
      albedo: 0.65,
      etaSTC: PANEL.etaSTC,
      area: PANEL.area,
      motorPowerW: 0
    });
    const bareInst = computeInstantaneous({
      latDeg: lat,
      N: SEASONS.winter.dayOfYear,
      t,
      mode: 'seasonal',
      panelTiltDeg: winterBeta,
      panelAzimuthDeg: 0,
      cloudiness: C,
      ambientTemp: SEASONS.winter.ambientTemp,
      albedo: 0.2,
      etaSTC: PANEL.etaSTC,
      area: PANEL.area,
      motorPowerW: 0
    });
    winterSnowKwh += snowInst.grossPowerW / 1000;
    winterBareKwh += bareInst.grossPowerW / 1000;
  }

  return {
    summer: {
      beta: summerBeta,
      cellTemp: summerNoon.cellTemp,
      eta: summerNoon.eta,
      etaLossPct: (1 - summerNoon.eta / PANEL.etaSTC) * 100
    },
    winter: {
      beta: winterBeta,
      cellTemp: winterNoon.cellTemp,
      eta: winterNoon.eta,
      etaGainPct: (winterNoon.eta / PANEL.etaSTC - 1) * 100
    },
    albedoGainPct: (winterSnowKwh / winterBareKwh - 1) * 100
  };
}

export function computeCityTiltTable(C = 0.4, albedo = 0.2) {
  const quartersBounds = [0, 1, 2, 3].map((idx) => {
    const dayMid = Math.floor(idx * (365 / 4)) + 10;
    return getSeasonRangeForDay(dayMid, 4);
  });

  return UKRAINE_CITIES.map((city) => {
    const year = optimizeTiltForDayRange(1, 365, city.lat, C, albedo).betaOpt;
    const quarters = quartersBounds.map(
      ({ dayStart, dayEnd }) => optimizeTiltForDayRange(dayStart, dayEnd, city.lat, C, albedo).betaOpt
    );
    const cloudTilts = {
      c10: optimizeTiltForDayRange(1, 365, city.lat, 0.1, albedo).betaOpt,
      c40: optimizeTiltForDayRange(1, 365, city.lat, 0.4, albedo).betaOpt,
      c80: optimizeTiltForDayRange(1, 365, city.lat, 0.8, albedo).betaOpt
    };
    return {
      id: city.id,
      name: city.name.split(' / ')[0],
      lat: city.lat,
      year,
      quarters,
      cloudTilts
    };
  });
}

export function computeModeComparison(lat = KYIV_LAT, C = 0.4) {
  const rows = annualComparison(lat, C);
  const byN = new Map(rows.map((r) => [r.n, r]));
  const fixed = byN.get(1);
  const seasonal4 = byN.get(4);
  const twoAxis = byN.get(Infinity);
  return { fixed, seasonal4, twoAxis };
}

export function annualComparison(lat = KYIV_LAT, C = 0.4) {
  return computeAnnualComparison({
    latDeg: lat,
    cloudiness: C,
    albedo: 0.2,
    area: PANEL.area,
    etaSTC: PANEL.etaSTC,
    ambientTemp: 10,
    motorPowerW: PANEL.motorPowerW
  });
}

export function saturationSummary(results) {
  const byN = new Map(results.map((r) => [r.n, r]));
  const gain2 = byN.get(2)?.gainPct ?? 0;
  const gain4 = byN.get(4)?.gainPct ?? 0;
  const gain12 = byN.get(12)?.gainPct ?? 0;
  const gain52 = byN.get(52)?.gainPct ?? 0;
  const twoAxisGain = byN.get(Infinity)?.gainPct ?? 0;

  return {
    gain2,
    gain4,
    gain12,
    gain52,
    twoAxisGain,
    share4: gain52 > 1e-6 ? gain4 / gain52 : 0,
    extra4to12: gain12 - gain4,
    extra4to52: gain52 - gain4
  };
}
