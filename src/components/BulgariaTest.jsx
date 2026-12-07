import React, { useMemo } from 'react';
import { YearChart } from './Charts.jsx';
import { emigrationTest, skillsTest, revenueTest, ictCheck, bulgariaScorecard, reform, netOfTaxChange, optimism, predictedDomesticGain, panelCountries, bulgariaRetrieved, raw } from '../data/bulgaria.js';

const n = (v, d = 1) => new Intl.NumberFormat('en-IE', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
const pct = (v, d = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${n(Math.abs(v) * 100, d)}%`;
const eur = v => `€${n(Math.abs(v) / 1000, 1)}bn`;
const C = { bg: '#102e35', ro: '#bf8341', eu: '#8a9a9e', opt: '#3e9874', trend: '#65767b', si: '#237f88' };
const eurostat = code => `https://ec.europa.eu/eurostat/databrowser/view/${code}/default/table`;

function Verdict({ pass, note }) {
  return <span className={`badge ${pass ? 'fact' : 'unverified'}`}>{pass ? 'Prediction held' : 'Prediction failed'}{note ? ` · ${note}` : ''}</span>;
}

export default function BulgariaTest() {
  const e = useMemo(emigrationTest, []), s = useMemo(skillsTest, []), r = useMemo(revenueTest, []), ict = useMemo(ictCheck, []), sc = useMemo(bulgariaScorecard, []);
  const passed = [sc.emigration.pass, sc.skills.pass, sc.revenue.pass].filter(Boolean).length;
  const ri = y => r.years.indexOf(y), si = y => s.years.indexOf(y), ei = y => e.years.indexOf(y);
  const flat = r.years.map(y => y >= 2005 ? r.baseline : null);

  return <>
    <section className="panel tinted">
      <div className="eyebrow">WHY BULGARIA IS A FAIR TEST</div>
      <h2>The same 18% boost to take-home pay, sixteen years of outcomes.</h2>
      <p>On 1 January {reform.year} Bulgaria replaced its 20–24% progressive income tax with a flat {reform.topRateAfter}%. Bulgaria already capped social contributions: the monthly ceiling rose from BGN {reform.ceilingBefore} to BGN {reform.ceilingAfter} in {reform.year}. Above the ceiling, each extra lev of pay now kept 90 stotinki instead of 76. Take-home pay per extra lev rose by <b>{pct(netOfTaxChange)}</b>, almost exactly the “~18% higher net rate” that Grobelnik’s note 19 feeds into his elasticities.</p>
      <p>His assumptions applied unchanged give three checkable predictions. They are a domestic location elasticity of {optimism.domesticElasticity}, a foreign and returnee elasticity of {optimism.foreignElasticity.join('–')}, and full effect in 4–5 years. Dynamic receipts would reach {n(optimism.gainToCost, 2)}× the static cost at maturity (notes 19–20). Each prediction is checked against Bulgaria’s own pre-{reform.year} trend and against Romania. Romania joined the EU on the same day and made no income-tax change in {reform.year}; it had kept a 16% flat tax since 2005.</p>
    </section>

    <div className="metrics">
      <article className={`metric ${sc.emigration.pass ? 'positive' : 'negative'}`}><p>1 · Emigration should slow</p><strong>{sc.emigration.pass ? 'Slowed' : 'Sped up'}</strong><small>Yearly growth of Bulgarians recorded abroad, as % of the home population: {n(sc.emigration.before, 2)}% (2003–07) → {n(sc.emigration.after, 2)}% (2008–13) → {n(sc.emigration.later, 2)}% (2014–19)</small></article>
      <article className={`metric ${sc.skills.pass ? 'positive' : 'negative'}`}><p>2 · Skilled workforce ≥ {pct(predictedDomesticGain)} above trend by 2012</p><strong>{pct(sc.skills.relative2012)}</strong><small>Tertiary-educated employment in 2012, relative to the EU-adjusted trend. It ran {pct(sc.skills.later[0], 0)} to {pct(sc.skills.later[1], 0)} in 2014–18, across statistical breaks, and was back to {pct(sc.skills.relative2019)} in 2019.</small></article>
      <article className={`metric ${sc.revenue.pass ? 'positive' : 'negative'}`}><p>3 · Pays for itself by 2012</p><strong>{n(sc.revenue.actual2012)}%</strong><small>Income tax as a share of the wage bill in 2012. The optimistic path reaches {n(sc.revenue.predicted2012)}% and the pre-reform level was {n(sc.revenue.baseline)}%. It was still {n(sc.revenue.actual2024)}% in 2024.</small></article>
      <article className={`metric ${passed === 3 ? 'positive' : 'negative'}`}><p>Score on the Bulgarian evidence</p><strong>{passed} of 3</strong><small>Core predictions from the optimistic elasticities that Bulgaria’s outcomes support</small></article>
    </div>

    <section className="panel">
      <div className="panel-heading"><div><div className="eyebrow">TEST 1 · DO PEOPLE STAY?</div><h2>Emigration sped up after the tax cut instead of slowing.</h2></div><Verdict pass={sc.emigration.pass}/></div>
      <YearChart title="Citizens recorded as residents of 13 European countries, per 1,000 residents at home, with 2002–2007 linear trends" unit="per 1,000 at home" years={e.years} marker={reform.year} markerLabel="Flat tax" format={v => n(v, 0)}
        series={[{ name: 'Bulgaria', color: C.bg, values: e.BG.perThousand }, { name: 'Bulgaria · 2002–07 trend', color: C.bg, dashed: true, width: 1.5, values: e.BG.trend },
          { name: 'Romania', color: C.ro, values: e.RO.perThousand }, { name: 'Romania · 2002–07 trend', color: C.ro, dashed: true, width: 1.5, values: e.RO.trend }]}/>
      <div className="bg-columns">
        <div><h3>Before {reform.year}</h3><p>Bulgarians recorded abroad were already rising steadily. The figure grew by about {n(sc.emigration.before, 2)}% of the home population each year, and after EU accession in 2007 it rose further. The dashed line extends that pre-reform pace.</p></div>
        <div><h3>Prediction</h3><p>A {optimism.domesticElasticity} domestic elasticity on a {pct(netOfTaxChange)} net gain keeps about {pct(predictedDomesticGain)} more of the people who would otherwise leave. The Bulgarian line should therefore bend <i>below</i> its trend.</p></div>
        <div><h3>What happened</h3><p>It bent <i>above</i> it: {pct(sc.emigration.deviation2013, 0)} versus trend by 2013 and {pct(sc.emigration.deviation2019, 0)} by 2019. Romania had no 2008 tax change, yet it ended {pct(sc.emigration.roDeviation2019, 0)} relative to its own trend.</p></div>
      </div>
      <p className="chart-note">Eurostat <a href={eurostat('migr_pop1ctz')} target="_blank" rel="noreferrer">migr_pop1ctz</a>; destinations with complete reporting 2002–2019: {panelCountries.join(', ')}. The UK, Greece, Turkey and the US are missing. Spain and Italy were hit hardest by the crisis, and Romanians were concentrated there, which flatters Romania. Germany and the UK opened their labour markets to both countries in 2014.</p>
    </section>

    <section className="panel">
      <div className="panel-heading"><div><div className="eyebrow">TEST 2 · DO SKILLED WORKERS STAY OR ARRIVE?</div><h2>No gain within five years; a later rise sits across data breaks.</h2></div><Verdict pass={sc.skills.pass} note="weak data"/></div>
      <YearChart title="Employed people aged 25–64 with tertiary education: deviation from each area's 2002–2007 growth trend" unit="% vs own trend" years={s.years} marker={reform.year} markerLabel="Flat tax" zero format={v => `${n(v * 100, 0)}%`}
        series={[{ name: 'Bulgaria', color: C.bg, values: s.BG }, { name: 'EU-27 (common shock)', color: C.eu, values: s.EU }, { name: 'Romania', color: C.ro, values: s.RO },
          { name: `Optimistic path for Bulgaria (EU shock + ${pct(predictedDomesticGain)} retention, no arrivals)`, color: C.opt, dashed: true, values: s.predicted.map((v, i) => s.years[i] >= reform.year - 1 ? v : null) }]}/>
      <div className="bg-columns">
        <div><h3>Before {reform.year}</h3><p>Graduate employment in Bulgaria grew by about 3% a year in the boom. After 2008 almost everyone fell short of their boom-years trend, the EU included. The EU line is the common shock.</p></div>
        <div><h3>Prediction</h3><p>Retention alone should leave Bulgaria at least {pct(predictedDomesticGain)} above the EU-adjusted path within five years. Foreign elasticities of {optimism.foreignElasticity.join('–')} would add arrivals and returnees on top.</p></div>
        <div><h3>What happened</h3><p>By 2012, the end of the predicted window, Bulgaria stood {pct(sc.skills.relative2012)} relative to the EU. In 2014–18 it moved {pct(sc.skills.later[0], 0)} to {pct(sc.skills.later[1], 0)} above, at the time of the later IT boom. That rise begins in a break year (2014) and ends in another (2019), and by 2019 the figure was {pct(sc.skills.relative2019)}. This is the one result here that could lean towards the optimists, but it is late and fragile.</p></div>
      </div>
      <p className="chart-note">Eurostat <a href={eurostat('lfsa_egaed')} target="_blank" rel="noreferrer">lfsa_egaed</a> (ISCED 5–8). Log-linear trend fitted on 2002–2007. Eurostat flags breaks in series for Bulgaria in {raw.tertiaryBreaksBG.join(', ')} and for the EU in {raw.tertiaryBreaksEU.join(', ')}, so year-to-year moves are unreliable. Graduates are a much broader group than top earners, so this test can only detect large responses. The predicted 4.6% would be roughly 37,000 people, about 1.3 years of Bulgaria’s entire recorded outflow, which is not small.</p>
    </section>

    <section className="panel">
      <div className="panel-heading"><div><div className="eyebrow">TEST 3 · DOES IT PAY FOR ITSELF?</div><h2>The revenue loss behaved like a static cost and never closed.</h2></div><Verdict pass={sc.revenue.pass}/></div>
      <YearChart title="Personal income tax as a percentage of compensation of employees, Bulgaria and Romania" unit="% of wage bill" years={r.years} marker={reform.year} markerLabel="Flat tax" format={v => `${n(v, 1)}%`}
        series={[{ name: 'Bulgaria', color: C.bg, values: r.BG }, { name: `Optimistic path (${n(optimism.gainToCost, 2)}× dynamic gain over 5 years)`, color: C.opt, dashed: true, values: r.predicted },
          { name: 'Pre-reform level, 2005–07 average', color: C.trend, dashed: true, width: 1.5, values: flat }, { name: '2003–07 decline extended (earlier rate cuts)', color: C.trend, dotted: true, width: 2, values: r.priorTrend },
          { name: 'Romania (no 2008 change; series break 2018)', color: C.ro, values: r.RO }]}/>
      <div className="bg-columns">
        <div><h3>Before {reform.year}</h3><p>Bulgaria had been cutting income tax for years: the top rate fell from 40% in 2000 to 24% in 2007. Income-tax revenue relative to wages fell with each step. Extending the 2003–07 decline gives {n(sc.revenue.trend2012)}% by 2012. That extension assumes more rate cuts, and none came after 2008.</p></div>
        <div><h3>Prediction</h3><p>Grobelnik’s path is calibrated to the observed 2008 drop and adds his {n(optimism.gainToCost, 2)}× dynamic gain over five years. It reaches <b>{n(sc.revenue.predicted2012)}%</b> by 2012, above the pre-reform {n(sc.revenue.baseline)}%: the cut would more than pay for itself.</p></div>
        <div><h3>What happened</h3><p>The ratio dropped and stayed at about 7% for sixteen years: {n(sc.revenue.actual2012)}% in 2012 and {n(sc.revenue.actual2024)}% in 2024. Compared with the pre-reform ratio, the shortfall was <b>{eur(sc.revenue.shortfallVsBaseline)}</b> over 2008–2019. Compared with the optimistic path it was {eur(sc.revenue.shortfallVsPrediction)}. Over the same years Romania’s ratio <i>rose</i>.</p></div>
      </div>
      <p className="chart-note">Eurostat <a href={eurostat('gov_10a_taxag')} target="_blank" rel="noreferrer">gov_10a_taxag</a> D51A and <a href={eurostat('nama_10_gdp')} target="_blank" rel="noreferrer">nama_10_gdp</a> D1, current euros. D51A also includes income tax on non-wage income. Romania moved contributions onto employees and cut its income tax in 2018, so its line stops at 2017. The 2008–09 crisis began in the reform year in both countries.</p>
    </section>

    <div className="bottom-grid">
      <section className="panel">
        <div className="eyebrow">IN FAIRNESS TO THE OPTIMISTS</div><h2>What does not fit the simple story</h2>
        <p><b>Bulgaria’s IT boom.</b> ICT specialist employment grew {pct(ict.growth2014.BG, 0)} between 2014 and 2024, compared with {pct(ict.growth2014.RO, 0)} in Romania and {pct(ict.growth2014.SI, 0)} in Slovenia. Investors often cite low taxes. The boom started six years after the reform, though, during a global outsourcing wave, and ICT employment actually fell {n(-ict.growth2008.BG * 100, 0)}% in 2008–2013. Low taxes plausibly contributed, but this is not proof.</p>
        <YearChart title="Employed ICT specialists, index 2008 = 100" unit="index, 2008 = 100" years={ict.years} marker={reform.year} markerLabel="Flat tax" format={v => n(v, 0)}
          series={[{ name: 'Bulgaria', color: C.bg, values: ict.BG }, { name: 'Romania', color: C.ro, values: ict.RO }, { name: 'Slovenia', color: C.si, values: ict.SI }]}/>
        <p><b>Revenue relative to GDP recovered.</b> Income tax was {n(r.shareOfGDP(2007), 1)}% of GDP in 2007 and {n(r.shareOfGDP(2019), 1)}% in 2019. That recovery came from wages rising from {n(r.wageShare(2007), 0)}% to {n(r.wageShare(2019), 0)}% of GDP, not from a higher yield per euro of wages.</p>
      </section>
      <section className="panel">
        <div className="eyebrow">LIMITS OF THE COMPARISON</div><h2>Bulgaria is not Slovenia.</h2>
        <p><b>A broader cut.</b> Bulgaria cut tax for almost every worker. The Slovenian cap targets about 1.3% of employees (note 9). The cost per targeted worker therefore differs, and Bulgaria’s fiscal test is harsher than Slovenia’s would be.</p>
        <p><b>A poorer country.</b> In 2008 Bulgarian wages were a small fraction of German ones. An 18% gain in take-home pay cannot close that gap. Slovenia’s gap to Austria is far smaller, so its high earners may respond more.</p>
        <p><b>Aggregates miss individuals.</b> These data cannot see 630 individual engineers or their team effects (notes 15 and 20). The elasticities themselves, though, are general claims transferred from footballers and inventors. Bulgaria applied the same 18% to a far larger group. If 0.25 were a reliable domestic response, it should show up here.</p>
        <p><b>Confounders.</b> The global crisis, EU accession in 2007 and the 2014 labour-market openings hit both Bulgaria and Romania. These are observational comparisons, not causal estimates.</p>
      </section>
    </div>

    <section className="panel tinted prose">
      <div className="eyebrow">VERDICT</div><h2>How good was the optimism?</h2>
      <p>Bulgaria is the closest real-world test the EU offers: the same 18% boost to top earners’ take-home pay, applied to a much larger group and observed for sixteen years. Applied to it, Grobelnik’s elasticities predict three things: emigration slowing below its trend, a measurably larger skilled workforce, and a tax cut that pays for itself within five years. <b>The data support none of the three.</b> Emigration sped up. The skilled workforce did not outpace the EU within the five-year window; a later rise cannot be separated from statistical breaks. Income tax per euro of wages fell by about a seventh and never recovered.</p>
      <p>This does not prove the Slovenian cap would fail in the same way: it is narrower, Slovenia is richer, and team effects among top engineers are not visible in aggregates. But the optimistic case loses the support it most needs. Bulgaria gives no example of an 18% net-of-tax boost paying for itself, and its results fit a much smaller migration response than 0.25. In this simulator, that argues for the baseline or skeptical presets.</p>
      <h3>Sources</h3>
      <ul className="source-list">
        <li>Eurostat datasets <a href={eurostat('migr_pop1ctz')} target="_blank" rel="noreferrer">migr_pop1ctz</a>, <a href={eurostat('demo_gind')} target="_blank" rel="noreferrer">demo_gind</a>, <a href={eurostat('lfsa_egaed')} target="_blank" rel="noreferrer">lfsa_egaed</a>, <a href={eurostat('gov_10a_taxag')} target="_blank" rel="noreferrer">gov_10a_taxag</a>, <a href={eurostat('nama_10_gdp')} target="_blank" rel="noreferrer">nama_10_gdp</a>, <a href={eurostat('isoc_sks_itspt')} target="_blank" rel="noreferrer">isoc_sks_itspt</a>, retrieved {bulgariaRetrieved} and embedded as static values.</li>
        <li>Reform design: <a href="https://minfin.bg/document/10885:1" target="_blank" rel="noreferrer">Bulgarian Ministry of Finance presentation</a> (20/22/24% scale with a zero bracket, replaced by 10%). Contribution ceiling: <a href="https://www.ssa.gov/policy/docs/progdesc/ssptw/2006-2007/europe/bulgaria.html" target="_blank" rel="noreferrer">SSA 2006</a> (BGN 1,400) and <a href="https://www.ssa.gov/policy/docs/progdesc/ssptw/2008-2009/europe/bulgaria.html" target="_blank" rel="noreferrer">SSA 2008</a> (BGN 2,000).</li>
        <li>Earlier rate cuts (40% in 2000 to 24% in 2007): <a href="https://4liberty.eu/wp-content/uploads/2020/04/LATCHEZAR-BOGDANOV-AGAINST-THE-FLOW-CAN-BULGARIA-SURVIVE-PROGRESSIVE-COUNTERREVOLUTION.pdf" target="_blank" rel="noreferrer">Bogdanov, 4liberty</a>. Elasticities, ramp and yields: <a href="https://grobelnik.github.io/web/butalci-razvojna-kucma.html" target="_blank" rel="noreferrer">Grobelnik, notes 15–20</a>.</li>
      </ul>
    </section>

    <section className="panel">
      <h2>Key figures</h2>
      <div className="table-scroll"><table><caption className="sr-only">Key annual figures for the three Bulgarian tests</caption>
        <thead><tr><th>Year</th><th>BG abroad per 1,000</th><th>RO abroad per 1,000</th><th>BG graduates vs trend</th><th>EU graduates vs trend</th><th>BG income tax, % of wages</th><th>Optimistic path</th></tr></thead>
        <tbody>{[2003, 2007, 2008, 2010, 2012, 2013, 2016, 2019].map(y => <tr key={y}><th>{y}</th><td>{n(e.BG.perThousand[ei(y)])}</td><td>{n(e.RO.perThousand[ei(y)])}</td><td>{pct(s.BG[si(y)])}</td><td>{pct(s.EU[si(y)])}</td><td>{n(r.BG[ri(y)], 2)}%</td><td>{r.predicted[ri(y)] == null ? '—' : `${n(r.predicted[ri(y)], 2)}%`}</td></tr>)}</tbody>
      </table></div>
    </section>
  </>;
}
