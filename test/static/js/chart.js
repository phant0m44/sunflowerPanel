const SVG_NS = "http://www.w3.org/2000/svg";

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function formatNum(val, decimals = 0) {
  return Number(val).toLocaleString("uk-UA", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export class PowerChart {
  constructor(container, options = {}) {
    this.container = container;
    this.onSelectDistance = options.onSelectDistance || (() => {});
    this.scaleMode = "linear";
    this.state = null;
    this.hoverR = null;

    this.svg = createSvgEl("svg", { class: "chart-svg" });
    this.container.appendChild(this.svg);

    this._resizeObserver = new ResizeObserver(() => this.render());
    this._resizeObserver.observe(this.container);
  }

  setScaleMode(mode) {
    this.scaleMode = mode === "log" ? "log" : "linear";
    this.render();
  }

  update(state) {
    this.state = state;
    this.render();
  }

  render() {
    if (!this.state || !this.state.curve || this.state.curve.length === 0) return;

    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 260);
    this.svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    this.svg.innerHTML = "";

    const pad = { top: 22, right: 24, bottom: 44, left: 66 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    if (plotW <= 20 || plotH <= 20) return;

    const rMin = 0.4;
    const rMax = 6.0;
    const curve = this.state.curve;
    const pValues = curve.map((pt) => pt.p);
    const pMax = Math.max(...pValues) * 1.05;
    const pMin = Math.max(1, Math.min(...pValues) * 0.75);

    const xOf = (r) => pad.left + ((r - rMin) / (rMax - rMin)) * plotW;
    const yOf = (p) => {
      if (this.scaleMode === "log") {
        const lMin = Math.log10(pMin);
        const lMax = Math.log10(pMax);
        const clamped = Math.max(pMin, p);
        const norm = (Math.log10(clamped) - lMin) / (lMax - lMin || 1);
        return pad.top + plotH - norm * plotH;
      }
      const norm = p / (pMax || 1);
      return pad.top + plotH - norm * plotH;
    };

    const defs = createSvgEl("defs");
    const grad = createSvgEl("linearGradient", {
      id: "curve-area-grad",
      x1: "0%",
      y1: "0%",
      x2: "0%",
      y2: "100%",
    });
    grad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": "#38bdf8", "stop-opacity": "0.35" }));
    grad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": "#38bdf8", "stop-opacity": "0.02" }));
    defs.appendChild(grad);
    this.svg.appendChild(defs);

    const gridGroup = createSvgEl("g");
    const xTicks = [0.4, 1, 1.52, 2, 3, 4, 5, 6];
    for (const xt of xTicks) {
      const x = xOf(xt);
      gridGroup.appendChild(createSvgEl("line", {
        x1: x,
        y1: pad.top,
        x2: x,
        y2: pad.top + plotH,
        stroke: "rgba(148,163,184,0.14)",
        "stroke-width": 1,
      }));
      const lbl = createSvgEl("text", {
        x,
        y: pad.top + plotH + 18,
        fill: "#94a3b8",
        "font-size": 11,
        "text-anchor": "middle",
        "font-family": "JetBrains Mono, monospace",
      });
      lbl.textContent = String(xt).replace(".", ",");
      gridGroup.appendChild(lbl);
    }

    const yTicks = this.scaleMode === "log"
      ? [10, 50, 100, 500, 1000, 5000, 10000, 50000].filter((v) => v >= pMin * 0.8 && v <= pMax * 1.1)
      : [0, 0.25, 0.5, 0.75, 1].map((f) => f * pMax);

    for (const yt of yTicks) {
      const y = yOf(yt);
      if (y < pad.top - 4 || y > pad.top + plotH + 4) continue;
      gridGroup.appendChild(createSvgEl("line", {
        x1: pad.left,
        y1: y,
        x2: pad.left + plotW,
        y2: y,
        stroke: "rgba(148,163,184,0.14)",
        "stroke-width": 1,
      }));
      const lbl = createSvgEl("text", {
        x: pad.left - 8,
        y: y + 4,
        fill: "#94a3b8",
        "font-size": 11,
        "text-anchor": "end",
        "font-family": "JetBrains Mono, monospace",
      });
      lbl.textContent = formatNum(yt, 0);
      gridGroup.appendChild(lbl);
    }
    this.svg.appendChild(gridGroup);

    const xAxisTitle = createSvgEl("text", {
      x: pad.left + plotW / 2,
      y: height - 6,
      fill: "#94a3b8",
      "font-size": 12,
      "text-anchor": "middle",
    });
    xAxisTitle.textContent = "Відстань до Сонця r, а. о.";
    this.svg.appendChild(xAxisTitle);

    const yAxisTitle = createSvgEl("text", {
      x: 16,
      y: pad.top + plotH / 2,
      fill: "#94a3b8",
      "font-size": 12,
      "text-anchor": "middle",
      transform: `rotate(-90 16 ${pad.top + plotH / 2})`,
    });
    yAxisTitle.textContent = "Потужність P, Вт";
    this.svg.appendChild(yAxisTitle);

    let lineD = "";
    curve.forEach((pt, idx) => {
      const cmd = idx === 0 ? "M" : "L";
      lineD += `${cmd}${xOf(pt.r).toFixed(2)},${yOf(pt.p).toFixed(2)} `;
    });
    const areaD = `${lineD}L${xOf(curve[curve.length - 1].r).toFixed(2)},${(pad.top + plotH).toFixed(2)} L${xOf(curve[0].r).toFixed(2)},${(pad.top + plotH).toFixed(2)} Z`;

    this.svg.appendChild(createSvgEl("path", {
      d: areaD,
      fill: "url(#curve-area-grad)",
    }));

    this.svg.appendChild(createSvgEl("path", {
      d: lineD,
      fill: "none",
      stroke: "#38bdf8",
      "stroke-width": 2.4,
      "stroke-linejoin": "round",
    }));

    for (const pl of this.state.planet_points) {
      const px = xOf(pl.r);
      const py = yOf(pl.p);
      this.svg.appendChild(createSvgEl("circle", {
        cx: px,
        cy: py,
        r: 4,
        fill: pl.color,
        stroke: "#0f172a",
        "stroke-width": 1.5,
      }));
    }

    const activeX = xOf(this.state.inputs.r);
    const activeY = yOf(this.state.power_p);

    this.svg.appendChild(createSvgEl("line", {
      x1: activeX,
      y1: activeY,
      x2: activeX,
      y2: pad.top + plotH,
      stroke: "#f59e0b",
      "stroke-width": 1.3,
      "stroke-dasharray": "4 4",
    }));

    this.svg.appendChild(createSvgEl("line", {
      x1: pad.left,
      y1: activeY,
      x2: activeX,
      y2: activeY,
      stroke: "#f59e0b",
      "stroke-width": 1.3,
      "stroke-dasharray": "4 4",
    }));

    this.svg.appendChild(createSvgEl("circle", {
      cx: activeX,
      cy: activeY,
      r: 7,
      fill: "rgba(245, 158, 11, 0.25)",
    }));

    this.svg.appendChild(createSvgEl("circle", {
      cx: activeX,
      cy: activeY,
      r: 4.5,
      fill: "#f59e0b",
      stroke: "#ffffff",
      "stroke-width": 1.5,
    }));

    const planetPrefix = this.state.matched_planet ? `${this.state.matched_planet.name}: ` : "";
    const calloutText = `${planetPrefix}r=${formatNum(this.state.inputs.r, 2)}, P=${formatNum(this.state.power_p, 1)} Вт`;
    const anchorRight = activeX > pad.left + plotW * 0.62;
    const textX = anchorRight ? activeX - 10 : activeX + 10;
    const textY = Math.max(pad.top + 14, activeY - 10);

    const callout = createSvgEl("text", {
      x: textX,
      y: textY,
      fill: "#fbbf24",
      "font-size": 12,
      "font-weight": 700,
      "text-anchor": anchorRight ? "end" : "start",
      "font-family": "JetBrains Mono, monospace",
    });
    callout.textContent = calloutText;
    this.svg.appendChild(callout);

    const hitRect = createSvgEl("rect", {
      x: pad.left,
      y: pad.top,
      width: plotW,
      height: plotH,
      fill: "transparent",
    });
    hitRect.addEventListener("click", (ev) => {
      const rect = this.svg.getBoundingClientRect();
      const sx = ev.clientX - rect.left;
      const ratio = Math.min(1, Math.max(0, (sx - pad.left) / plotW));
      const newR = rMin + ratio * (rMax - rMin);
      this.onSelectDistance(Number(newR.toFixed(2)));
    });
    this.svg.appendChild(hitRect);
  }

  dispose() {
    this._resizeObserver.disconnect();
  }
}
