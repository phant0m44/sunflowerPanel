import os
from flask import Flask, jsonify, render_template, request
import physics

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/config", methods=["GET"])
def api_config():
    defaults = physics.DEFAULTS
    return jsonify({
        "solar_constant": physics.SOLAR_CONSTANT,
        "bounds": {
            "r": {"min": physics.R_MIN, "max": physics.R_MAX, "step": 0.01},
            "s": {"min": physics.S_MIN, "max": physics.S_MAX, "step": 1.0},
            "eta": {"min": physics.ETA_MIN, "max": physics.ETA_MAX, "step": 0.01},
        },
        "defaults": defaults,
        "planets": physics.PLANETS,
        "verification": physics.get_task_verification(),
        "initial_state": physics.calculate_state(
            defaults["r"], defaults["s"], defaults["eta"]
        ),
    })


@app.route("/api/calculate", methods=["GET", "POST"])
def api_calculate():
    if request.method == "POST":
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify({"error": "Очікується JSON-об'єкт з параметрами r, s, eta."}), 400
    else:
        payload = request.args

    defaults = physics.DEFAULTS
    r_raw = payload.get("r", defaults["r"])
    s_raw = payload.get("s", defaults["s"])
    eta_raw = payload.get("eta", defaults["eta"])

    try:
        r_val, s_val, eta_val = physics.validate_inputs(r_raw, s_raw, eta_raw)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(physics.calculate_state(r_val, s_val, eta_val))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=False)
