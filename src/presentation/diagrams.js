import { SEASONS, solarPosition } from '../physics/solarMath.js';
import { KYIV_LAT } from './data.js';

/**
 * Renders an SVG diagram of solar altitude curves for Kyiv
 * on summer and winter solstices, with optional season highlight.
 */
export function renderSunArcsDiagram(container, highlightSeason = 'all') {
  if (!container) return;

  const summerWidth = highlightSeason === 'winter' ? 2.5 : highlightSeason === 'summer' ? 5.5 : 4;
  const winterWidth = highlightSeason === 'summer' ? 2.5 : highlightSeason === 'winter' ? 5.5 : 4;
  const summerOpacity = highlightSeason === 'winter' ? 0.35 : 1;
  const winterOpacity = highlightSeason === 'summer' ? 0.35 : 1;

  const W = 680;
  const H = 290;
  const padL = 54;
  const padR = 24;
  const padT = 42;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const tMin = 3;
  const tMax = 21;
  const maxAlt = 70;

  const xOf = (t) => padL + ((t - tMin) / (tMax - tMin)) * plotW;
  const yOf = (alt) => padT + plotH - (Math.max(0, alt) / maxAlt) * plotH;

  function buildPath(N) {
    const pts = [];
    let peakAlt = 0;
    for (let t = tMin; t <= tMax; t += 0.25) {
      const { alphaSDeg } = solarPosition(KYIV_LAT, N, t);
      if (alphaSDeg > peakAlt) peakAlt = alphaSDeg;
      if (alphaSDeg >= 0) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${xOf(t).toFixed(1)},${yOf(alphaSDeg).toFixed(1)}`);
      }
    }
    return { d: pts.join(' '), peakAlt };
  }

  const summer = buildPath(SEASONS.summer.dayOfYear);
  const winter = buildPath(SEASONS.winter.dayOfYear);
  const horizonY = yOf(0);

  const hourTicks = [4, 8, 12, 16, 20]
    .map(
      (h) => `
      <line x1="${xOf(h)}" y1="${horizonY}" x2="${xOf(h)}" y2="${horizonY + 6}" stroke="var(--md-sys-color-outline)" stroke-width="1.5" />
      <text x="${xOf(h)}" y="${horizonY + 24}" text-anchor="middle" class="diag-tick">${String(h).padStart(2, '0')}:00</text>`
    )
    .join('');

  const altTicks = [0, 30, 60]
    .map(
      (a) => `
      <line x1="${padL}" y1="${yOf(a)}" x2="${W - padR}" y2="${yOf(a)}" stroke="var(--md-sys-color-outline-variant)" stroke-width="1" stroke-dasharray="${a === 0 ? 'none' : '4 4'}" />
      <text x="${padL - 8}" y="${yOf(a) + 5}" text-anchor="end" class="diag-tick">${a}°</text>`
    )
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Висота Сонця в Україні влітку та взимку">
      <style>
        .diag-tick { font-family: var(--md-sys-typescale-mono); font-size: 14px; fill: var(--md-sys-color-on-surface-variant); }
        .diag-title { font-family: var(--md-sys-typescale-font); font-size: 16px; font-weight: 700; fill: var(--md-sys-color-on-surface); }
        .diag-badge { font-family: var(--md-sys-typescale-mono); font-size: 15px; font-weight: 700; }
      </style>
      <text x="${padL}" y="20" class="diag-title">Висота Сонця над горизонтом · Україна (φ = 45°–52° пн. ш.)</text>
      ${altTicks}
      <line x1="${padL}" y1="${horizonY}" x2="${W - padR}" y2="${horizonY}" stroke="var(--md-sys-color-outline)" stroke-width="2" />
      ${hourTicks}
      <path d="${summer.d}" fill="none" stroke="var(--md-sys-color-primary)" stroke-width="${summerWidth}" stroke-opacity="${summerOpacity}" stroke-linecap="round" />
      <path d="${winter.d}" fill="none" stroke="var(--md-sys-color-tertiary)" stroke-width="${winterWidth}" stroke-opacity="${winterOpacity}" stroke-linecap="round" />
      <circle cx="${xOf(12)}" cy="${yOf(summer.peakAlt)}" r="6" fill="var(--md-sys-color-primary)" fill-opacity="${summerOpacity}" />
      <circle cx="${xOf(12)}" cy="${yOf(winter.peakAlt)}" r="6" fill="var(--md-sys-color-tertiary)" fill-opacity="${winterOpacity}" />
      <text x="${xOf(12)}" y="${yOf(summer.peakAlt) - 12}" text-anchor="middle" class="diag-badge" fill="var(--md-sys-color-primary)" fill-opacity="${summerOpacity}">Літо (полудень): ${Math.round(summer.peakAlt)}°</text>
      <text x="${xOf(12)}" y="${yOf(winter.peakAlt) - 12}" text-anchor="middle" class="diag-badge" fill="var(--md-sys-color-tertiary)" fill-opacity="${winterOpacity}">Зима (полудень): ${Math.round(winter.peakAlt)}°</text>
    </svg>
  `;
}
