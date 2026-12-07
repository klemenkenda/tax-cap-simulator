import { parameters, validateAssumptions } from './parameters.js';
import { forecast, interval, YEARS } from './calculations.js';

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => { a += 0x6D2B79F5; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export function triangular(random, low, mode, high) {
  if (low === high) return low;
  const u = random(), f = (mode - low) / (high - low);
  return u < f ? low + Math.sqrt(u * (high - low) * (mode - low)) : high - Math.sqrt((1 - u) * (high - low) * (high - mode));
}

export function quantile(sorted, q) {
  const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

export function monteCarlo(input, { runs = 5000, seed = 2026, spread = 50 } = {}) {
  const a = validateAssumptions(input);
  if (!Number.isInteger(runs) || runs < 100 || runs > 20000 || !Number.isInteger(seed) || seed < 0 || seed > 4294967295 || !Number.isFinite(spread) || spread < 0 || spread > 100) throw new Error('Invalid simulation settings.');
  const random = seededRandom(seed), results = [], annual = YEARS.map(() => []);
  for (let i = 0; i < runs; i++) {
    const draw = {};
    for (const p of parameters) {
      const [low, high] = interval(p, a[p.key], spread);
      const value = triangular(random, low, a[p.key], high);
      draw[p.key] = p.key === 'ramp' ? Math.round(value) : value;
    }
    const rows = forecast(draw);
    results.push(rows.at(-1).npv);
    rows.forEach((r, t) => annual[t].push(r.net));
  }
  results.sort((a, b) => a - b);
  const min = results[0], max = results.at(-1), width = (max - min) / 24 || 1;
  const bins = Array.from({ length: 24 }, (_, i) => ({ low: min + i * width, high: min + (i + 1) * width, count: 0 }));
  for (const r of results) bins[Math.min(23, Math.floor((r - min) / width))].count++;
  return { runs, seed, spread, min, max, p05: quantile(results, .05), median: quantile(results, .5), p95: quantile(results, .95), probability: results.filter(r => r > 0).length / runs, bins, annual: annual.map((values, i) => { values.sort((a, b) => a - b); return { year: YEARS[i], p05: quantile(values, .05), median: quantile(values, .5), p95: quantile(values, .95) }; }) };
}
