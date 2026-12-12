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
      tertiary: style.getPropertyValue('--md-sys-color-tertiary').trim() || '#0284c7'
    };
  }

  function render(annualData, activeMode, seasonalN) {
    const colors = getThemeColors();
    const labels = annualData.map((d) => d.label);
    const values = annualData.map((d) => Number(d.kwh.toFixed(0)));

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
              label: 'Річна виробітка (кВт·год)',
              data: values,
              backgroundColor: bgColors,
              borderRadius: 8,
              borderSkipped: false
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
                  const gainStr = item.gainPct > 0.05 ? ` (+${item.gainPct.toFixed(1)}%)` : '';
                  return `${Math.round(item.kwh)} кВт·год/рік${gainStr}`;
                }
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: {
                color: colors.text,
                font: { size: 10, weight: '600' }
              }
            },
            y: {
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
                text: 'кВт·год / рік',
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
    chart.data.datasets[0].data = values;
    chart.data.datasets[0].backgroundColor = bgColors;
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
