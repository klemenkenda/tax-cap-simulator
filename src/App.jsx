import React, { useEffect, useMemo, useRef, useState } from 'react';
import { parameters, presets, validateAssumptions } from './model/parameters.js';
import { forecast, sensitivity, toCSV } from './model/calculations.js';
import { sources, auditDate, articleClaimBalance } from './data/sources.js';
import { LineChart, Histogram, Tornado } from './components/Charts.jsx';
import BulgariaTest from './components/BulgariaTest.jsx';

const number = (n, digits = 0) => new Intl.NumberFormat('en-IE', { maximumFractionDigits: digits }).format(n);
const money = n => `${n < 0 ? '−' : n > 0 ? '+' : ''}€${number(Math.abs(n), 1)}m`;
const tabs = ['Dashboard', 'Assumptions', 'Evidence', 'Bulgaria 2008', 'Sensitivity', 'Monte Carlo', 'Methodology'];
const headings = { Dashboard: ['Can a tax cap pay for itself?', 'One transparent model. Different assumptions. Very different conclusions.'], 'Bulgaria 2008': ['Bulgaria 2008: did the optimism hold?', 'The optimistic elasticities, tested against Bulgaria’s flat tax and the trend before it.'] };
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function initialState() {
  try {
    const raw = new URLSearchParams(location.search).get('assumptions');
    if (raw) return { assumptions: validateAssumptions(JSON.parse(raw)), selected: 'custom', error: '' };
  } catch { return { assumptions: { ...presets[0].values }, selected: 'baseline', error: 'The shared assumptions were invalid. Baseline loaded.' }; }
  return { assumptions: { ...presets[0].values }, selected: 'baseline', error: '' };
}
function Card({ label, value, detail, tone = '' }) { return <article className={`metric ${tone}`}><p>{label}</p><strong>{value}</strong><small>{detail}</small></article>; }

