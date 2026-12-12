import { SolarStationSimulation } from "/static/js/simulation.js";
import { PowerChart } from "/static/js/chart.js";

function fmt(value, decimals = 2) {
  return Number(value).toLocaleString("uk-UA", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function fmtCompact(value, maxDecimals = 2) {
  return Number(value).toLocaleString("uk-UA", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

class AppController {
  constructor() {
    this.params = { r: 1.52, s: 20, eta: 0.22 };
    this.defaults = { r: 1.52, s: 20, eta: 0.22 };
    this.planets = [];
    this.paused = false;
    this.abortController = null;
    this.sim = null;
    this.chart = null;

    this.els = {
      toggleVerifBtn: document.getElementById("toggle-verification-btn"),
      verifPanel: document.getElementById("verification-panel"),
      verifS: document.getElementById("verif-s"),
      verifEta: document.getElementById("verif-eta"),
      verifEarthG: document.getElementById("verif-earth-g"),
      verifEarthP: document.getElementById("verif-earth-p"),
      verifMarsG: document.getElementById("verif-mars-g"),
      verifMarsP: document.getElementById("verif-mars-p"),
      verifRatio: document.getElementById("verif-ratio"),

      simCanvas: document.getElementById("sim-canvas"),
      simLabels: document.getElementById("sim-labels"),
      locationPill: document.getElementById("active-location-pill"),
      playPauseBtn: document.getElementById("play-pause-btn"),
      resetBtn: document.getElementById("reset-btn"),

      teleR: document.getElementById("tele-r"),
      teleG: document.getElementById("tele-g"),
      teleP: document.getElementById("tele-p"),
      teleRel: document.getElementById("tele-rel"),

      planetButtons: document.getElementById("planet-buttons"),
      rRange: document.getElementById("input-r-range"),
      rNum: document.getElementById("input-r-num"),
      sRange: document.getElementById("input-s-range"),
      sNum: document.getElementById("input-s-num"),
      etaRange: document.getElementById("input-eta-range"),
      etaNum: document.getElementById("input-eta-num"),
      errorBanner: document.getElementById("error-banner"),

      subR: document.getElementById("sub-r"),
      subInvSq: document.getElementById("sub-inv-sq"),
      subG: document.getElementById("sub-g"),
      subG2: document.getElementById("sub-g-2"),
      subS: document.getElementById("sub-s"),
      subEta: document.getElementById("sub-eta"),
      subP: document.getElementById("sub-p"),

      cmpEarthG: document.getElementById("cmp-earth-g"),
      cmpEarthP: document.getElementById("cmp-earth-p"),
      cmpMarsG: document.getElementById("cmp-mars-g"),
      cmpMarsP: document.getElementById("cmp-mars-p"),

      chartContainer: document.getElementById("chart-container"),
      scaleLinearBtn: document.getElementById("scale-linear-btn"),
      scaleLogBtn: document.getElementById("scale-log-btn"),
    };
  }

  async init() {
    const res = await fetch("/api/config");
    if (!res.ok) {
      this._showError("Не вдалося завантажити конфігурацію моделі.");
      return;
    }

    const config = await res.json();
    this.defaults = { ...config.defaults };
    this.params = { ...config.defaults };
    this.planets = config.planets || [];

    this._renderVerification(config.verification);
    this._renderPlanetButtons();

    this.sim = new SolarStationSimulation(this.els.simCanvas, this.els.simLabels, {
      planets: this.planets,
      initialR: this.params.r,
      initialS: this.params.s,
      initialG: config.initial_state.irradiance_g,
      initialP: config.initial_state.power_p,
      onChangeDistance: (newR) => {
        this.params.r = newR;
        this._syncInputs();
        this._requestCalculation();
      },
    });

    this.chart = new PowerChart(this.els.chartContainer, {
      onSelectDistance: (newR) => {
        this.params.r = newR;
        this._syncInputs();
        this._requestCalculation();
      },
    });

    this._bindUI();
    this._syncInputs();
    this._applyState(config.initial_state);
  }

  _renderVerification(v) {
    if (!v) return;
    this.els.verifS.textContent = fmtCompact(v.s, 2);
    this.els.verifEta.textContent = fmt(v.eta, 2);
    this.els.verifEarthG.textContent = fmt(v.earth_g, 2);
    this.els.verifEarthP.textContent = fmt(v.earth_p, 2);
    this.els.verifMarsG.textContent = fmt(v.mars_g, 2);
    this.els.verifMarsP.textContent = fmt(v.mars_p, 2);
    this.els.verifRatio.textContent = fmt(v.ratio, 4);
  }

  _renderPlanetButtons() {
    this.els.planetButtons.innerHTML = "";
    for (const planet of this.planets) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "planet-btn";
      btn.dataset.planetId = planet.id;
      btn.innerHTML = `
        <span class="planet-btn-name">
          <span class="planet-dot" style="background:${planet.color}"></span>
          ${planet.name}
        </span>
        <span class="planet-btn-r">${fmt(planet.r, 2)} а. о.</span>
      `;
      btn.addEventListener("click", () => {
        this.params.r = planet.r;
        this._syncInputs();
        this._requestCalculation();
      });
      this.els.planetButtons.appendChild(btn);
    }
  }

  _bindUI() {
    this.els.toggleVerifBtn.addEventListener("click", () => {
      const isHidden = this.els.verifPanel.hidden;
      this.els.verifPanel.hidden = !isHidden;
      this.els.toggleVerifBtn.setAttribute("aria-expanded", String(isHidden));
      this.els.toggleVerifBtn.textContent = isHidden ? "Сховати перевірку" : "Показати перевірку";
    });

    this.els.playPauseBtn.addEventListener("click", () => {
      this.paused = !this.paused;
      this.sim.setPaused(this.paused);
      this.els.playPauseBtn.textContent = this.paused ? "Пуск" : "Пауза";
    });

    this.els.resetBtn.addEventListener("click", () => {
      this.params = { ...this.defaults };
      this._syncInputs();
      this._requestCalculation();
    });

    const bindPair = (rangeEl, numEl, key, min, max) => {
      rangeEl.addEventListener("input", () => {
        this.params[key] = Number(rangeEl.value);
        numEl.value = rangeEl.value;
        this._requestCalculation();
      });

      numEl.addEventListener("input", () => {
        const val = Number(numEl.value);
        if (!Number.isFinite(val)) return;
        if (val >= min && val <= max) {
          this.params[key] = val;
          rangeEl.value = String(val);
          this._requestCalculation();
        } else {
          this._showError(`Значення має бути в межах від ${min} до ${max}.`);
        }
      });
    };

    bindPair(this.els.rRange, this.els.rNum, "r", 0.4, 6.0);
    bindPair(this.els.sRange, this.els.sNum, "s", 1.0, 100.0);
    bindPair(this.els.etaRange, this.els.etaNum, "eta", 0.01, 1.0);

    this.els.scaleLinearBtn.addEventListener("click", () => {
      this.els.scaleLinearBtn.classList.add("active");
      this.els.scaleLogBtn.classList.remove("active");
      this.chart.setScaleMode("linear");
    });

    this.els.scaleLogBtn.addEventListener("click", () => {
      this.els.scaleLogBtn.classList.add("active");
      this.els.scaleLinearBtn.classList.remove("active");
      this.chart.setScaleMode("log");
    });
  }

  _syncInputs() {
    this.els.rRange.value = String(this.params.r);
    this.els.rNum.value = String(this.params.r);
    this.els.sRange.value = String(this.params.s);
    this.els.sNum.value = String(this.params.s);
    this.els.etaRange.value = String(this.params.eta);
    this.els.etaNum.value = String(this.params.eta);
  }

  _showError(msg) {
    this.els.errorBanner.textContent = msg;
    this.els.errorBanner.hidden = false;
  }

  _clearError() {
    this.els.errorBanner.hidden = true;
    this.els.errorBanner.textContent = "";
  }

  async _requestCalculation() {
    if (this.abortController) {
      this.abortController.abort();
    }
    this.abortController = new AbortController();

    try {
      const res = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(this.params),
        signal: this.abortController.signal,
      });

      const data = await res.json();
      if (!res.ok) {
        this._showError(data.error || "Помилка розрахунку.");
        return;
      }

      this._clearError();
      this._applyState(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        this._showError("Не вдалося виконати запит до сервера.");
      }
    }
  }

  _applyState(state) {
    const r = state.inputs.r;
    const s = state.inputs.s;
    const eta = state.inputs.eta;

    this.els.teleR.textContent = `${fmt(r, 2)} а. о.`;
    this.els.teleG.textContent = `${fmt(state.irradiance_g, 2)} Вт/м²`;
    this.els.teleP.textContent = `${fmt(state.power_p, 2)} Вт`;
    this.els.teleRel.textContent = `${fmt(state.relative_to_earth_pct, 2)} %`;

    const matched = state.matched_planet;
    this.els.locationPill.textContent = matched
      ? `${matched.name} (${fmt(r, 2)} а. о.)`
      : `Довільна орбіта (${fmt(r, 2)} а. о.)`;

    for (const btn of this.els.planetButtons.querySelectorAll(".planet-btn")) {
      const isActive = matched && btn.dataset.planetId === matched.id;
      btn.classList.toggle("active", Boolean(isActive));
    }

    this.els.subR.textContent = fmt(r, 2);
    this.els.subInvSq.textContent = fmt(state.inv_r_sq, 6);
    this.els.subG.textContent = `${fmt(state.irradiance_g, 2)} Вт/м²`;
    this.els.subG2.textContent = fmt(state.irradiance_g, 2);
    this.els.subS.textContent = fmtCompact(s, 2);
    this.els.subEta.textContent = fmt(eta, 2);
    this.els.subP.textContent = `${fmt(state.power_p, 2)} Вт`;

    this.els.cmpEarthG.textContent = fmt(state.comparison.earth_g, 2);
    this.els.cmpEarthP.textContent = fmt(state.comparison.earth_p, 2);
    this.els.cmpMarsG.textContent = fmt(state.comparison.mars_g, 2);
    this.els.cmpMarsP.textContent = fmt(state.comparison.mars_p, 2);

    this.sim.updateState(state);
    this.chart.update(state);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const controller = new AppController();
  controller.init();
});
