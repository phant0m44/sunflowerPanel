import {
  createAnnualSlideChart,
  createCloudChart,
  createDailyChart,
  createMotorChart,
  ensureChart,
  recreateChart,
  registerChart
} from './charts.js';
import {
  ALPHA_T,
  ARTICLE,
  HOTTEL_A0,
  HOTTEL_A1,
  HOTTEL_K,
  KYIV_LAT,
  MAX_TILT_DEG,
  NOCT,
  UKRAINE_CITIES,
  annualComparison,
  computeCityTiltTable,
  computeCloudEffect,
  computeDailyProfiles,
  computeModeComparison,
  computeMotorEnergy,
  computeTempSnow,
  computeValidation,
  deviation,
  fixedTiltLoss,
  saturationSummary
} from './data.js';
import { renderSunArcsDiagram } from './diagrams.js';

export function initSlides() {
  const cityTable = computeCityTiltTable(0.4, 0.2);

  /* Slide 2: Kyiv fixed 15 deg loss, season ranges & sun arcs SVG */
  const loss = fixedTiltLoss(KYIV_LAT, 0.4, 0.2, 15);
  const s2LossEl = document.getElementById('s2-kyiv-loss');
  if (s2LossEl) {
    s2LossEl.textContent = `Для Києва за нашою моделлю: 15° дає −${loss.lossPct.toFixed(1)}% від оптимуму ${loss.betaOpt}°`;
  }

  const winterTilts = cityTable.flatMap((c) => [c.quarters[0], c.quarters[3]]);
  const summerTilts = cityTable.flatMap((c) => [c.quarters[1], c.quarters[2]]);
  const winterRange = `${Math.min(...winterTilts)}–${Math.max(...winterTilts)}°`;
  const summerRange = `${Math.min(...summerTilts)}–${Math.max(...summerTilts)}°`;
  const wEl = document.getElementById('s2-winter-range');
  const sEl = document.getElementById('s2-summer-range');
  if (wEl) wEl.textContent = `Зима: ${winterRange}`;
  if (sEl) sEl.textContent = `Літо: ${summerRange}`;

  const s2Diag = document.getElementById('s2-sun-diagram');
  const s2Caption = document.getElementById('s2-season-caption');
  const s2Toggle = document.getElementById('s2-season-toggle');

  function updateSlide2Season(season) {
    renderSunArcsDiagram(s2Diag, season);
    if (!s2Caption) return;
    if (season === 'winter') {
      s2Caption.textContent = `Зимою Сонце низько: для України (φ = 45°–52°) оптимальний нахил панелі становить ${winterRange}.`;
    } else {
      s2Caption.textContent = `Влітку Сонце високо: для України (φ = 45°–52°) оптимальний нахил панелі становить ${summerRange}.`;
    }
  }

  updateSlide2Season('winter');
  if (s2Toggle) {
    s2Toggle.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-season]');
      if (!btn) return;
      s2Toggle.querySelectorAll('button[data-season]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      updateSlide2Season(btn.dataset.season);
    });
  }

  /* Slide 7: Motor & panel specs + lazy charts */
  const motorData = computeMotorEnergy(KYIV_LAT);
  const dailyProfiles = computeDailyProfiles(KYIV_LAT, 0.1);

  const s7MotorNote = document.getElementById('s7-motor-note');
  if (s7MotorNote) {
    s7MotorNote.textContent = `у ${Math.round(motorData.ratio)} разів менше: сезонний ${motorData.seasonal4.toFixed(2)} кВт·год/рік (${motorData.seasonalDailyWh.toFixed(1)} Вт·год/день) проти двовісного ${motorData.twoAxis.toFixed(1)} кВт·год/рік`;
  }

  const s7Noct = document.getElementById('s7-noct-chip');
  const s7Alpha = document.getElementById('s7-alpha-chip');
  const s7Beta = document.getElementById('s7-beta-chip');
  if (s7Noct) s7Noct.textContent = `NOCT = ${NOCT}°C`;
  if (s7Alpha) s7Alpha.textContent = `αₜ = −${(ALPHA_T * 100).toFixed(1)}%/°C`;
  if (s7Beta) s7Beta.textContent = `β ∈ [0°, ${MAX_TILT_DEG}°]`;

  const s7SummerLeg = document.getElementById('s7-summer-leg');
  const s7WinterLeg = document.getElementById('s7-winter-leg');
  if (s7SummerLeg) {
    s7SummerLeg.textContent = `Літо (N=${dailyProfiles.summer.dayOfYear}, +${dailyProfiles.summer.ambientTemp}°C, ρ=${dailyProfiles.summer.albedo.toFixed(2)}, β=${dailyProfiles.summer.beta}°): ${dailyProfiles.summer.dailyKwh.toFixed(1)} кВт·год/день · пік ${Math.round(dailyProfiles.summer.peakW)} Вт`;
  }
  if (s7WinterLeg) {
    s7WinterLeg.textContent = `Зима (N=${dailyProfiles.winter.dayOfYear}, ${dailyProfiles.winter.ambientTemp}°C, ρ=${dailyProfiles.winter.albedo.toFixed(2)}, β=${dailyProfiles.winter.beta}°): ${dailyProfiles.winter.dailyKwh.toFixed(1)} кВт·год/день · пік ${Math.round(dailyProfiles.winter.peakW)} Вт`;
  }

  const s8SummerKpi = document.getElementById('s8-panel-summer-kpi');
  const s8SummerSub = document.getElementById('s8-panel-summer-sub');
  const s8WinterKpi = document.getElementById('s8-panel-winter-kpi');
  const s8WinterSub = document.getElementById('s8-panel-winter-sub');
  if (s8SummerKpi) s8SummerKpi.textContent = `${dailyProfiles.summer.dailyKwh.toFixed(1)} кВт·год`;
  if (s8SummerSub) s8SummerSub.textContent = `за день · пік ${Math.round(dailyProfiles.summer.peakW)} Вт`;
  if (s8WinterKpi) s8WinterKpi.textContent = `${dailyProfiles.winter.dailyKwh.toFixed(1)} кВт·год`;
  if (s8WinterSub) s8WinterSub.textContent = `за день · пік ${Math.round(dailyProfiles.winter.peakW)} Вт`;

  registerChart('motor', () => createMotorChart(document.getElementById('chart-motor'), motorData));
  registerChart('daily', () => createDailyChart(document.getElementById('chart-daily'), dailyProfiles));

  /* Slide 8: Validation table vs Baracu et al. (2014) */
  const val = computeValidation();
  const devPeak = deviation(val.c40.peakJune15, ARTICLE.peakW);
  const devMean = deviation(val.c40.meanH, ARTICLE.meanH);
  const devE15 = deviation(val.c40.e15, ARTICLE.e15);
  const devGainPp = val.c40.gainPct - ARTICLE.gainPct;

  const s8Body = document.getElementById('s8-tbody');
  if (s8Body) {
    const rows = [
      {
        name: 'Пік 15 червня (30° на південь)',
        article: `> ${ARTICLE.peakW} Вт/м²`,
        c0: `${Math.round(val.c0.peakJune15)} Вт/м²`,
        c40: `${Math.round(val.c40.peakJune15)} Вт/м²`,
        dev: `${devPeak >= 0 ? '+' : ''}${devPeak.toFixed(1)}%`
      },
      {
        name: 'Середня гориз. радіація (зима / літо)',
        article: `${ARTICLE.meanH} (${ARTICLE.meanCold} / ${ARTICLE.meanWarm}) Вт/м²`,
        c0: `${Math.round(val.c0.meanH)} (${Math.round(val.c0.meanCold)} / ${Math.round(val.c0.meanWarm)}) Вт/м²`,
        c40: `${Math.round(val.c40.meanH)} (${Math.round(val.c40.meanCold)} / ${Math.round(val.c40.meanWarm)}) Вт/м²`,
        dev: `${devMean >= 0 ? '+' : ''}${devMean.toFixed(1)}%`
      },
      {
        name: 'Річна енергія при нахилі 15°',
        article: `${ARTICLE.e15} кВт·год/м²`,
        c0: `${Math.round(val.c0.e15)} кВт·год/м²`,
        c40: `${Math.round(val.c40.e15)} кВт·год/м²`,
        dev: `${devE15 >= 0 ? '+' : ''}${devE15.toFixed(1)}%`
      },
      {
        name: 'Відносний приріст 15° → 30°',
        article: `+${ARTICLE.gainPct}%`,
        c0: `+${val.c0.gainPct.toFixed(1)}%`,
        c40: `+${val.c40.gainPct.toFixed(1)}%`,
        dev: `${devGainPp >= 0 ? '+' : ''}${devGainPp.toFixed(1)} п.п.`
      }
    ];

    s8Body.innerHTML = rows
      .map(
        (r) => `
        <tr>
          <td>${r.name}</td>
          <td class="num">${r.article}</td>
          <td class="num">${r.c0}</td>
          <td class="num">${r.c40}</td>
          <td class="num col-hl">${r.dev}</td>
        </tr>`
      )
      .join('');
  }

  const absDevs = [Math.abs(devPeak), Math.abs(devMean), Math.abs(devE15)];
  const minDev = Math.min(...absDevs).toFixed(1);
  const maxDev = Math.max(...absDevs).toFixed(1);
  const maxRelDiff = Math.max(
    Math.abs(val.c0.gainPct - ARTICLE.gainPct),
    Math.abs(val.c40.gainPct - ARTICLE.gainPct)
  ).toFixed(1);

  const s8Bullets = document.getElementById('s8-bullets');
  if (s8Bullets) {
    s8Bullets.innerHTML = `
      <li><strong>Прозорість атмосфери:</strong> у статті не задано (a₀, a₁, k); модель Готтеля (a₀ = ${HOTTEL_A0}, a₁ = ${HOTTEL_A1}, k = ${HOTTEL_K}) описує ясне небо (~23 км), тому при C = 0% значення вищі.</li>
      <li><strong>Збіг при C = 40%:</strong> врахування середньої хмарності наближає модель до статті з похибкою від ${minDev}% до ${maxDev}%.</li>
      <li><strong>Відносний приріст (15° → 30°):</strong> розбіжність менша за 1 п.п. (${maxRelDiff} п.п.), що підтверджує модель Ліу–Джордана.</li>
    `;
  }

  /* Slides 10 & 11: Interactive city + cloudiness experiments */
  const expState = {
    cityId: 'kyiv',
    lat: KYIV_LAT,
    cloudiness: 0.4
  };
  let activeSlide = 1;
  const dirtyCharts = new Set();

  function getExpData() {
    const annual = annualComparison(expState.lat, expState.cloudiness);
    const summary = saturationSummary(annual);
    const cloudRows = computeCloudEffect(expState.lat);
    const tempSnow = computeTempSnow(expState.lat, expState.cloudiness);
    return { annual, summary, cloudRows, tempSnow };
  }

  function updateSlide9SideMetrics(cloudRows, tempSnow) {
    const cSum = document.getElementById('s9-cloud-summary');
    if (cSum) {
      cSum.textContent = `${cloudRows[0].betaOpt}° → ${cloudRows[cloudRows.length - 1].betaOpt}° (переважає розсіяна)`;
    }

    const sTc = document.getElementById('s9-summer-tc');
    const sEta = document.getElementById('s9-summer-eta');
    const wTc = document.getElementById('s9-winter-tc');
    const wEta = document.getElementById('s9-winter-eta');
    const alb = document.getElementById('s9-albedo-gain');

    if (sTc) sTc.textContent = `${tempSnow.summer.cellTemp.toFixed(1)}°C`;
    if (sEta) sEta.textContent = `ККД ${(tempSnow.summer.eta * 100).toFixed(1)}% (−${tempSnow.summer.etaLossPct.toFixed(1)}%)`;
    if (wTc) wTc.textContent = `${tempSnow.winter.cellTemp.toFixed(1)}°C`;
    if (wEta) wEta.textContent = `ККД ${(tempSnow.winter.eta * 100).toFixed(1)}% (+${tempSnow.winter.etaGainPct.toFixed(1)}%)`;
    if (alb) alb.textContent = `+${tempSnow.albedoGainPct.toFixed(1)}% за день`;
  }

  const cityHosts = ['s10-city-chips', 's11-exp-city-chips']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function syncExpControls() {
    for (const host of cityHosts) {
      host.querySelectorAll('button[data-city]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.city === expState.cityId));
      });
    }
    for (const grp of cloudGroups) {
      grp.querySelectorAll('button[data-cloud]').forEach((b) => {
        b.setAttribute('aria-pressed', String(Number(b.dataset.cloud) === expState.cloudiness));
      });
    }
  }

  const cityMarkup = UKRAINE_CITIES.map((c) => {
    const shortName = c.name.split(' / ')[0];
    return `<button type="button" class="m3-chip" data-city="${c.id}" aria-pressed="${c.id === expState.cityId}">${shortName} ${c.lat.toFixed(2)}°</button>`;
  }).join('');

  for (const host of cityHosts) {
    host.innerHTML = cityMarkup;
    host.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-city]');
      if (!btn) return;
      const city = UKRAINE_CITIES.find((c) => c.id === btn.dataset.city);
      if (!city) return;
      expState.cityId = city.id;
      expState.lat = city.lat;
      syncExpControls();
      refreshExpCharts();
    });
  }

  const cloudGroups = ['s10-cloud-group', 's11-exp-cloud-group']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  for (const grp of cloudGroups) {
    grp.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cloud]');
      if (!btn) return;
      expState.cloudiness = Number(btn.dataset.cloud);
      syncExpControls();
      refreshExpCharts();
    });
  }

  registerChart('annual', () => {
    const { annual, summary } = getExpData();
    return createAnnualSlideChart(
      document.getElementById('chart-annual'),
      annual,
      summary.extra4to52
    );
  });

  registerChart('cloud', () => {
    const { cloudRows, tempSnow } = getExpData();
    updateSlide9SideMetrics(cloudRows, tempSnow);
    return createCloudChart(document.getElementById('chart-cloud'), cloudRows);
  });

  function refreshExpCharts() {
    const { cloudRows, tempSnow } = getExpData();
    updateSlide9SideMetrics(cloudRows, tempSnow);
    if (activeSlide === 10) {
      recreateChart('annual');
      dirtyCharts.delete('annual');
      dirtyCharts.add('cloud');
    } else if (activeSlide === 11) {
      recreateChart('cloud');
      dirtyCharts.delete('cloud');
      dirtyCharts.add('annual');
    } else {
      dirtyCharts.add('annual');
      dirtyCharts.add('cloud');
    }
  }

  /* Slide 11 & 12: City optimal tilt table, mode comparison & conclusions */
  const kyivAnnual = annualComparison(KYIV_LAT, 0.4);
  const kyivSum = saturationSummary(kyivAnnual);
  const modeCmp = computeModeComparison(KYIV_LAT, 0.4);

  const s11Body = document.getElementById('s11-tbody');
  if (s11Body) {
    s11Body.innerHTML = cityTable
      .map(
        (c) => `
        <tr>
          <td><strong>${c.name}</strong></td>
          <td class="num">${c.lat.toFixed(2)}°</td>
          <td class="num">${c.year}°</td>
          <td class="num">${c.quarters[0]}°</td>
          <td class="num">${c.quarters[1]}°</td>
          <td class="num">${c.quarters[2]}°</td>
          <td class="num">${c.quarters[3]}°</td>
          <td class="num col-hl">${c.cloudTilts.c10}° → ${c.cloudTilts.c40}° → ${c.cloudTilts.c80}°</td>
        </tr>`
      )
      .join('');
  }

  const s11Fixed = document.getElementById('s11-fixed-kwh');
  const s11S4 = document.getElementById('s11-s4-kwh');
  const s11S4Sub = document.getElementById('s11-s4-sub');
  const s112a = document.getElementById('s11-2a-kwh');
  const s112aSub = document.getElementById('s11-2a-sub');
  if (s11Fixed && modeCmp.fixed) {
    s11Fixed.textContent = `${Math.round(modeCmp.fixed.kwh)} кВт·год/рік`;
  }
  if (s11S4 && modeCmp.seasonal4) {
    s11S4.textContent = `${Math.round(modeCmp.seasonal4.kwh)} кВт·год (+${modeCmp.seasonal4.gainPct.toFixed(1)}%)`;
  }
  if (s11S4Sub) {
    s11S4Sub.textContent = `Привід: ${motorData.seasonal4.toFixed(2)} кВт·год/рік · проста механіка.`;
  }
  if (s112a && modeCmp.twoAxis) {
    s112a.textContent = `${Math.round(modeCmp.twoAxis.kwh)} кВт·год (+${modeCmp.twoAxis.gainPct.toFixed(1)}%)`;
  }
  if (s112aSub) {
    s112aSub.textContent = `Привід: ${motorData.twoAxis.toFixed(1)} кВт·год/рік · максимум генерації.`;
  }

  const s12Gain = document.getElementById('s12-2a-gain');
  const s12Motor = document.getElementById('s12-s4-motor');
  if (s12Gain) s12Gain.textContent = `+${kyivSum.twoAxisGain.toFixed(1)}%`;
  if (s12Motor) s12Motor.textContent = `~${motorData.seasonal4.toFixed(2)} кВт·год/рік`;

  return {
    onEnterSlide(slideNum) {
      activeSlide = slideNum;
      if (slideNum === 7) {
        ensureChart('motor');
      } else if (slideNum === 8) {
        ensureChart('daily');
      } else if (slideNum === 10) {
        if (dirtyCharts.has('annual')) {
          recreateChart('annual');
          dirtyCharts.delete('annual');
        } else {
          ensureChart('annual');
        }
      } else if (slideNum === 11) {
        const { cloudRows, tempSnow } = getExpData();
        updateSlide9SideMetrics(cloudRows, tempSnow);
        if (dirtyCharts.has('cloud')) {
          recreateChart('cloud');
          dirtyCharts.delete('cloud');
        } else {
          ensureChart('cloud');
        }
      }
    }
  };
}
