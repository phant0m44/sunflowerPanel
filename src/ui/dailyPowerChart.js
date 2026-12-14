import {
  Chart,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
} from 'chart.js';
import {
  MAX_TILT_DEG,
  clamp,
  computeInstantaneous,
  computeTargetAngles,
  formatSolarTime,
  optimizeTiltForDayRange,
  solarPosition
} from '../physics/solarMath.js';

Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip, Filler);

const colorCanvas = document.createElement('canvas');
colorCanvas.width = 1;
colorCanvas.height = 1;
const colorCtx = colorCanvas.getContext('2d', { willReadFrequently: true });

function themeColor(varName, alpha = 1) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  if (!raw || !colorCtx) return `rgba(120, 120, 120, ${alpha})`;
  colorCtx.clearRect(0, 0, 1, 1);
  colorCtx.fillStyle = raw;
  colorCtx.fillRect(0, 0, 1, 1);
  const [r, g, b] = colorCtx.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function createDailyPowerChart(canvas) {
  let chart = null;
  let markerTime = 12;
  let markerPowerW = 0;

  const timeMarkerPlugin = {
    id: 'timeMarker',
    afterDatasetsDraw(c) {
      const { ctx, chartArea, scales } = c;
      if (!chartArea || !scales?.x || !scales?.y) return;

      const x = scales.x.getPixelForValue(clamp(markerTime, 0, 24));
      const y = scales.y.getPixelForValue(Math.max(0, markerPowerW));

      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = themeColor('--md-sys-color-primary', 0.65);
      ctx.lineWidth = 1.5;
      ctx.moveTo(x, chartArea.top);
      ctx.lineTo(x, chartArea.bottom);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(x, clamp(y, chartArea.top, chartArea.bottom), 5, 0, Math.PI * 2);
      ctx.fillStyle = themeColor('--md-sys-color-primary');
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = themeColor('--md-sys-color-surface-container-lowest');
      ctx.stroke();
      ctx.restore();
    }
  };

  function computeSeries(effState) {
    const dayN = effState.dayOfYear;
    const baseTilt =
      effState.mode === 'fixed'
        ? clamp(effState.manualTiltDeg, 0, MAX_TILT_DEG)
        : clamp(
            optimizeTiltForDayRange(
              1,
              365,
              effState.latDeg,
              effState.cloudiness,
              effState.albedo
            ).betaOpt,
            0,
            MAX_TILT_DEG
          );

    const activePts = [];
    const basePts = [];

    for (let i = 0; i <= 96; i += 1) {
      const t = i * 0.25;
      const pos = solarPosition(effState.latDeg, dayN, t);
      const targets = computeTargetAngles({
        mode: effState.mode,
        oneAxisType: effState.oneAxisType,
        seasonalN: effState.seasonalN,
        protection: effState.protection,
        latDeg: effState.latDeg,
        N: dayN,
        solarPos: pos,
        manualTiltDeg: effState.manualTiltDeg,
        manualAzimuthDeg: effState.manualAzimuthDeg,
        cloudiness: effState.cloudiness,
        albedo: effState.albedo
      });

      let motorW = 0.02 * effState.panelCount;
      if (effState.mode === 'two_axis' && effState.protection === 'none') {
        motorW = pos.isDaylight ? effState.motorPowerW : 0.5 * effState.panelCount;
      }

      const activeInst = computeInstantaneous({
        latDeg: effState.latDeg,
        N: dayN,
        t,
        mode: effState.mode,
        panelTiltDeg: targets.beta,
        panelAzimuthDeg: targets.gamma,
        cloudiness: effState.cloudiness,
        ambientTemp: effState.ambientTemp,
        albedo: effState.albedo,
        etaSTC: effState.etaSTC,
        area: effState.area,
        motorPowerW: motorW
      });

      const baseInst = computeInstantaneous({
        latDeg: effState.latDeg,
        N: dayN,
        t,
        mode: 'fixed',
        panelTiltDeg: baseTilt,
        panelAzimuthDeg: 0,
        cloudiness: effState.cloudiness,
        ambientTemp: effState.ambientTemp,
        albedo: effState.albedo,
        etaSTC: effState.etaSTC,
        area: effState.area,
        motorPowerW: 0
      });

      activePts.push({ x: t, y: Math.round(Math.max(0, activeInst.netPowerW)) });
      basePts.push({ x: t, y: Math.round(Math.max(0, baseInst.grossPowerW)) });
    }

    return { activePts, basePts };
  }

  function applyColors() {
    if (!chart) return;
    const text = themeColor('--md-sys-color-on-surface-variant');
    const grid = themeColor('--md-sys-color-outline-variant', 0.65);
    const primary = themeColor('--md-sys-color-primary');
    const primaryFill = themeColor('--md-sys-color-primary', 0.16);
    const outline = themeColor('--md-sys-color-outline');

    chart.data.datasets[0].borderColor = primary;
    chart.data.datasets[0].backgroundColor = primaryFill;
    chart.data.datasets[1].borderColor = outline;
    chart.options.scales.x.ticks.color = text;
    chart.options.scales.y.ticks.color = text;
    chart.options.scales.y.title.color = text;
    chart.options.scales.x.grid.color = grid;
    chart.options.scales.y.grid.color = grid;
  }

  function render(effState) {
    if (!canvas) return;
    const { activePts, basePts } = computeSeries(effState);

    if (!chart) {
      chart = new Chart(canvas, {
        type: 'line',
        data: {
          datasets: [
            {
              label: 'Активний режим',
              data: activePts,
              borderColor: themeColor('--md-sys-color-primary'),
              backgroundColor: themeColor('--md-sys-color-primary', 0.16),
              borderWidth: 2.5,
              pointRadius: 0,
              fill: true,
              tension: 0.28
            },
            {
              label: 'Фіксована база',
              data: basePts,
              borderColor: themeColor('--md-sys-color-outline'),
              borderDash: [5, 4],
              borderWidth: 1.8,
              pointRadius: 0,
              fill: false,
              tension: 0.28
            }
          ]
        },
        plugins: [timeMarkerPlugin],
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              mode: 'index',
              intersect: false,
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
              grid: { color: themeColor('--md-sys-color-outline-variant', 0.65) },
              ticks: {
                stepSize: 4,
                color: themeColor('--md-sys-color-on-surface-variant'),
                font: { size: 10 },
                callback: (v) => formatSolarTime(v)
              }
            },
            y: {
              beginAtZero: true,
              grid: { color: themeColor('--md-sys-color-outline-variant', 0.65) },
              ticks: {
                color: themeColor('--md-sys-color-on-surface-variant'),
                font: { size: 10 }
              },
              title: {
                display: true,
                text: 'Вт',
                color: themeColor('--md-sys-color-on-surface-variant'),
                font: { size: 10, weight: '600' }
              }
            }
          }
        }
      });
      return;
    }

    chart.data.datasets[0].data = activePts;
    chart.data.datasets[1].data = basePts;
    applyColors();
    chart.update('none');
  }

  function setCurrentTime(solarTime, currentPowerW) {
    markerTime = solarTime;
    markerPowerW = currentPowerW;
    if (chart) {
      chart.draw();
    }
  }

  function refreshTheme() {
    if (!chart) return;
    applyColors();
    chart.update('none');
  }

  return {
    render,
    setCurrentTime,
    refreshTheme,
    dispose() {
      if (chart) {
        chart.destroy();
        chart = null;
      }
    }
  };
}
