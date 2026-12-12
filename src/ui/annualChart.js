import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip
} from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

export function createAnnualChart(canvas) {
  let chart = null;

  function getThemeColors() {
    const style = getComputedStyle(document.documentElement);
    return {
      text: style.getPropertyValue('--md-sys-color-on-surface-variant').trim() || '#555',
      grid: style.getPropertyValue('--md-sys-color-outline-variant').trim() || '#ccc',
      primary: style.getPropertyValue('--md-sys-color-primary').trim() || '#d97706',
      secondary: style.getPropertyValue('--md-sys-color-secondary').trim() || '#65a30d',
      tertiary: style.getPropertyValue('--md-sys-color-tertiary').trim() || '#0284c7',
      error: style.getPropertyValue('--md-sys-color-error').trim() || '#dc2626'
    };
  }

  function render(annualData, activeMode, seasonalN) {
    const colors = getThemeColors();
    const labels = annualData.map((d) => d.label);
    const netValues = annualData.map((d) => Number(d.kwh.toFixed(1)));
    const motorValues = annualData.map((d) => Number(d.motorKwh.toFixed(1)));

    const bgColors = annualData.map((d) => {
      if (d.id === 'two_axis' && activeMode === 'two_axis') return colors.primary;
      if (activeMode === 'seasonal' && d.n === seasonalN) return colors.primary;
      if (d.id === 'two_axis') return colors.tertiary;
      return colors.secondary;
    });

    if (!chart) {
      chart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Чиста виробітка',
              data: netValues,
              backgroundColor: bgColors,
              borderRadius: 6,
              borderSkipped: false,
              stack: 'yield'
            },
            {
              label: 'Витрати приводу',
              data: motorValues,
              backgroundColor: colors.error,
              borderRadius: 4,
              borderSkipped: false,
              stack: 'yield'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 280 },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label(ctx) {
                  const item = annualData[ctx.dataIndex];
                  if (ctx.datasetIndex === 1) {
                    return `Витрати мотора: -${item.motorKwh.toFixed(1)} кВт·год/рік`;
                  }
                  const gainStr = item.gainPct > 0.05 ? ` (+${item.gainPct.toFixed(1)}%)` : '';
                  return `Чисто: ${Math.round(item.kwh)} кВт·год/рік${gainStr} (Ген: ${Math.round(item.grossKwh)})`;
                }
              }
            }
          },
          scales: {
            x: {
              stacked: true,
              grid: { display: false },
              ticks: {
                color: colors.text,
                font: { size: 10, weight: '600' }
              }
            },
            y: {
              stacked: true,
              beginAtZero: true,
              grid: { color: colors.grid },
              ticks: {
                color: colors.text,
                font: { size: 10 },
                callback(val) {
                  return `${val}`;
                }
              },
              title: {
                display: true,
                text: 'кВт·год / рік (чиста + мотор)',
                color: colors.text,
                font: { size: 10, weight: '600' }
              }
            }
          }
        }
      });
      return;
    }

    chart.data.labels = labels;
    chart.data.datasets[0].data = netValues;
    chart.data.datasets[0].backgroundColor = bgColors;
    chart.data.datasets[1].data = motorValues;
    chart.data.datasets[1].backgroundColor = colors.error;
    chart.options.scales.x.ticks.color = colors.text;
    chart.options.scales.y.ticks.color = colors.text;
    chart.options.scales.y.title.color = colors.text;
    chart.options.scales.y.grid.color = colors.grid;
    chart.update('none');
  }

  return {
    render,
    dispose() {
      if (chart) {
        chart.destroy();
        chart = null;
      }
    }
  };
}
