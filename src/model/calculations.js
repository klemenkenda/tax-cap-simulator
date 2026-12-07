import { parameters, validateAssumptions } from './parameters.js';
export const YEARS = [2026, 2027, 2028, 2029, 2030];

export function forecast(input) {
  const a = validateAssumptions(input);
  let retained = 0, attracted = 0, cumulative = 0, npv = 0;
  return YEARS.map((year, t) => {
    const additionality = 1 - a.deadweight / 100;
    retained = retained * (1 - a.attrition / 100) + (t < a.ramp ? a.retained / a.ramp * additionality * (1 - a.replacement / 100) : 0);
    attracted = attracted * (1 - a.attrition / 100) + (t < a.ramp ? a.attracted / a.ramp * additionality : 0);
    const workers = retained + attracted;
    const growth = (1 + a.receiptGrowth / 100) ** t;
    const receipts = workers * a.contribution / 1000 * growth;
    const indirect = receipts * a.spillover / 100;
    const services = workers * a.serviceCost / 1000 * growth;
    const cost = a.cost * (1 + a.costGrowth / 100) ** t;
    const net = receipts + indirect - services - cost - a.implementation - a.displacement;
    cumulative += net;
    const discounted = net / (1 + a.discount / 100) ** t;
    npv += discounted;
    const perWorker = (a.contribution * (1 + a.spillover / 100) - a.serviceCost) / 1000 * growth;
    const breakEvenWorkers = perWorker > 0 ? (cost + a.implementation + a.displacement) / perWorker : null;
    return { year, retained, attracted, workers, receipts, indirect, services, cost, implementation: a.implementation, displacement: a.displacement, net, cumulative, discounted, npv, breakEvenWorkers };
  });
}

export function interval(p, value, spread) {
  const width = Math.max(Math.abs(value), p.floor) * spread / 100;
  return [Math.max(p.min, value - width), Math.min(p.max, value + width)];
}

export function sensitivity(a, spread = 50) {
  const base = forecast(a).at(-1).npv;
  return parameters.map(p => {
    let [low, high] = interval(p, a[p.key], spread);
    if (p.key === 'ramp') { low = Math.round(low); high = Math.round(high); }
    const lowerResult = forecast({ ...a, [p.key]: low }).at(-1).npv;
    const upperResult = forecast({ ...a, [p.key]: high }).at(-1).npv;
    return { ...p, low, high, lowerResult, upperResult, left: Math.min(lowerResult, upperResult), right: Math.max(lowerResult, upperResult), swing: Math.abs(upperResult - lowerResult), base };
  }).sort((a, b) => b.swing - a.swing);
}

export function toCSV(rows) {
  const keys = Object.keys(rows[0]);
  return [keys.join(','), ...rows.map(row => keys.map(k => row[k] ?? '').join(','))].join('\r\n');
}
