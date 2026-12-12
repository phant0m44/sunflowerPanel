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
    modeStatusBadge: document.getElementById('mode-status-badge'),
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
    btnCompareTracking: document.getElementById('btn-compare-tracking'),
    btnCompareToolbar: document.getElementById('btn-compare-toolbar'),
    btnRaysToolbar: document.getElementById('btn-rays-toolbar'),
    toggleSolarRays: document.getElementById('toggle-solar-rays'),
    compareTrackingLabel: document.getElementById('compare-tracking-label'),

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
    sliderPanelCount: document.getElementById('slider-panel-count'),
    valPanelCount: document.getElementById('val-panel-count'),
    sliderArea: document.getElementById('slider-area'),
    valArea: document.getElementById('val-area'),

    boxFixed: document.getElementById('box-fixed'),
    boxSeasonal: document.getElementById('box-seasonal'),
    valSeasonalOpt: document.getElementById('val-seasonal-opt'),

    sliderManualTilt: document.getElementById('slider-manual-tilt'),
    valManualTilt: document.getElementById('val-manual-tilt'),
    sliderManualAz: document.getElementById('slider-manual-az'),
    valManualAz: document.getElementById('val-manual-az'),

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
    kpiFixedBase: document.getElementById('kpi-fixed-base'),

    cmpSeasTitle: document.getElementById('cmp-seas-title'),
    cmpSeasGen: document.getElementById('cmp-seas-gen'),
    cmpSeasMot: document.getElementById('cmp-seas-mot'),
    cmpSeasNet: document.getElementById('cmp-seas-net'),
    cmp2axGen: document.getElementById('cmp-2ax-gen'),
    cmp2axMot: document.getElementById('cmp-2ax-mot'),
    cmp2axNet: document.getElementById('cmp-2ax-net')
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

  document.querySelectorAll('.sim-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.simMode = btn.dataset.simmode;
      if (state.simMode === 'year' && (state.solarTime < 9 || state.solarTime > 15)) {
        state.solarTime = 12.0;
      }
      syncControls();
      handlers.onStateChange?.('time');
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

  // Solar rays toggle (sidebar switch + floating toolbar button)
  const setRays = (next) => {
    state.showSolarRays = Boolean(next);
    syncControls();
  };
  els.toggleSolarRays.addEventListener('change', () => setRays(els.toggleSolarRays.checked));
  els.btnRaysToolbar.addEventListener('click', () => setRays(!state.showSolarRays));

  // Panel count presets & slider
  document.querySelectorAll('.count-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.panelCount = Number(btn.dataset.count);
      handlers.onStateChange?.('field');
    });
  });

  els.sliderPanelCount.addEventListener('input', () => {
    state.panelCount = Number(els.sliderPanelCount.value);
    handlers.onStateChange?.('field');
  });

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

  // Main Modes (seasonal / fixed)
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      state.protection = 'none';
      handlers.onStateChange?.('mech');
    });
  });

  // Separate comparison toggle for continuous 2-axis sun tracking
  const toggleCompareMode = () => {
    state.mode = state.mode === 'two_axis' ? 'seasonal' : 'two_axis';
    state.protection = 'none';
    handlers.onStateChange?.('mech');
  };
  els.btnCompareTracking.addEventListener('click', toggleCompareMode);
  els.btnCompareToolbar.addEventListener('click', toggleCompareMode);

  document.querySelectorAll('.seasonal-n-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.seasonalN = Number(btn.dataset.n);
      if (state.mode !== 'seasonal') {
        state.mode = 'seasonal';
      }
      handlers.onStateChange?.('annual');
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
    state.protection = 'none';
    handlers.onStateChange?.('mech');
  });

  els.sliderManualAz.addEventListener('input', () => {
    state.manualAzimuthDeg = Number(els.sliderManualAz.value);
    state.protection = 'none';
    handlers.onStateChange?.('mech');
  });

  els.sliderMotorSpeed.addEventListener('input', () => {
    state.actuatorSpeed = Number(els.sliderMotorSpeed.value);
    handlers.onStateChange?.('speed');
  });

  els.sliderMotorPower.addEventListener('input', () => {
    state.motorPowerW = Number(els.sliderMotorPower.value);
    handlers.onStateChange?.('annual');
  });

  function syncControls() {
    els.btnPlayPause.setAttribute('aria-pressed', state.isPlaying ? 'true' : 'false');
    els.playPauseLabel.textContent = state.isPlaying ? 'Пауза' : 'Старт';
    setPressedGroup('.speed-btn', 'speed', state.simSpeed);
    setPressedGroup('.sim-mode-btn', 'simmode', state.simMode);
    setPressedGroup('.city-chip', 'city', state.cityId || '');
    setPressedGroup('.season-btn', 'season', state.seasonId || '');
    setPressedGroup('.mode-btn', 'mode', state.mode);
    setPressedGroup('.seasonal-n-btn', 'n', state.seasonalN);
    setPressedGroup('.count-chip', 'count', state.panelCount);

    els.toggleSolarRays.checked = state.showSolarRays;
    els.btnRaysToolbar.setAttribute('aria-pressed', state.showSolarRays ? 'true' : 'false');

    const isComparing = state.mode === 'two_axis';
    els.btnCompareTracking.setAttribute('aria-pressed', isComparing ? 'true' : 'false');
    els.btnCompareToolbar.setAttribute('aria-pressed', isComparing ? 'true' : 'false');
    els.compareTrackingLabel.textContent = isComparing
      ? '2-вісне стеження активне (порівняння)'
      : 'Увімкнути 2-вісне стеження (порівняння)';

    if (state.protection === 'storm') {
      els.modeStatusBadge.textContent = 'Шторм 0°';
    } else if (state.protection === 'snow') {
      els.modeStatusBadge.textContent = 'Скид снігу 80°';
    } else if (state.mode === 'two_axis') {
      els.modeStatusBadge.textContent = '2-вісний (порівняння)';
    } else if (state.mode === 'fixed') {
      els.modeStatusBadge.textContent = 'Фіксований';
    } else {
      els.modeStatusBadge.textContent = `Сезонний (${state.seasonalN}×, Пд)`;
    }

    const stormActive = state.protection === 'storm';
    const snowActive = state.protection === 'snow';
    els.btnStormToolbar.setAttribute('aria-pressed', stormActive ? 'true' : 'false');
    els.btnStormSheet.setAttribute('aria-pressed', stormActive ? 'true' : 'false');
    els.btnSnowToolbar.setAttribute('aria-pressed', snowActive ? 'true' : 'false');
    els.btnSnowSheet.setAttribute('aria-pressed', snowActive ? 'true' : 'false');

    els.boxFixed.hidden = state.mode !== 'fixed';
    els.boxSeasonal.hidden = state.mode !== 'seasonal';

    if (state.mode === 'seasonal') {
      const { dayStart, dayEnd } = getSeasonRangeForDay(state.dayOfYear, state.seasonalN);
      const { betaOpt } = optimizeTiltForDayRange(
        dayStart,
        dayEnd,
        state.latDeg,
        state.cloudiness,
        state.albedo
      );
      els.valSeasonalOpt.textContent = `β_opt = ${Math.min(85, betaOpt)}° · γ = 0° (Пд)`;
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

    els.sliderPanelCount.value = state.panelCount;
    const totalArea = state.area * state.panelCount;
    els.valPanelCount.textContent = `${state.panelCount} шт · ${totalArea.toFixed(1)} м²`;

    els.sliderArea.value = state.area;
    els.valArea.textContent = `${state.area.toFixed(1)} м²`;

    els.sliderManualTilt.value = state.manualTiltDeg;
    els.valManualTilt.textContent = `${state.manualTiltDeg}°`;

    els.sliderManualAz.value = state.manualAzimuthDeg;
    els.valManualAz.textContent = `${state.manualAzimuthDeg}°`;

    els.sliderMotorSpeed.value = state.actuatorSpeed;
    els.valMotorSpeed.textContent = `${state.actuatorSpeed}°/с`;

    els.sliderMotorPower.value = state.motorPowerW;
    els.valMotorPower.textContent = `${state.motorPowerW} Вт`;

    document.querySelectorAll('.m3-slider').forEach(updateSliderFill);
  }

  function updateComparisonSummary(annualData) {
    if (!annualData || annualData.length < 2) return;
    const seasItem = annualData.find((d) => d.n === state.seasonalN) || annualData[2];
    const twoAxItem = annualData.find((d) => d.id === 'two_axis') || annualData[annualData.length - 1];

    els.cmpSeasTitle.textContent = `Сезонний (${seasItem.label})`;
    els.cmpSeasGen.textContent = `Ген: ${Math.round(seasItem.grossKwh)} кВт·год`;
    els.cmpSeasMot.textContent = `Мотор: -${seasItem.motorKwh.toFixed(1)} кВт·год`;
    els.cmpSeasNet.textContent = `Чисто: ${Math.round(seasItem.kwh)} кВт·год/рік`;

    els.cmp2axGen.textContent = `Ген: ${Math.round(twoAxItem.grossKwh)} кВт·год`;
    els.cmp2axMot.textContent = `Мотор: -${twoAxItem.motorKwh.toFixed(1)} кВт·год`;
    els.cmp2axNet.textContent = `Чисто: ${Math.round(twoAxItem.kwh)} кВт·год/рік`;
  }

  function updateReadouts({
    solarPos,
    inst,
    daily,
    currentAzimuthDeg,
    currentTiltDeg,
    isMotorMoving,
    activeMotorW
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
    if (state.mode === 'two_axis') {
      els.mechMotorStatus.textContent = activeMotorW > 1
        ? `Стеження (-${Math.round(activeMotorW)} Вт)`
        : 'Ніч (-0.5 Вт)';
    } else if (isMotorMoving) {
      els.mechMotorStatus.textContent = `Регулювання (-${state.motorPowerW} Вт)`;
    } else {
      els.mechMotorStatus.textContent = 'Сон (~0 Вт)';
    }

    els.kpiPower.textContent = `${Math.round(Math.max(0, inst.netPowerW))} Вт`;
    const motDisp = activeMotorW < 0.1 ? '0' : activeMotorW.toFixed(1).replace('.0', '');
    els.kpiIrr.textContent = `Ген: ${Math.round(inst.grossPowerW)} - Мотор: ${motDisp} Вт`;

    els.kpiEta.textContent = `${(inst.eta * 100).toFixed(1)}%`;
    els.kpiTcell.textContent = `T_cell: ${inst.cellTemp.toFixed(1)}°C`;

    els.kpiDaily.textContent = `${daily.dailyKwh.toFixed(2)} кВт·год`;
    els.kpiDailyM2.textContent = `Привід: -${Math.round(daily.dailyMotorWh)} Вт·год/д`;

    const sign = daily.gainPct >= 0 ? '+' : '';
    els.kpiGain.textContent = `${sign}${daily.gainPct.toFixed(1)}%`;
    els.kpiFixedBase.textContent = `База: ${daily.fixedDailyKwh.toFixed(2)} кВт·год`;
  }

  syncControls();

  return {
    syncControls,
    updateComparisonSummary,
    updateReadouts
  };
}
