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
  const wEl = document.getElementById('s2-winter-range');
  const sEl = document.getElementById('s2-summer-range');
  if (wEl) wEl.textContent = `Зима: ${Math.min(...winterTilts)}–${Math.max(...winterTilts)}°`;
  if (sEl) sEl.textContent = `Літо: ${Math.min(...summerTilts)}–${Math.max(...summerTilts)}°`;

  renderSunArcsDiagram(document.getElementById('s2-sun-diagram'));

  /* Slide 4: Hottel constants from solarMath.js */
  const s4Hottel = document.getElementById('s4-hottel-params');
  if (s4Hottel) {
    s4Hottel.textContent = `a₀ = ${HOTTEL_A0}, a₁ = ${HOTTEL_A1}, k = ${HOTTEL_K}`;
  }

  /* Slide 7: Motor & panel specs + lazy charts */
  const motorData = computeMotorEnergy(KYIV_LAT);
  const dailyProfiles = computeDailyProfiles(KYIV_LAT, 0.1);

  const s7MotorNote = document.getElementById('s7-motor-note');
  if (s7MotorNote) {
    s7MotorNote.textContent = `×${Math.round(motorData.ratio)} менше; ${motorData.seasonalDailyWh.toFixed(1)} Вт·год/день проти ${Math.round(motorData.twoAxisSummerWh)}/${Math.round(motorData.twoAxisWinterWh)} Вт·год/день (літо/зима)`;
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
          <td class="num col-hl">${r.c40}</td>
          <td class="num">${r.dev}</td>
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

  const s8Abs = document.getElementById('s8-explain-abs');
  if (s8Abs) {
    s8Abs.textContent = `У статті не вказано коефіцієнти прозорості атмосфери (a₀, a₁, k). У нашому коді закладено ясне небо Hottel (a₀ = ${HOTTEL_A0}, a₁ = ${HOTTEL_A1}, k = ${HOTTEL_K}, видимість ~23 км), тому при C = 0% абсолютні значення вищі; при C = 40% відхилення від статті становить від ${minDev}% до ${maxDev}%.`;
  }

  const s8Rel = document.getElementById('s8-explain-rel');
  if (s8Rel) {
    s8Rel.textContent = `Відносний приріст від зміни кута (15° → 30°) збігається зі статтею в межах ${maxRelDiff} п.п. (менше 1 п.п.), що підтверджує коректність геометрії падіння променів і моделі Liu & Jordan.`;
  }

  /* Slide 9: Interactive city + cloudiness experiments */
  const expState = {
    cityId: 'kyiv',
    lat: KYIV_LAT,
    cloudiness: 0.4
  };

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

  const cityHost = document.getElementById('s9-city-chips');
  if (cityHost) {
    cityHost.innerHTML = UKRAINE_CITIES.map((c) => {
      const shortName = c.name.split(' / ')[0];
      return `<button type="button" class="m3-chip" data-city="${c.id}" aria-pressed="${c.id === expState.cityId}">${shortName} ${c.lat.toFixed(2)}°</button>`;
    }).join('');

    cityHost.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-city]');
      if (!btn) return;
      const city = UKRAINE_CITIES.find((c) => c.id === btn.dataset.city);
      if (!city) return;
      expState.cityId = city.id;
      expState.lat = city.lat;
      cityHost.querySelectorAll('button[data-city]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      refreshSlide9Charts();
    });
  }

  const cloudGroup = document.getElementById('s9-cloud-group');
  if (cloudGroup) {
    cloudGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cloud]');
      if (!btn) return;
      expState.cloudiness = Number(btn.dataset.cloud);
      cloudGroup.querySelectorAll('button[data-cloud]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      refreshSlide9Charts();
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

  function refreshSlide9Charts() {
    const { cloudRows, tempSnow } = getExpData();
    updateSlide9SideMetrics(cloudRows, tempSnow);
    recreateChart('annual');
    recreateChart('cloud');
  }

  /* Slide 10: Conclusions & city optimal tilt table */
  const kyivAnnual = annualComparison(KYIV_LAT, 0.4);
  const kyivSum = saturationSummary(kyivAnnual);

  const s10Angles = document.getElementById('s10-angles-summary');
  if (s10Angles) {
    s10Angles.textContent = `Влітку ${Math.min(...summerTilts)}–${Math.max(...summerTilts)}° · Взимку ${Math.min(...winterTilts)}–${Math.max(...winterTilts)}°`;
  }

  const s10Body = document.getElementById('s10-tbody');
  if (s10Body) {
    s10Body.innerHTML = cityTable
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
        </tr>`
      )
      .join('');
  }

  const s10Home = document.getElementById('s10-rec-home');
  if (s10Home) {
    s10Home.textContent = `Сезонний нахил 4×/рік: проста механіка, мізерні витрати приводу (${motorData.seasonal4.toFixed(2)} кВт·год/рік) і захисні режими «Шторм 0°» та «Скидання снігу 80°».`;
  }

  const s10Two = document.getElementById('s10-rec-2axis');
  if (s10Two) {
    s10Two.textContent = `2-вісний трекер: +${kyivSum.twoAxisGain.toFixed(1)}% чистої генерації проти фіксованого кута, але значно вища вартість, складність обслуговування та витрати мотора (${motorData.twoAxis.toFixed(1)} кВт·год/рік).`;
  }

  return {
    onEnterSlide(slideNum) {
      if (slideNum === 7) {
        ensureChart('motor');
        ensureChart('daily');
      } else if (slideNum === 9) {
        ensureChart('annual');
        ensureChart('cloud');
      }
    }
  };
}
