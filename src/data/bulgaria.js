// Bulgaria's 2008 flat tax as an out-of-sample check on the optimistic elasticities.
// All series are static Eurostat extracts retrieved 7 December 2026; see docs/SOURCE_AUDIT.md.
import { articleClaim } from './sources.js';

export const bulgariaRetrieved = '2026-12-07';
// Destination countries reporting Bulgarian and Romanian citizens in every year 2002–2019 (single gaps interpolated).
export const panelCountries = ['CH', 'CZ', 'DE', 'DK', 'ES', 'FI', 'HU', 'IS', 'IT', 'NL', 'NO', 'SE', 'SI'];
export const raw = {
  // migr_pop1ctz, citizens resident in each destination on 1 January, 2002–2019
  abroadBG: {
    CH: [1923, 2011, 2096, 2147, 2216, 2259, 2295, 2377, 2648, 2997, 3654, 4429, 5167, 5826, 6443, 7836, 9097, 10054],
    CZ: [3558, 3783, 3904, 3593, 4153, 4285, 5046, 5926, 6402, 6926, 7434, 8221, 9144, 10074, 11004, 12279, 13795, 15632],
    DE: [38143, 42419, 44300, 39167, 39153, 41947, 50282, 57555, 66238, null, 97479, 124152, 147192, 185248, 228734, 256990, 290250, 319271],
    DK: [426, 460, 493, 536, 572, 583, 823, 1533, 2321, 3189, 4007, 5006, 6090, 7228, 8207, 9035, 9726, 10389],
    ES: [30551, 52035, 68980, 87648, 102464, 120107, 146696, 152493, 150770, 149255, 151473, 147230, 140092, 134783, 131015, 128050, 126072, 124564],
    FI: [308, 326, 330, 329, 342, 357, 477, 618, 721, 835, 1036, 1279, 1509, 1727, 1904, 2015, 2109, 2295],
    HU: [1146, 1085, 1118, 1177, 1140, 1123, 1128, 1133, 1211, 1259, 539, 608, 638, 673, 716, 715, 674, 666],
    IS: [62, 72, 68, 64, 78, null, 97, null, 79, 71, 71, 86, 112, 163, 214, 272, 339, 414],
    IT: [6964, 9269, 14837, 19513, 22222, 24394, 31248, 36538, 39624, 43195, 45799, 50001, 52741, 53679, 55869, 56061, 56425, 56593],
    NL: [1074, 1360, 1678, 1924, 2076, 2202, 6378, 10190, 12340, 14110, 16760, 17615, 17846, 19843, 21941, 24106, 27280, 31208],
    NO: [464, 533, 567, 588, 606, 596, 717, 1088, 1448, 1990, 2605, 3459, 4587, 5473, 6335, 6762, 7127, 7349],
    SE: [805, 796, 805, 810, 834, 828, 1838, 2655, 3252, 3707, 4062, 4549, 4967, 5522, 5978, 6257, 6739, 7021],
    SI: [57, 68, 92, 68, 72, 118, 780, 599, 770, 1084, 1501, 1789, 2079, 2453, 2615, 2853, 3153, 3409],
  },
  abroadRO: {
    CH: [3119, 3267, 3400, 3577, 3765, 3920, 4091, 4452, 5088, 5993, 7187, 8578, 10059, 11308, 12235, 13940, 15661, 16870],
    CZ: [2067, 2173, 2145, 2445, 2634, 2697, 3298, 3649, 4095, 4415, 4841, 5665, 6227, 7253, 8678, 10450, 12201, 14405],
    DE: [88102, 88679, 89104, 73365, 73043, 78452, 90614, 100429, 112230, null, 157422, 206529, 260542, 345753, 444241, 507062, 586594, 659470],
    DK: [1176, 1270, 1329, 1405, 1563, 1672, 2386, 3744, 5076, 6934, 9453, 12374, 15424, 18828, 22409, 25295, 27813, 30655],
    ES: [66997, 138034, 210850, 313418, 417877, 538400, 720771, 764392, 770384, 783230, 798969, 770219, 729641, 710238, 697190, 685928, 675745, 671623],
    FI: [546, 547, 557, 580, 628, 732, 911, 1045, 1170, 1303, 1531, 1739, 1918, 2233, 2513, 2864, 3167, 3557],
    HU: [44977, 47281, 55676, 67608, 66250, 66951, 65903, 66435, 72781, 76878, 41596, 34795, 30924, 28641, 29665, 24040, 22747, 21017],
    IS: [61, 69, 75, 90, 100, null, 152, null, 140, 143, 153, 199, 231, 316, 428, 619, 1025, 1528],
    IT: [86751, 143738, 254310, 352992, 413681, 462461, 604921, 723371, 794682, 859813, 919127, 996526, 1039783, 1055529, 1114092, 1126046, 1137060, 1143859],
    NL: [2094, 2360, 2735, 3020, 3006, 3225, 4894, 6256, 7118, 8289, 9115, 9496, 9986, 11941, 13659, 16077, 20042, 24878],
    NO: [585, 672, 746, 839, 914, 947, 1415, 2427, 3438, 4541, 5687, 7485, 9950, 12007, 13794, 14503, 14997, 15564],
    SE: [2495, 2327, 2343, 2360, 2371, 2252, 4442, 6536, 7661, 8807, 10150, 11169, 12014, 13022, 14396, 15505, 16885, 18159],
    SI: [102, 145, 148, 131, 136, 166, 225, 240, 195, 230, 253, 271, 411, 388, 343, 392, 364, 395],
  },
  // demo_gind JAN, 2002–2024
  popBG: [7868815, 7805506, 7745147, 7688573, 7629371, 7572673, 7518002, 7467119, 7421766, 7369431, 7327224, 7202556, 7117453, 7029690, 6938759, 6849518, 6757418, 6664177, 6569275, 6532117, 6482484, 6447710, 6445481],
  popRO: [21833483, 21627509, 21521142, 21382354, 21257016, 21130503, 20635460, 20440290, 20294683, 20199059, 20095996, 20020074, 19947311, 19870647, 19760585, 19643949, 19533481, 19414458, 19328838, 19201662, 19043098, 19055228, 19067576],
  // gov_10a_taxag D51A (taxes on individual income), €m, 2000–2024; nama_10_gdp D1 (compensation of employees), €m, 2000–2024
  pitBG: [820.8, 802.5, 809.4, 615.7, 638.8, 647.4, 691.2, 897.7, 965.7, 980.4, 999.5, 1060.7, 1094.6, 1162, 1234.6, 1317.1, 1426.5, 1568.3, 1717, 1886.4, 1973.9, 2147.7, 2410.6, 2802, 3274.5],
  wagesBG: [5117.8, 5669.2, 6026.1, 6508.4, 7088.8, 8029.1, 8900.2, 10443.2, 12491.5, 13217.2, 13892.2, 14603.7, 15448.1, 16616.7, 17511.9, 18681.6, 20118.2, 22302.6, 24663.7, 26776.9, 27903.9, 31356.4, 35945.7, 41374.6, 47646.6],
  gdpBG: [14440.0, 15905.3, 17478.3, 18798.3, 21093.2, 24039.9, 27409.6, 32464.2, 37246.1, 37417.1, 38289.4, 41479.2, 42254.6, 42055.5, 43024.0, 45797.1, 48751.4, 52501.0, 56076.3, 61178.9, 62003.4, 71399.8, 86335.9, 95101.1, 105279.0], // nama_10_gdp B1GQ, €m
  pitRO: [1405, 1423.9, 1320.6, 1490.6, 1786.4, 1829.7, 2776.6, 4054.3, 4728.8, 4148.2, 4074.9, 4368.2, 4549, 4843.6, 5305, 5872, 6215.6, 6699.6, 4874.8, 5086.7, 5293.5, 5789.7, 7255.3, 8107, 10225.1],
  wagesRO: [15999.2, 18720.2, 19242.6, 19620.2, 22473.7, 31206.4, 37577.5, 43300.2, 53148.8, 42837.1, 42965.3, 43548.7, 43259.8, 45688.6, 49056.9, 51410, 59891, 69537.5, 78335.2, 86552.5, 86956.3, 91300.6, 105170, 124952.2, 136743.5],
  // lfsa_egaed, employed aged 25–64 with tertiary education (ISCED 5–8), thousands, 2002–2019
  tertiaryBG: [692.6, 698.3, 727.2, 739.7, 762.7, 796.1, 820.8, 819.6, 811.4, 800.8, 804.8, 849.9, 906.3, 939.0, 938.5, 945.1, 953.5, 901.0],
  tertiaryRO: [980.6, 934.9, 1042.2, 1102.6, 1203.9, 1236.1, 1328.6, 1361.7, 1319.4, 1414.8, 1465.9, 1502.9, 1535.9, 1672.6, 1693.7, 1718.7, 1728.5, 1787.2],
  tertiaryEU: [36131.1, 37923.4, 40068.9, 42116.3, 43532.4, 45098.8, 47031.4, 48433.4, 49322.8, 50875.3, 52392.1, 53853.3, 55498.5, 57307.3, 59040.9, 60846, 62759.7, 64994.4],
  // Eurostat break-in-series flags ('b') on the tertiary employment series
  tertiaryBreaksBG: [2003, 2005, 2006, 2008, 2010, 2011, 2014, 2019], tertiaryBreaksEU: [2005, 2014],
  // isoc_sks_itspt, employed ICT specialists, thousands, 2005–2024
  ictBG: [66.1, 73.4, 78.9, 80.8, 77.8, 75.3, 66.4, 72.1, 74.6, 74.1, 88.1, 91.7, 96.4, 103.5, 92.6, 95.5, 99.8, 111.3, 126.1, 135.2],
  ictRO: [123.1, 184.6, 197.7, 198.7, 190.7, 161.3, 124.9, 139.3, 136.7, 139.9, 160.8, 167.7, 185.4, 190.1, 197.2, 202.7, 203.0, 215.0, 196.2, 221.6],
  ictSI: [33.9, 35.1, 33.4, 36.5, 36.7, 36.0, 33.1, 30.7, 30.4, 32.1, 33.0, 32.1, 36.1, 39.0, 38.5, 42.5, 46.5, 44.7, 37.2, 42.9],
};

