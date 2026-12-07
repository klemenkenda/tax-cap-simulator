import test from 'node:test';
import assert from 'node:assert/strict';
import { presets, parameters, validateAssumptions } from '../src/model/parameters.js';
import { forecast, sensitivity, toCSV } from '../src/model/calculations.js';
import { monteCarlo, seededRandom, triangular } from '../src/model/monteCarlo.js';
const base = presets[0].values;
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-8, `${a} ≠ ${b}`);

test('five full years start in 2026; no response leaves recurring losses', () => {
  const rows = forecast({ ...base, retained:0, attracted:0, cost:100, costGrowth:0, implementation:0, displacement:0, discount:0 });
  assert.deepEqual(rows.map(r => r.year), [2026,2027,2028,2029,2030]);
  assert.equal(rows[0].net,-100); assert.equal(rows.at(-1).cumulative,-500); assert.equal(rows.at(-1).npv,-500);
});
test('hand-calculated cohort, replacement and fiscal bridge', () => {
  const rows = forecast({ ...base, retained:1000, attracted:1000, deadweight:20, replacement:50, ramp:2, attrition:10, contribution:100, serviceCost:10, spillover:50, receiptGrowth:0, cost:100, costGrowth:0, implementation:2, displacement:3, discount:10 });
  near(rows[0].workers,600); near(rows[1].workers,1140); near(rows[2].workers,1026);
  near(rows[0].receipts,60); near(rows[0].indirect,30); near(rows[0].services,6); near(rows[0].net,-21);
  near(rows[1].net,54.6); near(rows[1].npv,-21+54.6/1.1);
});
test('deadweight and replacement respect counterfactual', () => {
  assert.equal(forecast({ ...base, deadweight:100 })[0].workers,0);
  const r = forecast({ ...base, retained:1000, attracted:0, replacement:100 }); assert.equal(r.at(-1).workers,0);
});
test('zero or negative fiscal yield has no finite worker break-even', () => {
  assert.equal(forecast({ ...base, contribution:0, serviceCost:20 })[0].breakEvenWorkers,null);
});
test('all presets reconcile and the favourable and biased illustrations diverge', () => {
  for (const p of presets) for (const r of forecast(p.values)) {
    near(r.net,r.receipts+r.indirect-r.services-r.cost-r.implementation-r.displacement);
    for (const v of Object.values(r)) assert.ok(v === null || Number.isFinite(v));
  }
  assert.ok(forecast(presets[1].values).at(-1).net > 0);
  assert.ok(forecast(presets[3].values).at(-1).net < 0);
});
test('sensitivity bounds stay in domains; static cost increases cannot improve NPV', () => {
  const s = sensitivity(base,100);
  assert.equal(s.length,parameters.length);
  for (const r of s) { assert.ok(r.low >= r.min); assert.ok(r.high <= r.max); }
  const cost=s.find(r=>r.key==='cost'); assert.ok(cost.lowerResult > cost.upperResult);
});
test('Monte Carlo reproduces seeds and all zero-spread draws equal the model', () => {
  const a=monteCarlo(base,{runs:100,seed:42,spread:50});
  assert.deepEqual(a,monteCarlo(base,{runs:100,seed:42,spread:50}));
  assert.notEqual(a.median,monteCarlo(base,{runs:100,seed:43,spread:50}).median);
  const z=monteCarlo(base,{runs:100,seed:42,spread:0}); near(z.p05,forecast(base).at(-1).npv); near(z.p95,z.p05);
  assert.equal(a.bins.reduce((n,b)=>n+b.count,0),100); assert.ok(a.p05<=a.median && a.median<=a.p95);
  assert.ok(a.probability>=0 && a.probability<=1);
});
test('triangular sampling stays bounded including boundary modes', () => {
  const rng=seededRandom(2026);
  for (const mode of [0,.5,1]) for(let i=0;i<1000;i++) {const n=triangular(rng,0,mode,1);assert.ok(n>=0 && n<=1);}
  assert.equal(triangular(rng,2,2,2),2);
});
test('invalid inputs and simulation settings are rejected', () => {
  for (const val of [NaN,Infinity,-1,'200',undefined]) assert.throws(()=>validateAssumptions({...base,cost:val}));
  assert.throws(()=>forecast({...base,ramp:1.5}));
  assert.throws(()=>monteCarlo(base,{runs:99})); assert.throws(()=>monteCarlo(base,{spread:101}));
  assert.ok(toCSV(forecast(base)).startsWith('year,retained,attracted'));
});

import { netOfTaxChange, predictedDomesticGain, optimism, fillGaps, fitTrend, emigrationTest, skillsTest, revenueTest, bulgariaScorecard, raw, panelCountries } from '../src/data/bulgaria.js';
test('Bulgaria: the 2008 shock matches the article’s ~18% net-rate change', () => {
  near(netOfTaxChange, 0.9 / 0.76 - 1); assert.ok(netOfTaxChange > 0.18 && netOfTaxChange < 0.19);
  near(predictedDomesticGain, 0.25 * netOfTaxChange);
  near(optimism.gainToCost, (630 * 217750 + 1000 * 148870) / 147e6);
});
test('Bulgaria: helpers interpolate single gaps and fit exact lines', () => {
  assert.deepEqual(fillGaps([1, null, 3, null]), [1, 2, 3, null]);
  const f = fitTrend([1, 2, 3], [2, 4, 6]); near(f(10), 20);
  const g = fitTrend([0, 1, 2], [1, Math.E, Math.E ** 2], true); near(g(3), Math.E ** 3);
});
test('Bulgaria: series are complete and aligned', () => {
  for (const c of panelCountries) { assert.equal(raw.abroadBG[c].length, 18); assert.equal(fillGaps(raw.abroadBG[c]).filter(v => v == null).length, 0); assert.equal(fillGaps(raw.abroadRO[c]).filter(v => v == null).length, 0); }
  for (const k of ['pitBG', 'wagesBG', 'gdpBG', 'pitRO', 'wagesRO']) assert.equal(raw[k].length, 25);
  const r = revenueTest(); assert.ok(Math.abs(r.BG[r.years.indexOf(2007)] - 897.7 / 10443.2 * 100) < 1e-9);
});
test('Bulgaria: optimistic revenue path is calibrated to 2008 and ends above the baseline', () => {
  const r = revenueTest(), i = y => r.years.indexOf(y);
  near(r.predicted[i(2008)], r.BG[i(2008)]);
  near(r.predicted[i(2012)], r.baseline + (optimism.gainToCost - 1) * r.staticCost);
  near(r.predicted[i(2020)], r.predicted[i(2012)]);
  assert.equal(r.predicted[i(2007)], null);
});
test('Bulgaria: scorecard reflects the observed data', () => {
  const s = bulgariaScorecard(), e = emigrationTest(), k = skillsTest();
  assert.ok(s.emigration.after > s.emigration.before && s.emigration.later > s.emigration.after);
  assert.ok(e.BG.deviation(2019) > 0 && e.RO.deviation(2019) < 0);
  assert.ok(s.skills.relative2012 < 0 && s.skills.later[1] > predictedDomesticGain);
  assert.equal(k.years.length, k.BG.length);
  assert.ok(s.revenue.actual2012 < s.revenue.baseline && s.revenue.actual2024 < s.revenue.baseline);
  assert.ok(s.revenue.shortfallVsBaseline < -2000 && s.revenue.shortfallVsBaseline > -2400);
  assert.equal([s.emigration.pass, s.skills.pass, s.revenue.pass].filter(Boolean).length, 0);
});
