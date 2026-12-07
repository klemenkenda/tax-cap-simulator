import React from 'react';
const fmt = n => new Intl.NumberFormat('en-IE', { maximumFractionDigits: 0 }).format(n);

export function LineChart({ series, title, band }) {
  const W = 760, H = 300, l = 64, r = 22, top = 22, bottom = 40;
  const values = [...series.flatMap(s => s.values), ...(band ? band.flatMap(r => [r.p05, r.p95]) : []), 0];
  let min = Math.min(...values), max = Math.max(...values);
  const pad = (max - min) * .12 || 1; min -= pad; max += pad;
  const x = i => l + i * (W - l - r) / 4;
  const y = v => top + (max - v) / (max - min) * (H - top - bottom);
  return <div className="chart"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
    <title>{title}</title><text x="8" y="14" className="axis">€m</text>
    {Array.from({ length: 5 }, (_, i) => min + i * (max - min) / 4).map((v, i) => <g key={i}><line x1={l} x2={W-r} y1={y(v)} y2={y(v)} className="gridline"/><text x={l-10} y={y(v)+4} textAnchor="end" className="axis">{fmt(v)}</text></g>)}
    <line x1={l} x2={W-r} y1={y(0)} y2={y(0)} className="zero-line"/>
    {band && <polygon fill="#237f8824" points={[...band.map((v, i) => `${x(i)},${y(v.p05)}`), ...band.map((v, i) => `${x(i)},${y(v.p95)}`).reverse()].join(' ')}/>}
    {series.map(s => <g key={s.name}><polyline fill="none" stroke={s.color} strokeWidth={s.name === 'Current' ? 3.5 : 2.5} strokeDasharray={s.dashed ? '6 5' : undefined} points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}/>{s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4" fill={s.color}><title>{s.name} · {2026+i}: €{fmt(v)}m</title></circle>)}</g>)}
    {[2026,2027,2028,2029,2030].map((v, i) => <text key={v} x={x(i)} y={H-12} textAnchor="middle" className="axis">{v}</text>)}
  </svg><div className="legend">{series.map(s => <span key={s.name}><i style={{ background: s.color }}/>{s.name}</span>)}{band && <span><i style={{ background:'#bad9d8' }}/>5th–95th percentile</span>}</div></div>;
}

export function Histogram({ result }) {
  const W = 760, H = 230, left = 60, right = 20, top = 20, bottom = 35;
  const largest = Math.max(...result.bins.map(b => b.count), 1), bw = (W-left-right)/24;
  return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Histogram of simulated five-year net present value"><title>Five-year NPV distribution; bar heights are sample counts</title>
    <text x="8" y="14" className="axis">draws</text>
    {[0, .5, 1].map(f => <g key={f}><line x1={left} x2={W-right} y1={H-bottom-f*(H-top-bottom)} y2={H-bottom-f*(H-top-bottom)} className="gridline"/><text x={left-8} y={H-bottom-f*(H-top-bottom)+4} textAnchor="end" className="axis">{fmt(largest*f)}</text></g>)}
    {result.bins.map((b, i) => <rect key={i} x={left+i*bw+1} width={bw-2} y={H-bottom-b.count/largest*(H-top-bottom)} height={b.count/largest*(H-top-bottom)} rx="2" fill={(b.low+b.high)/2 >= 0 ? '#3e9874' : '#c67c60'}><title>€{fmt(b.low)}m to €{fmt(b.high)}m: {b.count} draws</title></rect>)}
    {[0,.25,.5,.75,1].map(f => <text key={f} x={left+f*(W-left-right)} y={H-10} textAnchor="middle" className="axis">€{fmt(result.min+f*(result.max-result.min))}m</text>)}
  </svg>;
}

export function Tornado({ rows }) {
  const max = Math.max(...rows.flatMap(r => [Math.abs(r.lowerResult-r.base), Math.abs(r.upperResult-r.base)]), 1);
  return <div className="tornado">{rows.map(r => <div className="tornado-row" key={r.key}><div><strong>{r.label}</strong><small>{fmt(r.low)} → {fmt(r.high)} {r.unit}</small></div><div className="tornado-track"><div className="center-line"/>{[r.lowerResult, r.upperResult].map((v, i) => <div key={i} title={`${i ? 'High' : 'Low'} input: €${fmt(v)}m NPV`} className={`tornado-bar ${i ? 'high' : 'low'}`} style={{ left: `${50+Math.min(0,(v-r.base)/max*48)}%`, width: `${Math.abs(v-r.base)/max*48}%`, top: i ? 19 : 3 }}/>)}</div><span className="tabular">€{fmt(r.swing)}m</span></div>)}</div>;
}

// General annual chart for historical series: any year range, gaps (null), a marked reform year.
export function YearChart({ title, years, series, unit, format = fmt, marker, markerLabel, zero = false }) {
  const W = 760, H = 300, l = 58, r = 22, top = 26, bottom = 40;
  const values = series.flatMap(s => s.values).filter(v => v != null).concat(zero ? [0] : []);
  let min = Math.min(...values), max = Math.max(...values);
  const pad = (max - min) * .1 || 1; min = min >= 0 ? Math.max(0, min - pad) : min - pad; max += pad;
  const x = yr => l + (yr - years[0]) * (W - l - r) / (years.at(-1) - years[0]);
  const y = v => top + (max - v) / (max - min) * (H - top - bottom);
  const every = years.length > 16 ? 4 : 2;
  const path = s => s.values.map((v, i) => v == null ? null : `${x(years[i])},${y(v)}`).reduce((parts, p) => { if (p == null) parts.push([]); else parts.at(-1).push(p); return parts; }, [[]]).filter(p => p.length);
  return <div className="chart"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
    <title>{title}</title><text x="8" y="14" className="axis">{unit}</text>
    {Array.from({ length: 5 }, (_, i) => min + i * (max - min) / 4).map((v, i) => <g key={i}><line x1={l} x2={W-r} y1={y(v)} y2={y(v)} className="gridline"/><text x={l-10} y={y(v)+4} textAnchor="end" className="axis">{format(v)}</text></g>)}
    {zero && min < 0 && <line x1={l} x2={W-r} y1={y(0)} y2={y(0)} className="zero-line"/>}
    {marker && <g><line x1={x(marker)} x2={x(marker)} y1={top-8} y2={H-bottom} className="marker-line"/><text x={x(marker)+6} y={top} className="axis marker-text">{markerLabel}</text></g>}
    {series.map(s => <g key={s.name}>{path(s).map((pts, j) => <polyline key={j} fill="none" stroke={s.color} strokeWidth={s.width || 2.5} strokeDasharray={s.dashed ? '7 5' : s.dotted ? '2 4' : undefined} points={pts.join(' ')}/>)}
      {!s.dashed && !s.dotted && s.values.map((v, i) => v == null ? null : <circle key={i} cx={x(years[i])} cy={y(v)} r="3" fill={s.color}><title>{s.name} · {years[i]}: {format(v)}</title></circle>)}</g>)}
    {years.filter(yr => (yr - years[0]) % every === 0 || yr === years.at(-1)).map(yr => <text key={yr} x={x(yr)} y={H-12} textAnchor="middle" className="axis">{yr}</text>)}
  </svg><div className="legend">{series.map(s => <span key={s.name}><i className={s.dashed || s.dotted ? 'legend-dash' : ''} style={{ background: s.dashed || s.dotted ? undefined : s.color, borderColor: s.color }}/>{s.name}</span>)}</div></div>;
}
