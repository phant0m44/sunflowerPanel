import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  LogarithmicScale,
  PointElement,
  Tooltip
} from 'chart.js';
import { formatSolarTime } from '../physics/solarMath.js';

Chart.register(
  BarController,
  LineController,
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  Tooltip,
  Filler
);

const colorCanvas = document.createElement('canvas');
colorCanvas.width = 1;
colorCanvas.height = 1;
const colorCtx = colorCanvas.getContext('2d', { willReadFrequently: true });

export function themeColor(varName, alpha = 1) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  if (!raw || !colorCtx) return `rgba(120, 120, 120, ${alpha})`;
  colorCtx.clearRect(0, 0, 1, 1);
  colorCtx.fillStyle = raw;
  colorCtx.fillRect(0, 0, 1, 1);
  const [r, g, b] = colorCtx.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

let currentDeckScale = 1;
const registry = new Map();

function applyChartDefaults() {
  Chart.defaults.font.family = "'Roboto Flex', 'Roboto', system-ui, sans-serif";
  Chart.defaults.font.size = 16;
  Chart.defaults.color = themeColor('--md-sys-color-on-surface-variant');
}

function getDpr() {
  return (window.devicePixelRatio || 1) * currentDeckScale;
}

export function registerChart(id, factory) {
  registry.set(id, { factory, chart: null });
}

export function ensureChart(id) {
  const entry = registry.get(id);
  if (!entry) return null;
  if (!entry.chart) {
    applyChartDefaults();
    entry.chart = entry.factory();
  }
  return entry.chart;
}

export function recreateChart(id) {
  const entry = registry.get(id);
  if (!entry) return null;
  if (entry.chart) {
    entry.chart.destroy();
    entry.chart = null;
  }
  applyChartDefaults();
  entry.chart = entry.factory();
  return entry.chart;
}

export function rebuildAllCharts() {
  applyChartDefaults();
  for (const [, entry] of registry) {
    if (entry.chart) {
      entry.chart.destroy();
      entry.chart = entry.factory();
    }
  }
}

export function updateChartScale(scale) {
  currentDeckScale = scale;
  const dpr = getDpr();
  for (const [, entry] of registry) {
    if (entry.chart) {
      entry.chart.options.devicePixelRatio = dpr;
      entry.chart.resize();
    }
  }
}

const valueLabelsPlugin = {
  id: 'valueLabels',
  afterDatasetsDraw(chart, _args, opts) {
    if (!opts?.labels?.length) return;
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(opts.datasetIndex ?? 0);
    if (!meta?.data?.length) return;

    ctx.save();
    ctx.font = `700 ${opts.fontSize ?? 15}px 'JetBrains Mono', monospace`;
    ctx.fillStyle = themeColor('--md-sys-color-on-surface');
    const horizontal = opts.horizontal === true;
    ctx.textAlign = horizontal ? 'left' : 'center';
    ctx.textBaseline = horizontal ? 'middle' : 'bottom';

    meta.data.forEach((bar, idx) => {
      const text = opts.labels[idx];
      if (!text) return;
      if (horizontal) {
        ctx.fillText(text, bar.x + 8, bar.y);
      } else {
        ctx.fillText(text, bar.x, bar.y - 6);
      }
    });
    ctx.restore();
  }
};

const saturationBandPlugin = {
  id: 'saturationBand',
  beforeDatasetsDraw(chart, _args, opts) {
    if (!opts?.enabled) return;
    const { ctx, chartArea, scales } = chart;
    const meta = chart.getDatasetMeta(0);
    if (!meta?.data || meta.data.length < 6) return;

    const bar4 = meta.data[2];
    const bar52 = meta.data[5];
    const x1 = bar4.x - bar4.width * 0.65;
    const x2 = bar52.x + bar52.width * 0.65;

    ctx.save();
    ctx.fillStyle = themeColor('--md-sys-color-primary-container', 0.32);
    ctx.fillRect(x1, chartArea.top, x2 - x1, chartArea.bottom - chartArea.top);

    ctx.fillStyle = themeColor('--md-sys-color-primary');
    ctx.font = "700 15px 'Roboto Flex', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(opts.label || '', (x1 + x2) / 2, chartArea.top + 6);
    ctx.restore();
  }
};