// The shock. Above the contribution ceiling the 2008 reform moved the top PIT rate from 24% to 10%.
export const reform = { year: 2008, topRateBefore: 24, topRateAfter: 10, ceilingBefore: 1400, ceilingAfter: 2000 };
export const netOfTaxChange = (1 - reform.topRateAfter / 100) / (1 - reform.topRateBefore / 100) - 1; // +18.4%
// Grobelnik note 19: domestic location elasticity ≈ 0.25, foreign/returnee ≈ 1.0–1.6, full effect in 4–5 years.
export const optimism = {
  domesticElasticity: 0.25, foreignElasticity: [1.0, 1.6], rampYears: 5,
  // Notes 19–20: mature dynamic receipts relative to the static cost, (630 × 217,750 + 1,000 × 148,870) / 147m.
  gainToCost: (articleClaim.retained * articleClaim.retainedYield + articleClaim.attracted * articleClaim.attractedYield) / articleClaim.annualCost,
};
export const predictedDomesticGain = optimism.domesticElasticity * netOfTaxChange; // ≈ +4.6%

export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const phase = year => Math.min(Math.max(year - (reform.year - 1), 0) / optimism.rampYears, 1);
const mean = xs => xs.reduce((s, x) => s + x, 0) / xs.length;
const pick = (years, values, y) => values[years.indexOf(y)];