export default function App() {
  const [initial] = useState(initialState);
  const [a, setA] = useState(initial.assumptions), [selected, setSelected] = useState(initial.selected);
  const [tab, setTab] = useState('Dashboard'), [message, setMessage] = useState(initial.error);
  const [spread, setSpread] = useState(50), [runs, setRuns] = useState(5000), [seed, setSeed] = useState(2026);
  const [simulation, setSimulation] = useState(null), [busy, setBusy] = useState(false);
  const worker = useRef(null), fileInput = useRef(null);
  const rows = useMemo(() => forecast(a), [a]);
  const last = rows.at(-1), first = rows[0];
  const comparisons = useMemo(() => presets.map(p => ({ ...p, rows: forecast(p.values) })), []);
  const sensitivities = useMemo(() => sensitivity(a, spread), [a, spread]);
  const scenario = presets.find(p => p.id === selected);
  const snapshot = JSON.stringify({ a, runs, seed, spread });
  const stale = simulation && simulation.snapshot !== snapshot;
  useEffect(() => () => worker.current?.terminate(), []);
  useEffect(() => {
    worker.current?.terminate(); setBusy(false);
  }, [a, runs, seed, spread]);

  function choose(p) { setSelected(p.id); setA({ ...p.values }); setMessage(''); }
  function update(p, value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return;
    setSelected('custom'); setA(prev => ({ ...prev, [p.key]: Math.min(p.max, Math.max(p.min, p.key === 'ramp' ? Math.round(n) : n)) }));
  }
  function simulate() {
    worker.current?.terminate(); setBusy(true); setMessage('');
    const w = new Worker(new URL('./model/simulation.worker.js', import.meta.url), { type: 'module' });
    worker.current = w;
    w.onmessage = ({ data }) => { setBusy(false); if (data.error) setMessage(data.error); else setSimulation({ result: data.result, snapshot }); w.terminate(); };
    w.onerror = () => { setBusy(false); setMessage('Simulation could not start. Reload the page and try again.'); w.terminate(); };
    w.postMessage({ assumptions: a, options: { runs, seed, spread } });
  }
  async function importFile(event) {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      if (file.size > 100000) throw new Error('Scenario file is too large.');
      const data = JSON.parse(await file.text());
      if (data.schemaVersion !== 1) throw new Error('Unsupported scenario version.');
      setA(validateAssumptions(data.assumptions)); setSelected('custom'); setMessage('Scenario imported.');
    } catch (e) { setMessage(`Import failed: ${e.message}`); }
    event.target.value = '';
  }
  function exportScenario() {
    download('tax-cap-scenario-2026-2030.json', JSON.stringify({ schemaVersion: 1, years: [2026,2027,2028,2029,2030], scenario: scenario?.name || 'Custom', classification: 'Illustrative assumptions; not an empirical forecast', assumptions: a, uncertainty: { spread, runs, seed }, forecast: rows, simulation: !stale ? simulation?.result : null, sourceAuditDate: auditDate, sources }, null, 2), 'application/json');
  }
  async function share() {
    const url = new URL(location.href); url.search = ''; url.searchParams.set('assumptions', JSON.stringify(a));
    history.replaceState(null, '', url);
    try { await navigator.clipboard.writeText(url.href); setMessage('Link copied with your assumptions. Monte Carlo settings are saved in the JSON export.'); }
    catch { setMessage('Your assumptions are now in the address bar. Copy the URL to share.'); }
  }

  return <div className="app-shell">
    <a className="skip-link" href="#content">Skip to content</a>
    <aside className="sidebar"><a href="#" className="brand" onClick={e => { e.preventDefault(); setTab('Dashboard'); }}><span className="brand-symbol">▥</span><span>THE TAX CAP<br/><b>SIMULATOR</b></span></a><p className="sidebar-kicker">A policy, under the microscope.</p>
      <nav aria-label="Main navigation">{tabs.map((t, i) => <button key={t} aria-current={tab === t ? 'page' : undefined} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}><span aria-hidden="true">{['▦','☷','◫','⚑','↗','⋮','≡'][i]}</span>{t}{t === 'Evidence' && <i className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><span className="live-dot"/> MODEL WINDOW<strong>2026 — 2030</strong><p>All calculations run locally in your browser.</p><div className="sidebar-label">TRANSPARENT BY DESIGN</div></div>
    </aside>
    <div className="workspace"><header className="topbar"><span>Slovenia <span className="muted">/ Contribution cap</span></span><div><span className="pill">2026 model</span><button className="text-button" onClick={exportScenario}>Export scenario ↓</button></div></header>
    <main id="content"><div className="page-heading"><div><div className="eyebrow">EXPLORE THE ASSUMPTIONS. QUESTION THE RESULT.</div><h1>{headings[tab]?.[0] || tab}</h1><p>{headings[tab]?.[1] || 'Follow the inputs, the evidence and the limits of the calculation.'}</p></div><span className="edition">2026–2030<br/><b>FIVE-YEAR MODEL</b></span></div>
      {tab === 'Bulgaria 2008' ? <div className="notice"><span aria-hidden="true">ⓘ</span><div><strong>Historical comparison, not a causal estimate.</strong> Observed Eurostat data for Bulgaria and Romania, checked against the optimistic preset’s elasticities. <button onClick={() => setTab('Evidence')}>Read the evidence ↗</button></div></div> : <div className="notice"><span aria-hidden="true">ⓘ</span><div><strong>Scenario exploration, not an empirical forecast.</strong> All presets are illustrative. 2026 is a hypothetical full-year policy start; source cost estimates refer to 2027. <button onClick={() => setTab('Evidence')}>Read the evidence ↗</button></div></div>}
      {message && <div role="status" className="status">{message}<button aria-label="Dismiss message" onClick={() => setMessage('')}>×</button></div>}
      {tab !== 'Bulgaria 2008' && <section className="scenario-section" aria-labelledby="scenario-heading"><div className="section-label" id="scenario-heading">CHOOSE A LENS <span>Same equations in every scenario</span></div><div className="scenario-grid">{presets.map(p => <button key={p.id} className={`scenario-card ${selected === p.id ? 'selected' : ''}`} onClick={() => choose(p)} aria-pressed={selected === p.id}><span className="scenario-dot" style={{ background:p.color }}/><strong>{p.name}</strong><span>{p.id === 'biased' ? 'Intentional bias demonstration' : p.id === 'optimistic' ? 'Optimistic illustration' : 'Illustrative assumption set'}</span></button>)}</div><p className="scenario-caption"><b>{scenario?.name || 'Custom assumptions'}.</b> {scenario?.description || 'You changed the inputs. The same equations apply.'}</p></section>}

      {tab === 'Dashboard' && <>
        <div className="metrics"><Card label="2026 static revenue loss" value={`€${number(first.cost)}m`} detail="Before modelled behavioural gains"/><Card label="2026 net fiscal balance" value={money(first.net)} detail="Additional receipts less all modelled costs" tone={first.net >= 0 ? 'positive' : 'negative'}/><Card label="Five-year net present value" value={money(last.npv)} detail={`2026 euros · ${a.discount}% nominal discount rate`} tone={last.npv >= 0 ? 'positive' : 'negative'}/><Card label="2030 additional workers" value={number(last.workers)} detail="After deadweight, replacement and attrition"/></div>
        <div className="dashboard-grid"><section className="panel forecast-panel"><div className="panel-heading"><div><div className="eyebrow">THE LONGER VIEW</div><h2>Five years. Four possible stories.</h2></div><span className="unit-label">Cumulative balance · €m</span></div><LineChart title="Cumulative fiscal balances, 2026–2030" series={[...comparisons.map(p => ({ name:p.short,color:p.color,values:p.rows.map(r => r.cumulative) })), ...(selected === 'custom' ? [{ name:'Current',color:'#102e35',dashed:true,values:rows.map(r => r.cumulative) }] : [])]}/><p className="chart-note">Undiscounted cumulative balance. The cards above report discounted NPV separately.</p></section>
        <section className="panel balance-panel"><div className="eyebrow">FOLLOW THE MONEY</div><h2>2030 fiscal bridge</h2><p className="subtle">Annual effect relative to no cap</p>{[['Worker receipts',last.receipts],['Indirect fiscal uplift',last.indirect],['Public-service costs',-last.services],['Static revenue loss',-last.cost],['Implementation',-last.implementation],['Other fiscal losses',-last.displacement]].map(([label,v]) => <div className="bridge-row" key={label}><span>{label}</span><b className={v > 0 ? 'good' : v < 0 ? 'bad' : ''}>{money(v)}</b></div>)}<div className="bridge-total"><span>Net annual balance</span><strong className={last.net >= 0 ? 'good' : 'bad'}>{money(last.net)}</strong></div><button className="outline-button" onClick={() => setTab('Assumptions')}>Adjust the assumptions ↗</button></section></div>
        <section className="panel"><div className="panel-heading"><div><div className="eyebrow">YEAR BY YEAR</div><h2>Your five-year forecast</h2></div><button className="text-button" onClick={() => download('tax-cap-forecast-2026-2030.csv',toCSV(rows),'text/csv')}>Download CSV ↓</button></div><ForecastTable rows={rows}/></section>
        <div className="bottom-grid"><section className="panel"><div className="eyebrow">THE BREAK-EVEN TEST</div><h2>How many additional workers?</h2><p className="big-stat">{last.breakEvenWorkers === null ? 'No finite break-even' : number(Math.ceil(last.breakEvenWorkers))}</p><p>Effective additional workers needed in 2030 to cover that year’s costs, at your assumed per-worker fiscal yield. Current model: <b>{number(last.workers)}</b>.</p><small>This is annual balance, not recovery of earlier losses.</small></section><section className="panel tinted"><div className="eyebrow">WHY THIS TOOL EXISTS</div><h2>A result is only as good as its inputs.</h2><p>Optimistic migration, rapid delivery and a large team effect can make the cap look attractive. Stack the opposite assumptions and the conclusion reverses.</p><button className="text-button" onClick={() => setTab('Sensitivity')}>See what moves the result →</button></section></div>
      </>}

      {tab === 'Assumptions' && <><div className="toolbar"><p>Every numeric control below is a <b>user-adjustable assumption</b>, not a sourced fact.</p><div><button className="outline-button" onClick={share}>Copy scenario link</button><button className="outline-button" onClick={() => fileInput.current.click()}>Import JSON</button><input hidden type="file" accept=".json,application/json" ref={fileInput} onChange={importFile}/><button className="outline-button" onClick={() => choose(scenario || presets[0])}>Reset {scenario ? 'preset' : 'to baseline'}</button></div></div>{['Fiscal assumptions','Behavioural assumptions'].map(group => <section key={group} className="panel"><h2>{group}</h2><div className="input-grid">{parameters.filter(p => p.group === group).map(p => <div className="parameter" key={p.key}><div className="parameter-heading"><label htmlFor={`range-${p.key}`}>{p.label}</label><span className="badge assumption">Assumption</span></div><div className="input-row"><input id={`range-${p.key}`} aria-describedby={`note-${p.key}`} type="range" min={p.min} max={p.max} step={p.step} value={a[p.key]} onChange={e => update(p,e.target.value)}/><input aria-label={`${p.label} numeric value`} type="number" min={p.min} max={p.max} step={p.step} value={a[p.key]} onChange={e => update(p,e.target.value)}/><span>{p.unit}</span></div><p id={`note-${p.key}`}>{p.note}</p></div>)}</div></section>)}</>}

      {tab === 'Evidence' && <><div className="evidence-key"><span className="badge fact">Verified research</span> A source’s finding <span className="badge estimate">Source estimate</span> A modelled quantity <span className="badge assumption">Assumption</span> A chosen input <span className="badge unverified">Unverified</span> Not established</div><section className="panel tinted"><h2>Verification is not validation.</h2><p>Finding a number in an article verifies what it says. It does not prove that the number is right or transferable to Slovenia. Research findings stay in this evidence panel; all numeric simulation inputs remain assumptions.</p><p><b>Audit date:</b> {auditDate}. No live source updates. This tool models the cap in isolation and makes no claim about current legal status or the whole intervention package.</p></section><section className="panel"><div className="eyebrow">ARTICLE ARITHMETIC · UNVALIDATED INPUTS</div><h2>The claimed mature annual surplus</h2><p className="big-stat">{money(articleClaimBalance)}</p><p>630 × €217,750 + 1,000 × €148,870 − €147,000,000 = €139,052,500 per year.</p><p>Notes 19–20 combine different fiscal yields for retention and attraction, including team effects. This arithmetic checks out, conditional on those inputs. It does not validate them or calculate five years of cumulative returns.</p><small>The optimistic preset uses the same worker counts but a common adjustable per-worker yield and an explicit time ramp. It is not an exact reconstruction of this claim.</small></section><div className="evidence-grid">{sources.map(s => <article className="panel evidence-card" key={s.id}><span className={`badge ${s.type === 'Unverified' ? 'unverified' : ['Source estimate', 'Source claim'].includes(s.type) ? 'estimate' : 'fact'}`}>{s.type}</span><h2><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a></h2><p>{s.finding}</p><h3>What it does not establish</h3><p>{s.limitation}</p><h3>Use in this simulator</h3><p>{s.use}</p></article>)}</div></>}

      {tab === 'Bulgaria 2008' && <BulgariaTest/>}

      {tab === 'Sensitivity' && <><section className="panel"><div className="panel-heading"><div><div className="eyebrow">ONE INPUT AT A TIME</div><h2>Which assumptions carry the conclusion?</h2></div><SpreadControl spread={spread} setSpread={setSpread}/></div><p>Each input moves between the displayed bounds while all others stay fixed. Bars show change from current five-year NPV ({money(last.npv)}); the right-hand figure is the full NPV swing.</p><div className="legend"><span><i style={{ background:'#c67c60' }}/>Low input</span><span><i style={{ background:'#237f88' }}/>High input</span></div><Tornado rows={sensitivities}/><p className="chart-note">Bounds: current ± {spread}% × max(|current|, parameter-specific floor), clipped to the control range. Ramp years are rounded. These are judgemental stress ranges, not confidence intervals.</p></section><section className="panel"><h2>Sensitivity audit</h2><div className="table-scroll"><table><thead><tr><th>Input</th><th>Low input</th><th>High input</th><th>NPV at low</th><th>NPV at high</th></tr></thead><tbody>{sensitivities.map(p => <tr key={p.key}><th>{p.label}</th><td>{number(p.low,1)} {p.unit}</td><td>{number(p.high,1)} {p.unit}</td><td>{money(p.lowerResult)}</td><td>{money(p.upperResult)}</td></tr>)}</tbody></table></div></section></>}

      {tab === 'Monte Carlo' && <><section className="panel"><div className="panel-heading"><div><div className="eyebrow">UNCERTAINTY, MADE EXPLICIT</div><h2>Explore a distribution of assumptions.</h2></div><span className="pill">Seeded & reproducible</span></div><p>Independent triangular draws for every input: low / mode / high. The mode is your current assumption; bounds match Sensitivity. Each draw uses one parameter set across all five years. Ramp years are rounded.</p><p className="warning-text">The positive share is conditional on chosen distributions. It is not the real-world probability that the cap succeeds. Independence and distribution shapes are unvalidated.</p><div className="simulation-controls"><label>Draws<select value={runs} onChange={e => setRuns(+e.target.value)}>{[1000,5000,10000,20000].map(n => <option key={n} value={n}>{number(n)}</option>)}</select></label><label>Random seed<input type="number" min="0" max="4294967295" value={seed} onChange={e => setSeed(Math.min(4294967295,Math.max(0,Math.round(Number(e.target.value)||0))))}/></label><SpreadControl spread={spread} setSpread={setSpread}/><button className="primary-button" onClick={simulate} disabled={busy}>{busy ? 'Simulating…' : 'Run simulation →'}</button></div></section>
        {stale && <div className="status" role="status">Inputs changed. Results below belong to the previous run. Run again to update.</div>}
        {simulation ? <div className={stale ? 'stale-results' : ''}><div className="metrics"><Card label="Share of draws with NPV > 0" value={`${number(simulation.result.probability*100,1)}%`} detail="Conditional on the chosen input distributions"/><Card label="5th percentile NPV" value={money(simulation.result.p05)} detail="Judgemental simulated distribution"/><Card label="Median five-year NPV" value={money(simulation.result.median)} detail={`${number(simulation.result.runs)} draws · seed ${simulation.result.seed}`}/><Card label="95th percentile NPV" value={money(simulation.result.p95)} detail="Not an empirical confidence bound"/></div><section className="panel"><h2>Five-year NPV distribution</h2><Histogram result={simulation.result}/><p className="chart-note">Negative outcomes in terracotta; positive in green. Bars spanning zero use their midpoint colour.</p></section><section className="panel"><h2>Annual net balance · simulated range</h2><LineChart title="Annual net balance with 5th–95th percentile band" band={simulation.result.annual} series={[{ name:'Simulated median',color:'#237f88',values:simulation.result.annual.map(r => r.median) }]}/><div className="table-scroll"><table><thead><tr><th>Year</th><th>5th percentile</th><th>Median</th><th>95th percentile</th></tr></thead><tbody>{simulation.result.annual.map(r => <tr key={r.year}><th>{r.year}</th><td>{money(r.p05)}</td><td>{money(r.median)}</td><td>{money(r.p95)}</td></tr>)}</tbody></table></div></section></div> : <section className="panel empty-state"><span aria-hidden="true">⋮</span><h2>Ready to test your assumptions.</h2><p>Choose the spread, sample count and seed, then run the simulation.</p></section>}
      </>}

      {tab === 'Methodology' && <section className="panel prose"><div className="eyebrow">MODEL VERSION 1</div><h2>A small, inspectable fiscal model.</h2><p>All outcomes are differences relative to a no-cap counterfactual. This is a scenario calculator, not a payroll microsimulation, causal estimate, welfare model or prediction of actual public finances.</p><h3>1. Additional workers, not gross movements</h3><p>Retention and arrival inputs are total opportunities delivered in equal cohorts over the ramp years. Deadweight removes opportunities that would happen without the cap. Domestic replacement further reduces retention gains. Existing cohorts lose the attrition share each year; new cohorts receive a full year of receipts.</p><pre>retained[t] = retained[t−1] × (1 − attrition)
+ retentionOpportunities / ramp × (1 − deadweight) × (1 − replacement)

attracted[t] = attracted[t−1] × (1 − attrition)
+ arrivalOpportunities / ramp × (1 − deadweight)</pre><p>New-cohort additions stop after the ramp. No pre-2026 cohorts or permanent replenishment are assumed. Fractional workers represent expected fiscal equivalents.</p><h3>2. Fiscal receipts and costs</h3><pre>workers = retained + attracted
receipts[t] = workers × receiptsPerWorker × (1 + receiptGrowth)^t
indirect[t] = receipts[t] × fiscalUplift
services[t] = workers × serviceCostPerWorker × (1 + receiptGrowth)^t
staticLoss[t] = loss2026 × (1 + costGrowth)^t
net[t] = receipts[t] + indirect[t] − services[t] − staticLoss[t]
         − implementationCost − otherFiscalLosses</pre><p>Currency is nominal EUR, displayed in millions. Per-worker inputs are in thousands. The static loss is entered net of whichever offsets the user assumes; no extra consumption feedback is added. Receipts per additional worker are after the cap. The indirect uplift is additional fiscal revenue, not a GDP multiplier. Avoid double counting it in per-worker receipts.</p><h3>3. Time and discounting</h3><pre>t = year − 2026
cumulative[t] = sum(net[0…t])
NPV[t] = sum(net[i] / (1 + nominalDiscountRate)^i, i=0…t)</pre><p>2026 is t=0 and a hypothetical full year. 2027 source estimates are not backcast automatically. Cost growth is a combined assumption for wages and widening eligibility; it does not reconstruct the source models.</p><h3>4. Uncertainty and limitations</h3><p>Sensitivity changes one input at a time; it does not capture interactions. Monte Carlo changes all inputs independently with triangular distributions, using explicit minimum uncertainty floors for zero or small inputs. Bounds appear in the sensitivity audit. The seed reproduces results. Parameters are fixed within each simulated five-year path. Correlations, common macro shocks and model-form uncertainty are omitted; more draws do not fix those omissions.</p><p>The model does not calculate distributional fairness, service quality, general equilibrium, displaced activity abroad, salary bargaining, individual cap eligibility or the rest of the intervention package. Its results cannot settle the policy decision.</p><button className="outline-button" onClick={exportScenario}>Export assumptions, results and evidence ↓</button></section>}
      <footer><span>The Tax Cap Simulator <b>·</b> 2026–2030</span><span>Show your assumptions. Keep the evidence visible.</span></footer>
    </main></div></div>;
}

function SpreadControl({ spread, setSpread }) { return <label className="spread-control">Uncertainty spread <b>{spread}%</b><input type="range" min="0" max="100" step="5" value={spread} onChange={e => setSpread(+e.target.value)}/></label>; }
function ForecastTable({ rows }) { return <div className="table-scroll"><table><caption className="sr-only">Current scenario annual forecast. Currency values in millions of nominal euros, except discounted present value.</caption><thead><tr><th>Year</th><th>Workers</th><th>Receipts</th><th>Indirect</th><th>Services</th><th>Static loss</th><th>Other costs¹</th><th>Net balance</th><th>Cumulative</th><th>NPV</th></tr></thead><tbody>{rows.map(r => <tr key={r.year}><th>{r.year}</th><td>{number(r.workers)}</td><td>{money(r.receipts)}</td><td>{money(r.indirect)}</td><td>{money(-r.services)}</td><td>{money(-r.cost)}</td><td>{money(-r.implementation-r.displacement)}</td><td className={r.net >= 0 ? 'good' : 'bad'}><b>{money(r.net)}</b></td><td>{money(r.cumulative)}</td><td>{money(r.npv)}</td></tr>)}</tbody></table><p className="chart-note">¹ Implementation and other fiscal losses. Receipts exclude indirect effects; both are added once.</p></div>; }
