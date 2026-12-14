import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KYIV_LAT,
  annualComparison,
  computeCityTiltTable,
  computeCloudEffect,
  computeDailyProfiles,
  computeModeComparison,
  computeMotorEnergy,
  computeTempSnow,
  computeValidation,
  fixedTiltLoss,
  saturationSummary
} from '../src/presentation/data.js';

test('computeValidation matches expected Bucharest ranges', () => {
  const { c0, c40 } = computeValidation();
  assert.ok(c0.gainPct >= 5.5 && c0.gainPct <= 6.3, `c0.gainPct=${c0.gainPct}`);
  assert.ok(c40.gainPct >= 4.2 && c40.gainPct <= 5.0, `c40.gainPct=${c40.gainPct}`);
  assert.ok(c40.meanH >= 140 && c40.meanH <= 156, `c40.meanH=${c40.meanH}`);
  assert.ok(c40.e15 >= 1380 && c40.e15 <= 1500, `c40.e15=${c40.e15}`);
  assert.ok(c0.peakJune15 > c40.peakJune15 && c40.peakJune15 > 650);
});

test('computeMotorEnergy returns expected seasonal vs two-axis draw', () => {
  const m = computeMotorEnergy(KYIV_LAT);
  assert.ok(Math.abs(m.seasonal4 - 0.176) < 0.01, `seasonal4=${m.seasonal4}`);
  assert.ok(Math.abs(m.twoAxis - 81.03) < 0.1, `twoAxis=${m.twoAxis}`);
  assert.ok(m.ratio > 400);
});

test('computeCityTiltTable computes Kyiv yearly and seasonal tilts', () => {
  const rows = computeCityTiltTable(0.4, 0.2);
  const kyiv = rows.find((r) => r.id === 'kyiv');
  assert.ok(kyiv);
  assert.equal(kyiv.year, 39);
  assert.ok(kyiv.quarters[0] > kyiv.quarters[1]);
  assert.ok(kyiv.quarters[3] > kyiv.quarters[2]);
  assert.ok(kyiv.cloudTilts.c10 >= kyiv.cloudTilts.c40);
  assert.ok(kyiv.cloudTilts.c40 >= kyiv.cloudTilts.c80);

  const modes = computeModeComparison(KYIV_LAT, 0.4);
  assert.ok(modes.fixed.kwh < modes.seasonal4.kwh);
  assert.ok(modes.seasonal4.kwh < modes.twoAxis.kwh);
});

test('computeDailyProfiles returns summer and winter profiles', () => {
  const { summer, winter } = computeDailyProfiles(KYIV_LAT, 0.1);
  assert.ok(summer.peakCellTemp >= 50 && summer.peakCellTemp <= 60, `Tc=${summer.peakCellTemp}`);
  assert.ok(summer.dailyKwh > winter.dailyKwh && winter.dailyKwh > 0);
});

test('computeCloudEffect decreases optimal tilt monotonically with cloudiness', () => {
  const rows = computeCloudEffect(KYIV_LAT);
  assert.equal(rows.length, 9);
  for (let i = 1; i < rows.length; i += 1) {
    assert.ok(rows[i].betaOpt <= rows[i - 1].betaOpt);
  }
});

test('saturationSummary and fixedTiltLoss reflect saturation after 4x/year', () => {
  const res = annualComparison(KYIV_LAT, 0.4);
  const sum = saturationSummary(res);
  assert.ok(sum.gain4 > 3);
  assert.ok(sum.extra4to52 < 1.5);
  assert.ok(sum.twoAxisGain > 20);

  const loss = fixedTiltLoss(KYIV_LAT, 0.4, 0.2, 15);
  assert.equal(loss.betaOpt, 39);
  assert.ok(loss.lossPct > 5);
});