export function createMotorChart(canvas, motorData) {
  const labels = ['Сезонний 4×', '2-вісний'];
  const values = [motorData.seasonal4, motorData.twoAxis];
  const valueText = [
    `${motorData.seasonal4.toFixed(2)} кВт·год`,
    `${motorData.twoAxis.toFixed(1)} кВт·год`
  ];

  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: [
            themeColor('--md-sys-color-secondary'),
            themeColor('--md-sys-color-error')
          ],
          borderRadius: 8,
          barThickness: 22
        }
      ]
    },
    plugins: [valueLabelsPlugin],
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      devicePixelRatio: getDpr(),
      animation: { duration: 240 },
      layout: { padding: { right: 118 } },
      plugins: {
        legend: { display: false },
        valueLabels: { horizontal: true, labels: valueText, fontSize: 14 },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.parsed.x.toFixed(2)} кВт·год/рік`
          }
        }
      },
      scales: {
        x: {
          type: 'logarithmic',
          min: 0.1,
          max: 120,
          grid: { color: themeColor('--md-sys-color-outline-variant', 0.5) },
          ticks: {
            font: { size: 13 },
            callback: (v) => ([0.1, 1, 10, 100].includes(v) ? `${v}` : '')
          }
        },
        y: {
          grid: { display: false },
          ticks: { font: { size: 14, weight: '600' } }
        }
      }
    }
  });
}

export function createDailyChart(canvas, profiles) {
  const summerPts = profiles.summer.points.map((p) => ({ x: p.t, y: Math.round(p.powerW) }));
  const winterPts = profiles.winter.points.map((p) => ({ x: p.t, y: Math.round(p.powerW) }));

  return new Chart(canvas, {
    type: 'line',
    data: {
      datasets: [
        {
          label: 'Літо',
          data: summerPts,
          borderColor: themeColor('--md-sys-color-primary'),
          backgroundColor: themeColor('--md-sys-color-primary', 0.15),
          borderWidth: 3,
          pointRadius: 0,
          fill: true,
          tension: 0.28
        },
        {
          label: 'Зима',
          data: winterPts,
          borderColor: themeColor('--md-sys-color-tertiary'),
          backgroundColor: themeColor('--md-sys-color-tertiary', 0.15),
          borderWidth: 3,
          pointRadius: 0,
          fill: true,
          tension: 0.28
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      devicePixelRatio: getDpr(),
      animation: { duration: 240 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items) => formatSolarTime(items[0].parsed.x),
            label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y} Вт`
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          min: 0,
          max: 24,
          grid: { color: themeColor('--md-sys-color-outline-variant', 0.45) },
          ticks: {
            stepSize: 3,
            font: { size: 14 },
            callback: (v) => formatSolarTime(v)
          },
          title: {
            display: true,
            text: 'Сонячний час',
            font: { size: 14, weight: '600' }
          }
        },
        y: {
          beginAtZero: true,
          grid: { color: themeColor('--md-sys-color-outline-variant', 0.45) },
          ticks: { font: { size: 14 } },
          title: {
            display: true,
            text: 'Вт',
            font: { size: 14, weight: '600' }
          }
        }
      }
    }
  });
}

export function createAnnualSlideChart(canvas, results, extra4to52) {
  const labels = results.map((r) => r.label);
  const kwhValues = results.map((r) => Math.round(r.kwh));
  const gainValues = results.map((r) => (r.n === Infinity ? null : Number(r.gainPct.toFixed(1))));
  const barLabels = results.map((r, i) => (i === 0 ? 'база' : `+${r.gainPct.toFixed(1)}%`));

  const colors = results.map((r) => {
    if (r.n === 4) return themeColor('--md-sys-color-primary');
    if (r.n === Infinity) return themeColor('--md-sys-color-tertiary');
    return themeColor('--md-sys-color-secondary');
  });

  const twoAxis = results[results.length - 1];
  const xLabels = labels.map((lbl, idx) =>
    idx === labels.length - 1 ? [lbl, `мотор −${Math.round(twoAxis.motorKwh)} кВт·год`] : lbl
  );

  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels: xLabels,
      datasets: [
        {
          type: 'bar',
          label: 'Чиста генерація',
          data: kwhValues,
          backgroundColor: colors,
          borderRadius: 10,
          yAxisID: 'y'
        },
        {
          type: 'line',
          label: 'Приріст (%)',
          data: gainValues,
          borderColor: themeColor('--md-sys-color-on-surface'),
          backgroundColor: themeColor('--md-sys-color-on-surface'),
          borderWidth: 2.5,
          pointRadius: 4,
          tension: 0.25,
          yAxisID: 'y1'
        }
      ]
    },
    plugins: [saturationBandPlugin, valueLabelsPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      devicePixelRatio: getDpr(),
      animation: { duration: 260 },
      layout: { padding: { top: 26 } },
      plugins: {
        legend: { display: false },
        saturationBand: {
          enabled: true,
          label: `полка насичення: +${extra4to52.toFixed(1)} п.п.`
        },
        valueLabels: {
          datasetIndex: 0,
          labels: barLabels,
          fontSize: 15
        },
        tooltip: {
          callbacks: {
            label(ctx) {
              const r = results[ctx.dataIndex];
              if (ctx.datasetIndex === 1) {
                return `Приріст: +${r.gainPct.toFixed(1)}%`;
              }
              return `Чисто: ${Math.round(r.kwh)} кВт·год/рік (мотор −${r.motorKwh.toFixed(1)})`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 15, weight: '600' } }
        },
        y: {
          beginAtZero: true,
          suggestedMax: Math.max(...kwhValues) * 1.14,
          grid: { color: themeColor('--md-sys-color-outline-variant', 0.45) },
          ticks: { font: { size: 15 } },
          title: {
            display: true,
            text: 'кВт·год/рік',
            font: { size: 15, weight: '600' }
          }
        },
        y1: {
          position: 'right',
          beginAtZero: true,
          suggestedMax: Math.max(8, ...gainValues.filter((v) => v !== null)) + 2,
          grid: { drawOnChartArea: false },
          ticks: {
            font: { size: 14 },
            callback: (v) => `+${v}%`
          }
        }
      }
    }
  });
}

export function createCloudChart(canvas, rows) {
  return new Chart(canvas, {
    type: 'line',
    data: {
      labels: rows.map((r) => `${Math.round(r.C * 100)}%`),
      datasets: [
        {
          label: 'β_opt',
          data: rows.map((r) => r.betaOpt),
          borderColor: themeColor('--md-sys-color-primary'),
          backgroundColor: themeColor('--md-sys-color-primary', 0.15),
          borderWidth: 3,
          pointRadius: 4,
          fill: true,
          tension: 0.25
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      devicePixelRatio: getDpr(),
      animation: { duration: 240 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `Оптимум: ${ctx.parsed.y}°`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 14 } }
        },
        y: {
          suggestedMin: 28,
          suggestedMax: 46,
          grid: { color: themeColor('--md-sys-color-outline-variant', 0.45) },
          ticks: {
            font: { size: 14 },
            callback: (v) => `${v}°`
          }
        }
      }
    }
  });
}