export function fillGaps(values) {
  return values.map((v, i) => v ?? (values[i - 1] != null && values[i + 1] != null ? (values[i - 1] + values[i + 1]) / 2 : null));
}
// Ordinary least squares on (x, y), optionally on log y; returns the fitted function.
export function fitTrend(xs, ys, log = false) {
  const t = log ? ys.map(Math.log) : ys, mx = mean(xs), my = mean(t);
  const slope = xs.reduce((s, x, i) => s + (x - mx) * (t[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const f = x => my + slope * (x - mx);
  return log ? x => Math.exp(f(x)) : f;
}
const trendOver = (years, values, from, to, log) => {
  const xs = range(from, to); return fitTrend(xs, xs.map(y => pick(years, values, y)), log);
};

// Test 1 — do people stay? Citizens recorded abroad per 1,000 residents at home.
export function emigrationTest() {
  const years = range(2002, 2019), popYears = range(2002, 2024);
  const country = (key, pop) => {
    const total = years.map((_, i) => panelCountries.reduce((s, c) => s + fillGaps(raw[key][c])[i], 0));
    const perThousand = years.map((y, i) => total[i] / pick(popYears, pop, y) * 1000);
    const trend = trendOver(years, perThousand, 2002, 2007);
    const outflow = (a, b) => mean(range(a, b).map(y => (total[years.indexOf(y)] - total[years.indexOf(y) - 1]) / pick(popYears, pop, y) * 100));
    return { total, perThousand, trend: years.map(trend), outflow: { before: outflow(2003, 2007), after: outflow(2008, 2013), later: outflow(2014, 2019) },
      deviation: y => pick(years, perThousand, y) / trend(y) - 1 };
  };
  return { years, BG: country('abroadBG', raw.popBG), RO: country('abroadRO', raw.popRO) };
}

// Test 2 — do skilled workers stay or arrive? Tertiary-educated employment against each area's 2002–07 trend.
export function skillsTest() {
  const years = range(2002, 2019);
  const dev = values => { const t = trendOver(years, values, 2002, 2007, true); return years.map((y, i) => values[i] / t(y) - 1); };
  const BG = dev(raw.tertiaryBG), RO = dev(raw.tertiaryRO), EU = dev(raw.tertiaryEU);
  // Optimistic path: Bulgaria shares the EU-wide shock, then adds the domestic-retention effect alone (no arrivals).
  const predicted = years.map((y, i) => (1 + EU[i]) * (1 + predictedDomesticGain * phase(y)) - 1);
  const relativeToEU = years.map((_, i) => (1 + BG[i]) / (1 + EU[i]) - 1);
  return { years, BG, RO, EU, predicted, relativeToEU };
}

// Test 3 — does it pay for itself? Personal income tax as a share of compensation of employees.
export function revenueTest() {
  const years = range(2000, 2024);
  const ratio = (pit, wages) => pit.map((p, i) => p / wages[i] * 100);
  const BG = ratio(raw.pitBG, raw.wagesBG), RO = ratio(raw.pitRO, raw.wagesRO);
  const baseline = mean([2005, 2006, 2007].map(y => pick(years, BG, y)));
  const observed2008 = pick(years, BG, 2008);
  // Calibrate the static cost so the optimistic path matches 2008, then phase in the claimed 1.95× dynamic gain.
  const staticCost = (baseline - observed2008) / (1 - optimism.gainToCost / optimism.rampYears);
  const predicted = years.map(y => y < reform.year ? null : baseline - staticCost + optimism.gainToCost * staticCost * phase(y));
  const priorTrend = trendOver(years, BG, 2003, 2007);
  const shortfall = (path, to) => range(reform.year, to).reduce((s, y) => { const i = years.indexOf(y); return s + raw.pitBG[i] - path(y) / 100 * raw.wagesBG[i]; }, 0);
  return {
    years, BG, RO: RO.map((v, i) => years[i] <= 2017 ? v : null), baseline, staticCost, predicted,
    priorTrend: years.map(y => y >= 2003 && y <= 2012 ? priorTrend(y) : null), priorTrendAt: priorTrend,
    shortfallVsBaseline: shortfall(() => baseline, 2019),
    shortfallVsPrediction: shortfall(y => pick(years, predicted, y), 2019),
    shareOfGDP: y => pick(years, raw.pitBG, y) / pick(years, raw.gdpBG, y) * 100,
    wageShare: y => pick(years, raw.wagesBG, y) / pick(years, raw.gdpBG, y) * 100,
  };
}

// Point in the optimists' favour: the later Bulgarian ICT boom.
export function ictCheck() {
  const years = range(2005, 2024), base = y => years.indexOf(y);
  const index = values => values.map(v => v / values[base(2008)] * 100);
  const growth = (values, a, b) => values[base(b)] / values[base(a)] - 1;
  return { years, BG: index(raw.ictBG), RO: index(raw.ictRO), SI: index(raw.ictSI),
    growth2014: { BG: growth(raw.ictBG, 2014, 2024), RO: growth(raw.ictRO, 2014, 2024), SI: growth(raw.ictSI, 2014, 2024) },
    growth2008: { BG: growth(raw.ictBG, 2008, 2013) } };
}

export function bulgariaScorecard() {
  const e = emigrationTest(), s = skillsTest(), r = revenueTest();
  const idx = y => s.years.indexOf(y), ri = y => r.years.indexOf(y);
  return {
    emigration: { before: e.BG.outflow.before, after: e.BG.outflow.after, later: e.BG.outflow.later, roBefore: e.RO.outflow.before, roLater: e.RO.outflow.later,
      deviation2013: e.BG.deviation(2013), deviation2019: e.BG.deviation(2019), roDeviation2019: e.RO.deviation(2019), pass: e.BG.outflow.after < e.BG.outflow.before },
    // Scored at the article's own 4–5-year horizon; later years cross Bulgarian series breaks (2014, 2019).
    skills: { predicted: predictedDomesticGain, relative2012: s.relativeToEU[idx(2012)], relative2019: s.relativeToEU[idx(2019)],
      later: [Math.min(...range(2014, 2018).map(y => s.relativeToEU[idx(y)])), Math.max(...range(2014, 2018).map(y => s.relativeToEU[idx(y)]))],
      pass: s.relativeToEU[idx(2012)] >= predictedDomesticGain / 2 },
    revenue: { baseline: r.baseline, actual2012: r.BG[ri(2012)], predicted2012: r.predicted[ri(2012)], trend2012: r.priorTrendAt(2012), actual2024: r.BG[ri(2024)],
      shortfallVsBaseline: r.shortfallVsBaseline, shortfallVsPrediction: r.shortfallVsPrediction, pass: r.BG[ri(2012)] >= r.baseline },
  };
}
