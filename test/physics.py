import math

SOLAR_CONSTANT = 1361.0
R_MIN = 0.4
R_MAX = 6.0
S_MIN = 1.0
S_MAX = 100.0
ETA_MIN = 0.01
ETA_MAX = 1.0

DEFAULTS = {
    "r": 1.52,
    "s": 20.0,
    "eta": 0.22,
}

PLANETS = [
    {"id": "mercury", "name": "Меркурій", "r": 0.40, "color": "#a8a29e", "visual_radius": 0.045},
    {"id": "venus", "name": "Венера", "r": 0.72, "color": "#e9c46a", "visual_radius": 0.068},
    {"id": "earth", "name": "Земля", "r": 1.00, "color": "#38bdf8", "visual_radius": 0.072},
    {"id": "mars", "name": "Марс", "r": 1.52, "color": "#e06c4c", "visual_radius": 0.058},
    {"id": "jupiter", "name": "Юпітер", "r": 5.20, "color": "#d4a373", "visual_radius": 0.145},
]


def _parse_bounded_float(value, name: str, min_val: float, max_val: float) -> float:
    try:
        parsed = float(value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"Параметр {name} має бути числом.") from exc
    if not math.isfinite(parsed):
        raise ValueError(f"Параметр {name} має бути скінченним числом.")
    if parsed < min_val or parsed > max_val:
        raise ValueError(f"Параметр {name} має бути в межах від {min_val} до {max_val}.")
    return parsed


def validate_inputs(r, s, eta) -> tuple[float, float, float]:
    """Validate distance r (AU), panel area S (m^2), and efficiency eta."""
    r_val = _parse_bounded_float(r, "r", R_MIN, R_MAX)
    s_val = _parse_bounded_float(s, "S", S_MIN, S_MAX)
    eta_val = _parse_bounded_float(eta, "η", ETA_MIN, ETA_MAX)
    return r_val, s_val, eta_val


def calculate_irradiance(r: float) -> float:
    """Compute solar irradiance G = 1361 * (1 / r)^2 in W/m^2."""
    return SOLAR_CONSTANT * (1.0 / r) ** 2


def calculate_power(r: float, s: float, eta: float) -> float:
    """Compute panel output power P = 1361 * (1 / r)^2 * S * eta in W."""
    return calculate_irradiance(r) * s * eta


def generate_curve(s: float, eta: float, points: int = 160) -> list[dict]:
    """Generate P(r) curve points on [0.4, 6.0] AU using geometric spacing plus exact planet radii."""
    ratio = R_MAX / R_MIN
    r_values = {
        round(R_MIN * (ratio ** (i / (points - 1))), 4)
        for i in range(points)
    }
    for planet in PLANETS:
        r_values.add(round(planet["r"], 4))

    curve = []
    for rv in sorted(r_values):
        g = calculate_irradiance(rv)
        p = g * s * eta
        curve.append({
            "r": rv,
            "g": round(g, 2),
            "p": round(p, 2),
        })
    return curve


def find_matching_planet(r: float, tolerance: float = 0.025) -> dict | None:
    """Return the planet whose orbital radius is within tolerance of r."""
    closest = None
    closest_diff = tolerance
    for planet in PLANETS:
        diff = abs(planet["r"] - r)
        if diff <= closest_diff:
            closest = planet
            closest_diff = diff
    return dict(closest) if closest else None


def calculate_state(r: float, s: float, eta: float) -> dict:
    """Compute full calculation state for the given parameters."""
    inv_r = 1.0 / r
    inv_r_sq = inv_r ** 2
    g = calculate_irradiance(r)
    p = g * s * eta

    planet_points = []
    for planet in PLANETS:
        pg = calculate_irradiance(planet["r"])
        pp = pg * s * eta
        planet_points.append({
            **planet,
            "g": round(pg, 2),
            "p": round(pp, 2),
        })

    earth_g = calculate_irradiance(1.0)
    earth_p = earth_g * s * eta
    mars_g = calculate_irradiance(1.52)
    mars_p = mars_g * s * eta

    return {
        "inputs": {
            "r": round(r, 4),
            "s": round(s, 4),
            "eta": round(eta, 4),
        },
        "inv_r": round(inv_r, 6),
        "inv_r_sq": round(inv_r_sq, 6),
        "irradiance_g": round(g, 2),
        "power_p": round(p, 2),
        "relative_to_earth_pct": round(inv_r_sq * 100.0, 2),
        "matched_planet": find_matching_planet(r),
        "planet_points": planet_points,
        "comparison": {
            "earth_g": round(earth_g, 2),
            "earth_p": round(earth_p, 2),
            "mars_g": round(mars_g, 2),
            "mars_p": round(mars_p, 2),
            "ratio": round(1.52 ** 2, 4),
        },
        "curve": generate_curve(s, eta),
    }


def get_task_verification() -> dict:
    """Compute the exact task verification values for Earth and Mars at default S and eta."""
    s = DEFAULTS["s"]
    eta = DEFAULTS["eta"]
    earth_g = calculate_irradiance(1.0)
    earth_p = earth_g * s * eta
    mars_g = calculate_irradiance(1.52)
    mars_p = mars_g * s * eta

    return {
        "s": s,
        "eta": eta,
        "earth_g": round(earth_g, 2),
        "earth_p": round(earth_p, 2),
        "mars_g": round(mars_g, 2),
        "mars_p": round(mars_p, 2),
        "ratio": round(1.52 ** 2, 4),
    }
