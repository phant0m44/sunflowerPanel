import test from 'node:test';
import assert from 'node:assert/strict';
import {
  solarDeclinationDeg,
  solarPosition,
  incidenceCosine,
  computeIrradiance,
  computeInstantaneous,
  computeAnnualComparison
} from '../src/physics/solarMath.js';

test('Cooper solar declination on solstices and equinox', () => {
  const summer = solarDeclinationDeg(172);
  const winter = solarDeclinationDeg(355);
  const spring = solarDeclinationDeg(80);
  assert.ok(Math.abs(summer - 23.45) < 0.05, `Expected ~23.45, got ${summer}`);
  assert.ok(Math.abs(winter - -23.44) < 0.1, `Expected ~-23.44, got ${winter}`);
  assert.ok(Math.abs(spring) < 0.6, `Expected ~0, got ${spring}`);
});

test('Night guard zeros irradiance when cosThetaZ <= 0.05', () => {
  const pos = solarPosition(50.45, 355, 2.0);
  assert.ok(pos.cosThetaZ <= 0.05);
  const irr = computeIrradiance({
    N: 355,
    cosThetaZ: pos.cosThetaZ,
    cosTheta: 1,
    panelTiltDeg: 35,
    cloudiness: 0,
    albedo: 0.2
  });
  assert.equal(irr.It, 0);
  assert.equal(irr.Idir, 0);
  assert.equal(irr.Idif, 0);
});

test('Mode 1 (south fixed) and Mode 2 (Duffie & Beckman at gamma=0) match', () => {
  const latDeg = 50.45;
  const N = 172;
  const t = 10.5;
  const pos = solarPosition(latDeg, N, t);

  const c1 = incidenceCosine({
    mode: 'fixed',
    latDeg,
    declDeg: pos.declDeg,
    omegaDeg: pos.omegaDeg,
    cosThetaZ: pos.cosThetaZ,
    thetaZDeg: pos.thetaZDeg,
    gammaSDeg: pos.gammaSDeg,
    panelTiltDeg: 35,
    panelAzimuthDeg: 0
  });

  const c2 = incidenceCosine({
    mode: 'two_axis',
    latDeg,
    declDeg: pos.declDeg,
    omegaDeg: pos.omegaDeg,
    cosThetaZ: pos.cosThetaZ,
    thetaZDeg: pos.thetaZDeg,
    gammaSDeg: pos.gammaSDeg,
    panelTiltDeg: 35,
    panelAzimuthDeg: 0
  });

  assert.ok(Math.abs(c1 - c2) < 1e-6, `Mode 1 (${c1}) vs Mode 2 (${c2})`);
});

test('Cloudiness and temperature derating behave physically', () => {
  const clear = computeInstantaneous({
    latDeg: 50.45,
    N: 172,
    t: 12,
    mode: 'two_axis',
    panelTiltDeg: 27,
    panelAzimuthDeg: 0,
    cloudiness: 0,
    ambientTemp: 20,
    albedo: 0.2,
    etaSTC: 0.2,
    area: 10
  });
  const cloudy = computeInstantaneous({
    latDeg: 50.45,
    N: 172,
    t: 12,
    mode: 'two_axis',
    panelTiltDeg: 27,
    panelAzimuthDeg: 0,
    cloudiness: 1,
    ambientTemp: 20,
    albedo: 0.2,
    etaSTC: 0.2,
    area: 10
  });
  assert.ok(cloudy.Ib < clear.Ib * 0.2);
  assert.ok(cloudy.It < clear.It);
  assert.ok(clear.cellTemp > 25);
  assert.ok(clear.eta < 0.2);
});

test('Annual comparison yield increases monotonically with adjustment frequency and 2-axis wins', () => {
  const res = computeAnnualComparison({
    latDeg: 50.45,
    cloudiness: 0.2,
    albedo: 0.2,
    area: 10,
    etaSTC: 0.2,
    ambientTemp: 15
  });
  assert.equal(res.length, 7);
  for (let i = 1; i < res.length; i += 1) {
    assert.ok(
      res[i].kwh >= res[i - 1].kwh - 1e-6,
      `Expected ${res[i].label} (${res[i].kwh}) >= ${res[i - 1].label} (${res[i - 1].kwh})`
    );
  }
  assert.ok(res[6].kwh > res[0].kwh * 1.15);
});
