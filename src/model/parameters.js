// Every numeric input is a user assumption, even when an estimate provides context.
export const parameters = [
  { key: 'cost', label: '2026 static revenue loss', unit: '€m', min: 0, max: 400, step: 1, floor: 20, group: 'Fiscal assumptions', note: 'Net static revenue shortfall. No extra VAT feedback is added. Source estimates refer to 2027, not 2026.' },
  { key: 'costGrowth', label: 'Annual cost growth', unit: '%', min: 0, max: 15, step: .5, floor: 2, group: 'Fiscal assumptions', note: 'Combined wage growth and beneficiary expansion; chosen directly, not derived from a wage distribution.' },
  { key: 'contribution', label: 'Receipts per additional worker', unit: '€k/year', min: 0, max: 150, step: 1, floor: 15, group: 'Fiscal assumptions', note: 'Post-cap annual taxes and contributions, before public-service costs. Not gross output or salary.' },
  { key: 'serviceCost', label: 'Public-service cost per worker', unit: '€k/year', min: 0, max: 50, step: 1, floor: 5, group: 'Fiscal assumptions', note: 'Incremental recurring public spending, including dependants if relevant. Applied to retained and attracted workers.' },
  { key: 'receiptGrowth', label: 'Annual receipts / service-cost growth', unit: '%', min: 0, max: 10, step: .5, floor: 2, group: 'Fiscal assumptions', note: 'Nominal growth applied to per-worker receipts and public-service costs.' },
  { key: 'implementation', label: 'Annual implementation cost', unit: '€m', min: 0, max: 30, step: 1, floor: 3, group: 'Fiscal assumptions', note: 'Recurring administrative cost; held constant in nominal euros.' },
  { key: 'displacement', label: 'Annual other fiscal losses', unit: '€m', min: 0, max: 100, step: 1, floor: 10, group: 'Fiscal assumptions', note: 'Explicit stress allowance for displacement or adverse effects outside the worker calculation. Avoid counting replacement twice.' },
  { key: 'discount', label: 'Nominal discount rate', unit: '%', min: 0, max: 15, step: .5, floor: 2, group: 'Fiscal assumptions', note: '2026 is t=0. Discounting changes present value, not annual nominal balances.' },
  { key: 'retained', label: 'Potential retained workers', unit: 'people', min: 0, max: 5000, step: 10, floor: 200, group: 'Behavioural assumptions', note: 'Total retention opportunities during the ramp, relative to departures without the cap. This is not an annual inflow.' },
  { key: 'attracted', label: 'Potential attracted workers', unit: 'people', min: 0, max: 5000, step: 10, floor: 200, group: 'Behavioural assumptions', note: 'Total arrival opportunities during the ramp, before deadweight and attrition. No elasticity is mechanically transferred from foreign studies.' },
  { key: 'deadweight', label: 'Would happen without the cap', unit: '%', min: 0, max: 100, step: 1, floor: 15, group: 'Behavioural assumptions', note: 'Share of both opportunity pools that would occur anyway. Removed before calculating additional fiscal receipts.' },
  { key: 'replacement', label: 'Domestic replacement of departures', unit: '%', min: 0, max: 100, step: 1, floor: 15, group: 'Behavioural assumptions', note: 'Reduces retained-worker gains only: a replaced departure does not lose a full fiscal contribution.' },
  { key: 'ramp', label: 'Years to deliver opportunities', unit: 'years', min: 1, max: 5, step: 1, floor: 1, group: 'Behavioural assumptions', note: 'Equal new cohorts from 2026 for this many years. New cohorts contribute a full first year; existing cohorts face attrition.' },
  { key: 'attrition', label: 'Annual cohort attrition', unit: '%', min: 0, max: 40, step: 1, floor: 5, group: 'Behavioural assumptions', note: 'Loss of previously additional workers each subsequent year. No automatic replenishment after the ramp.' },
  { key: 'spillover', label: 'Indirect fiscal uplift', unit: '%', min: 0, max: 200, step: 5, floor: 25, group: 'Behavioural assumptions', note: 'Extra public receipts as a percentage of additional-worker receipts. A speculative fiscal proxy, not a measured productivity multiplier.' },
];

export const presets = [
  { id: 'baseline', name: 'Realistic baseline', short: 'Baseline', color: '#237f88', description: 'Moderate illustrative assumptions. “Realistic” is a scenario label, not a validated central forecast.', values: { cost: 200, costGrowth: 5, contribution: 65, serviceCost: 10, receiptGrowth: 3, implementation: 2, displacement: 0, discount: 3, retained: 400, attracted: 600, deadweight: 25, replacement: 30, ramp: 5, attrition: 5, spillover: 20 } },
  { id: 'optimistic', name: 'Grobelnik / optimistic', short: 'Optimistic', color: '#3e9874', description: 'Pro-cap illustration; original article verification is tracked in Evidence. Not a reproduction of the author’s forecast.', values: { cost: 147, costGrowth: 3, contribution: 100, serviceCost: 0, receiptGrowth: 4, implementation: 0, displacement: 0, discount: 3, retained: 630, attracted: 1000, deadweight: 0, replacement: 0, ramp: 3, attrition: 0, spillover: 75 } },
  { id: 'skeptical', name: 'Skeptical', short: 'Skeptical', color: '#bf8341', description: 'Small additional migration response and no indirect fiscal uplift; still an assumption set.', values: { cost: 265, costGrowth: 6, contribution: 55, serviceCost: 12, receiptGrowth: 2, implementation: 3, displacement: 0, discount: 3, retained: 100, attracted: 150, deadweight: 50, replacement: 50, ramp: 5, attrition: 10, spillover: 0 } },
  { id: 'biased', name: 'Deliberately anti-cap biased', short: 'Anti-cap biased', color: '#bd5d54', description: 'Intentionally stacks high costs, weak additionality and adverse effects. Demonstrates bias, not evidence against the cap.', values: { cost: 320, costGrowth: 10, contribution: 40, serviceCost: 25, receiptGrowth: 0, implementation: 15, displacement: 30, discount: 3, retained: 50, attracted: 50, deadweight: 80, replacement: 80, ramp: 5, attrition: 20, spillover: 0 } },
];

export function validateAssumptions(input) {
  if (!input || typeof input !== 'object') throw new Error('Missing assumptions.');
  const result = {};
  for (const p of parameters) {
    const n = input[p.key];
    if (typeof n !== 'number' || !Number.isFinite(n) || n < p.min || n > p.max || (p.key === 'ramp' && !Number.isInteger(n))) throw new Error(`Invalid ${p.label}: use ${p.min}–${p.max}.`);
    result[p.key] = n;
  }
  return result;
}
