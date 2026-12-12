import {
  UKRAINE_CITIES,
  SEASONS,
  dayOfYearToDateLabel,
  formatSolarTime,
  sunriseSunsetHours,
  getSeasonRangeForDay,
  optimizeTiltForDayRange
} from '../physics/solarMath.js';

function updateSliderFill(input) {
  const min = Number(input.min);
  const max = Number(input.max);
  const val = Number(input.value);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  input.style.setProperty('--pct', `${pct.toFixed(2)}%`);
}

function setPressedGroup(selector, matchAttr, matchValue) {
  document.querySelectorAll(selector).forEach((btn) => {
    const active = btn.dataset[matchAttr] === String(matchValue);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function albedoLabel(rho) {
  if (rho >= 0.5) return `${rho.toFixed(2)} (сніг)`;
  if (rho <= 0.15) return `${rho.toFixed(2)} (ґрунт)`;
  return `${rho.toFixed(2)} (трава)`;
}

export function bindUIControls(state, handlers) {
  const els = {
    sunStateBadge: document.getElementById('sun-state-badge'),
    topDatetime: document.getElementById('top-datetime-readout'),
    btnThemeToggle: document.getElementById('btn-theme-toggle'),
    btnToggleSheet: document.getElementById('btn-toggle-sheet'),
    btnCloseSheet: document.getElementById('btn-close-sheet'),
    sideSheet: document.getElementById('control-side-sheet'),

    btnPlayPause: document.getElementById('btn-play-pause'),
    playPauseLabel: document.getElementById('play-pause-label'),
    btnFocusElectronics: document.getElementById('btn-focus-electronics'),
    focusBtnLabel: document.getElementById('focus-btn-label'),
    btnStormToolbar: document.getElementById('btn-storm-toolbar'),
    btnSnowToolbar: document.getElementById('btn-snow-toolbar'),
    btnStormSheet: document.getElementById('btn-storm-sheet'),
    btnSnowSheet: document.getElementById('btn-snow-sheet'),

    sliderLat: document.getElementById('slider-lat'),
    valLat: document.getElementById('val-lat'),
    sliderDay: document.getElementById('slider-day'),
    valDay: document.getElementById('val-day'),
    metaSunrise: document.getElementById('meta-sunrise'),
    metaSunset: document.getElementById('meta-sunset'),
    sliderTime: document.getElementById('slider-time'),
    valTime: document.getElementById('val-time'),
    metaSunElev: document.getElementById('meta-sun-elev'),
    metaSunAz: document.getElementById('meta-sun-az'),

    sliderCloud: document.getElementById('slider-cloud'),
    valCloud: document.getElementById('val-cloud'),
    sliderTemp: document.getElementById('slider-temp'),
    valTemp: document.getElementById('val-temp'),
    sliderAlbedo: document.getElementById('slider-albedo'),
    valAlbedo: document.getElementById('val-albedo'),
    sliderEta: document.getElementById('slider-eta'),
    valEta: document.getElementById('val-eta'),
    sliderArea: document.getElementById('slider-area'),
    valArea: document.getElementById('val-area'),

    boxFixed: document.getElementById('box-fixed'),
    boxSeasonal: document.getElementById('box-seasonal'),
    boxOneAxis: document.getElementById('box-one-axis'),
    boxOneAxisTilt: document.getElementById('box-one-axis-tilt'),
    valSeasonalOpt: document.getElementById('val-seasonal-opt'),

    sliderManualTilt: document.getElementById('slider-manual-tilt'),
    valManualTilt: document.getElementById('val-manual-tilt'),
    sliderManualAz: document.getElementById('slider-manual-az'),
    valManualAz: document.getElementById('val-manual-az'),
    sliderOneAxisTilt: document.getElementById('slider-one-axis-tilt'),
    valOneAxisTilt: document.getElementById('val-one-axis-tilt'),

    sliderMotorSpeed: document.getElementById('slider-motor-speed'),
    valMotorSpeed: document.getElementById('val-motor-speed'),
    sliderMotorPower: document.getElementById('slider-motor-power'),
    valMotorPower: document.getElementById('val-motor-power'),
    mechAnglesReadout: document.getElementById('mech-angles-readout'),
    mechMotorStatus: document.getElementById('mech-motor-status'),

    kpiPower: document.getElementById('kpi-power'),
    kpiIrr: document.getElementById('kpi-irr'),
    kpiEta: document.getElementById('kpi-eta'),
    kpiTcell: document.getElementById('kpi-tcell'),
    kpiDaily: document.getElementById('kpi-daily'),
    kpiDailyM2: document.getElementById('kpi-daily-m2'),
    kpiGain: document.getElementById('kpi-gain'),
    kpiFixedBase: document.getElementById('kpi-fixed-base')
  };

  function toggleSheet(open) {
    const isCollapsed = typeof open === 'boolean' ? !open : !els.sideSheet.classList.contains('is-collapsed');
    els.sideSheet.classList.toggle('is-collapsed', isCollapsed);
    els.btnToggleSheet.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
  }

  els.btnToggleSheet.addEventListener('click', () => toggleSheet());
  els.btnCloseSheet.addEventListener('click', () => toggleSheet(false));

  els.btnThemeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    handlers.onThemeChange?.(next);
  });

  els.btnPlayPause.addEventListener('click', () => {
    state.isPlaying = !state.isPlaying;
    syncControls();
  });

  document.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.simSpeed = Number(btn.dataset.speed);
      syncControls();
    });
  });

  els.btnFocusElectronics.addEventListener('click', () => {
    const mode = handlers.onToggleFocus?.();
    const isElec = mode === 'electronics';
    els.btnFocusElectronics.setAttribute('aria-pressed', isElec ? 'true' : 'false');
    els.focusBtnLabel.textContent = isElec ? 'Огляд трекера' : 'Огляд електроніки';
  });

  function toggleProtection(kind) {
    state.protection = state.protection === kind ? 'none' : kind;
    handlers.onStateChange?.('mech');
  }

  els.btnStormToolbar.addEventListener('click', () => toggleProtection('storm'));
  els.btnStormSheet.addEventListener('click', () => toggleProtection('storm'));
  els.btnSnowToolbar.addEventListener('click', () => toggleProtection('snow'));
  els.btnSnowSheet.addEventListener('click', () => toggleProtection('snow'));

  // Cities
  document.querySelectorAll('.city-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const city = UKRAINE_CITIES.find((c) => c.id === btn.dataset.city);
      if (!city) return;
      state.cityId = city.id;
      state.latDeg = city.lat;
      handlers.onStateChange?.('annual');
    });
  });

  // Seasons
  document.querySelectorAll('.season-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const season = SEASONS[btn.dataset.season];
      if (!season) return;
      state.seasonId = season.id;
      state.dayOfYear = season.dayOfYear;
      state.ambientTemp = season.ambientTemp;
      state.albedo = season.albedo;
      handlers.onStateChange?.('annual');
    });
  });

  // Modes
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      state.protection = 'none';
      handlers.onStateChange?.('mech');
    });
  });

  document.querySelectorAll('.seasonal-n-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.seasonalN = Number(btn.dataset.n);
      handlers.onStateChange?.('annual');
    });
  });

  document.querySelectorAll('.axis-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.oneAxisType = btn.dataset.axis;
      handlers.onStateChange?.('mech');
    });
  });

  // Sliders
  els.sliderLat.addEventListener('input', () => {
    state.latDeg = Number(els.sliderLat.value);
    const matched = UKRAINE_CITIES.find((c) => Math.abs(c.lat - state.latDeg) < 0.05);
    state.cityId = matched ? matched.id : null;
    handlers.onStateChange?.('annual');
  });

  els.sliderDay.addEventListener('input', () => {
    state.dayOfYear = Number(els.sliderDay.value);
    state.seasonId = null;
    handlers.onStateChange?.('env');
  });

  els.sliderTime.addEventListener('input', () => {
    state.solarTime = Number(els.sliderTime.value);
    handlers.onStateChange?.('time');
  });

  els.sliderCloud.addEventListener('input', () => {
    state.cloudiness = Number(els.sliderCloud.value) / 100;
    handlers.onStateChange?.('annual');
  });

  els.sliderTemp.addEventListener('input', () => {
    state.ambientTemp = Number(els.sliderTemp.value);
    state.seasonId = null;
    handlers.onStateChange?.('annual');
  });

  els.sliderAlbedo.addEventListener('input', () => {
    state.albedo = Number(els.sliderAlbedo.value);
    state.seasonId = null;
    handlers.onStateChange?.('annual');
  });

  els.sliderEta.addEventListener('input', () => {
    state.etaSTC = Number(els.sliderEta.value) / 100;
    handlers.onStateChange?.('annual');
  });

  els.sliderArea.addEventListener('input', () => {
    state.area = Number(els.sliderArea.value);
    handlers.onStateChange?.('annual');
  });

  els.sliderManualTilt.addEventListener('input', () => {
    state.manualTiltDeg = Number(els.sliderManualTilt.value);
    handlers.onStateChange?.('mech');
  });

  els.sliderOneAxisTilt.addEventListener('input', () => {
    state.manualTiltDeg = Number(els.sliderOneAxisTilt.value);
    handlers.onStateChange?.('mech');
  });

  els.sliderManualAz.addEventListener('input', () => {
    state.manualAzimuthDeg = Number(els.sliderManualAz.value);
    handlers.onStateChange?.('mech');
  });

  els.sliderMotorSpeed.addEventListener('input', () => {
    state.actuatorSpeed = Number(els.sliderMotorSpeed.value);
    syncControls();
  });

  els.sliderMotorPower.addEventListener('input', () => {
    state.motorPowerW = Number(els.sliderMotorPower.value);
    syncControls();
  });

  function syncControls() {
    els.btnPlayPause.setAttribute('aria-pressed', state.isPlaying ? 'true' : 'false');
    els.playPauseLabel.textContent = state.isPlaying ? 'Пауза' : 'Старт';
    setPressedGroup('.speed-btn', 'speed', state.simSpeed);
    setPressedGroup('.city-chip', 'city', state.cityId || '');
    setPressedGroup('.season-btn', 'season', state.seasonId || '');
    setPressedGroup('.mode-btn', 'mode', state.mode);
    setPressedGroup('.seasonal-n-btn', 'n', state.seasonalN);
    setPressedGroup('.axis-btn', 'axis', state.oneAxisType);

    const stormActive = state.protection === 'storm';
    const snowActive = state.protection === 'snow';
    els.btnStormToolbar.setAttribute('aria-pressed', stormActive ? 'true' : 'false');
    els.btnStormSheet.setAttribute('aria-pressed', stormActive ? 'true' : 'false');
    els.btnSnowToolbar.setAttribute('aria-pressed', snowActive ? 'true' : 'false');
    els.btnSnowSheet.setAttribute('aria-pressed', snowActive ? 'true' : 'false');

    els.boxFixed.hidden = state.mode !== 'fixed';
    els.boxSeasonal.hidden = state.mode !== 'seasonal';
    els.boxOneAxis.hidden = state.mode !== 'one_axis';
    els.boxOneAxisTilt.hidden = state.oneAxisType !== 'azimuth';

    if (state.mode === 'seasonal') {
      const { dayStart, dayEnd } = getSeasonRangeForDay(state.dayOfYear, state.seasonalN);
      const { betaOpt } = optimizeTiltForDayRange(
        dayStart,
        dayEnd,
        state.latDeg,
        state.cloudiness,
        state.albedo
      );
      els.valSeasonalOpt.textContent = `β_opt = ${Math.min(85, betaOpt)}°`;
    }

    els.sliderLat.value = state.latDeg;
    els.valLat.textContent = `${state.latDeg.toFixed(2)}°`;

    els.sliderDay.value = state.dayOfYear;
    const dateLbl = dayOfYearToDateLabel(state.dayOfYear);
    els.valDay.textContent = `${state.dayOfYear} · ${dateLbl}`;
    const sunTimes = sunriseSunsetHours(state.latDeg, state.dayOfYear);
    els.metaSunrise.textContent = `Схід: ${formatSolarTime(sunTimes.sunrise)}`;
    els.metaSunset.textContent = `Захід: ${formatSolarTime(sunTimes.sunset)}`;

    els.sliderTime.value = state.solarTime;
    const timeStr = formatSolarTime(state.solarTime);
    els.valTime.textContent = timeStr;
    els.topDatetime.textContent = `${dateLbl} · ${timeStr}`;

    els.sliderCloud.value = Math.round(state.cloudiness * 100);
    els.valCloud.textContent = `${Math.round(state.cloudiness * 100)}%`;

    els.sliderTemp.value = state.ambientTemp;
    els.valTemp.textContent = `${state.ambientTemp > 0 ? '+' : ''}${state.ambientTemp}°C`;

    els.sliderAlbedo.value = state.albedo;
    els.valAlbedo.textContent = albedoLabel(state.albedo);

    els.sliderEta.value = state.etaSTC * 100;
    els.valEta.textContent = `${(state.etaSTC * 100).toFixed(1)}%`;

    els.sliderArea.value = state.area;
    els.valArea.textContent = `${state.area.toFixed(1)} м²`;

    els.sliderManualTilt.value = state.manualTiltDeg;
    els.valManualTilt.textContent = `${state.manualTiltDeg}°`;
    els.sliderOneAxisTilt.value = state.manualTiltDeg;
    els.valOneAxisTilt.textContent = `${state.manualTiltDeg}°`;

    els.sliderManualAz.value = state.manualAzimuthDeg;
    els.valManualAz.textContent = `${state.manualAzimuthDeg}°`;

    els.sliderMotorSpeed.value = state.actuatorSpeed;
    els.valMotorSpeed.textContent = `${state.actuatorSpeed}°/с`;

    els.sliderMotorPower.value = state.motorPowerW;
    els.valMotorPower.textContent = `${state.motorPowerW} Вт`;

    document.querySelectorAll('.m3-slider').forEach(updateSliderFill);
  }

  function updateReadouts({
    solarPos,
    inst,
    daily,
    currentAzimuthDeg,
    currentTiltDeg,
    isMotorMoving
  }) {
    if (solarPos.cosThetaZ > 0.05) {
      els.sunStateBadge.dataset.state = 'day';
      els.sunStateBadge.textContent = 'День';
    } else if (solarPos.alphaSDeg > -6) {
      els.sunStateBadge.dataset.state = 'twilight';
      els.sunStateBadge.textContent = 'Сутінки';
    } else {
      els.sunStateBadge.dataset.state = 'night';
      els.sunStateBadge.textContent = 'Ніч';
    }

    els.metaSunElev.textContent = `Висота Сонця: ${solarPos.alphaSDeg.toFixed(1)}°`;
    els.metaSunAz.textContent = `Азимут: ${solarPos.gammaSDeg.toFixed(1)}°`;

    els.mechAnglesReadout.textContent = `Кути: γ = ${currentAzimuthDeg.toFixed(1)}° · β = ${currentTiltDeg.toFixed(1)}°`;
    els.mechMotorStatus.textContent = isMotorMoving ? `Привід (-${state.motorPowerW} Вт)` : 'Позиція точна';

    els.kpiPower.textContent = `${Math.round(inst.netPowerW)} Вт`;
    els.kpiIrr.textContent = `It: ${Math.round(inst.It)} Вт/м²`;

    els.kpiEta.textContent = `${(inst.eta * 100).toFixed(1)}%`;
    els.kpiTcell.textContent = `T_cell: ${inst.cellTemp.toFixed(1)}°C`;

    els.kpiDaily.textContent = `${daily.dailyKwh.toFixed(2)} кВт·год`;
    els.kpiDailyM2.textContent = `${daily.dailyKwhPerM2.toFixed(2)} кВт·год/м²`;

    const sign = daily.gainPct >= 0 ? '+' : '';
    els.kpiGain.textContent = `${sign}${daily.gainPct.toFixed(1)}%`;
    els.kpiFixedBase.textContent = `База: ${daily.fixedDailyKwh.toFixed(2)} кВт·год`;
  }

  syncControls();

  return {
    syncControls,
    updateReadouts
  };
}
