import unittest
from app import app
import physics


class PhysicsTests(unittest.TestCase):
    def test_earth_values(self):
        g = physics.calculate_irradiance(1.0)
        p = physics.calculate_power(1.0, 20.0, 0.22)
        self.assertAlmostEqual(g, 1361.0, places=2)
        self.assertAlmostEqual(p, 5988.4, places=2)

    def test_mars_values(self):
        g = physics.calculate_irradiance(1.52)
        p = physics.calculate_power(1.52, 20.0, 0.22)
        self.assertAlmostEqual(g, 589.08, places=2)
        self.assertAlmostEqual(p, 2591.93, places=2)

    def test_mercury_and_jupiter_values(self):
        self.assertAlmostEqual(physics.calculate_irradiance(0.4), 8506.25, places=2)
        self.assertAlmostEqual(physics.calculate_irradiance(5.2), 50.33, places=2)

    def test_validation_rejects_out_of_bounds(self):
        with self.assertRaises(ValueError):
            physics.validate_inputs(0.3, 20, 0.22)
        with self.assertRaises(ValueError):
            physics.validate_inputs(6.1, 20, 0.22)
        with self.assertRaises(ValueError):
            physics.validate_inputs(1.52, 0, 0.22)
        with self.assertRaises(ValueError):
            physics.validate_inputs(1.52, 20, 1.5)
        with self.assertRaises(ValueError):
            physics.validate_inputs(float("nan"), 20, 0.22)


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_index_route(self):
        resp = self.client.get("/")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("Задача 7: Станція на Марсі", resp.get_data(as_text=True))

    def test_config_route(self):
        resp = self.client.get("/api/config")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(data["solar_constant"], 1361.0)
        self.assertEqual(len(data["planets"]), 5)
        self.assertAlmostEqual(data["verification"]["mars_p"], 2591.93, places=2)

    def test_calculate_post(self):
        resp = self.client.post("/api/calculate", json={"r": 1.0, "s": 20, "eta": 0.22})
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertAlmostEqual(data["irradiance_g"], 1361.0, places=2)
        self.assertAlmostEqual(data["power_p"], 5988.4, places=2)
        self.assertEqual(data["matched_planet"]["id"], "earth")
        self.assertGreaterEqual(len(data["curve"]), 160)

    def test_calculate_invalid_returns_400(self):
        resp = self.client.post("/api/calculate", json={"r": 10.0, "s": 20, "eta": 0.22})
        self.assertEqual(resp.status_code, 400)
        data = resp.get_json()
        self.assertIn("error", data)


if __name__ == "__main__":
    unittest.main()
