import { MiniSpeed, MiniWave, MiniImbalance, ImbalanceChart, WaveChart, Legend } from '../charts/Charts'
import { valueForYear, regionsLatest, regionsForYear, yearly, signed, latest, valueAt, span, tLabel, formatValue, periodLabel } from '../lib/data'
import { useTimeline, Scrubber } from './Timeline'
import { useInView } from '../lib/hooks'

// The numbers behind each graphic, kept for screen readers (not shown on screen)
function DataTable({ caption, head, rows }) {
  return (
    <table className="visually-hidden">
      <caption>{caption}</caption>
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
    </table>
  )
}

// Original "2010 · 2018 · 2026" moments, now one dial that plays through every month in between.
export function Decades() {
  const [ref, cls] = useInView()
  const sp = span('EEI')
  const end = sp.end + 1 / 12 - 1e-6
  const tl = useTimeline({ start: sp.start, end, ticks: [{ t: sp.start, label: '2010' }, { t: 2018, label: '2018' }, { t: end, label: 'Latest' }], duration: 9, hold: 1 })
  const p = valueAt('EEI', tl.t)
  const rows = [2010, 2018, 2026].map((y) => [y, signed(valueForYear('EEI', y), 'EEI')])
  return (
    <figure ref={ref} className={`timefig ${cls}`} style={{ '--c': 'var(--eei)' }}>
      <div className="timefig-body">
        <div className="timefig-chart"><ImbalanceChart value={p.value} intro={!tl.touched} /></div>
        <div className="timefig-num">
          <span className="big">{formatValue(p.value, 'EEI')}</span>
          <span className="mono">watt/m² · {periodLabel(p)}</span>
          <Legend id="EEI" />
        </div>
      </div>
      <Scrubber tl={tl} label="Month shown" readout={tLabel(tl.t)} />
      <DataTable caption="Earth’s energy imbalance, 10-year average" head={['Year', 'watt/m²']} rows={rows} />
    </figure>
  )
}

export function RegionsSpeed() {
  const [ref, cls] = useInView()
  const rows = regionsLatest('STC')
  return (
    <figure ref={ref} className={cls} style={{ margin: 0 }}>
      <div className="multiples" style={{ '--cols': 3 }}>
        {rows.map((r, i) => (
          <div key={r.region} className="multiple">
            <MiniSpeed value={r.value} width="fluid" delay={0.1 + i * 0.1} />
            <span className="name">{r.region}</span>
            <span className="big val">{signed(r.value, 'STC')} <span className="lbl">°C/decade</span></span>
            <span className="lbl">{r.total.toFixed(2)} °C total warming</span>
          </div>
        ))}
      </div>
      <DataTable caption="Speed of temperature change by region" head={['Region', '°C/decade', '°C total']} rows={rows.map((r) => [r.region, signed(r.value, 'STC'), r.total.toFixed(2)])} />
    </figure>
  )
}

// Six regions, always 3 + 3 (2 columns on narrow screens), each wave filling its column
export function RegionsUnusual({ year }) {
  const [ref, cls] = useInView()
  const rows = regionsForYear('UWI', year)
  return (
    <figure ref={ref} className={cls} style={{ margin: 0 }}>
      <p className="year-label">{year}</p>
      <div className="multiples" style={{ '--cols': 3 }}>
        {rows.map((r, i) => (
          <div key={r.region} className="multiple">
            <MiniWave value={r.value} width="fluid" delay={0.1 + i * 0.08} />
            <span className="name">{r.region}</span>
            <span className="big val">{r.value === null ? 'n/a' : `×${r.value}`}</span>
          </div>
        ))}
      </div>
      <DataTable caption={`Unusual weather index by region, ${year}`} head={['Region', `Index, ${year}`]} rows={rows.map((r) => [r.region, r.value === null ? 'n/a' : `×${r.value}`])} />
    </figure>
  )
}

export function lastYearBelowOne() {
  const ys = yearly('UWI', 200).filter((d) => d.value < 1)
  return ys.length ? ys[ys.length - 1].year : null
}

export function YearsBars({ n = 40, compact = false }) {
  const [ref, cls] = useInView()
  const data = yearly('UWI', n)
  const max = Math.max(4, ...data.map((d) => d.value))
  const last = data[data.length - 1].year
  const peak = Math.max(...data.map((d) => d.value))
  return (
    <figure ref={ref} className={cls} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="bars" style={{ '--n': data.length, height: compact ? 200 : 240 }} role="img"
        aria-label={`Unusual weather index each year from ${data[0].year} to ${last}. Lowest ×${Math.min(...data.map((d) => d.value))}, highest ×${peak}, ${last}: ×${data[data.length - 1].value}.`}>
        {data.map((d, i) => (
          <div key={d.year} className={`bar ${d.year === last ? 'now' : ''}`}>
            <span className="v" aria-hidden="true" style={{ visibility: d.year === last || d.value === peak ? 'visible' : 'hidden' }}>{d.value}</span>
            <i className="mv" style={{ height: `${(d.value / max) * 82}%`, animationName: 'grow', animationDelay: `${i * 0.025}s` }} />
          </div>
        ))}
      </div>
      <div className="bars-axis" style={{ '--n': data.length }} aria-hidden="true">
        {data.map((d) => <span key={d.year} className={d.year % 10 === 0 || d.year === last ? 'key' : ''}>{d.year % 10 === 0 || d.year === last ? `’${String(d.year).slice(2)}` : ''}</span>)}
      </div>
      <DataTable caption="Unusual weather index by year" head={['Year', 'Index']} rows={[...data].reverse().map((d) => [d.year, `×${d.value}`])} />
    </figure>
  )
}

// The original 40 yearly tiles, now one wave that plays through the years, with the year lit in the strip.
export function YearsAnim({ n = 40 }) {
  const [ref, cls] = useInView()
  const data = yearly('UWI', n)
  const first = data[0].year, last = data[data.length - 1].year
  const ticks = [{ t: first, label: String(first) }]
  for (let y = Math.ceil((first + 6) / 10) * 10; y < last - 3; y += 10) ticks.push({ t: y, label: String(y) })
  ticks.push({ t: last, label: String(last) })
  const tl = useTimeline({ start: first, end: last, ticks, duration: 14, hold: 0.6 })
  const y = Math.floor(tl.t + 1e-6)
  const p = valueAt('UWI', tl.t)
  const max = Math.max(4, ...data.map((d) => d.value))
  return (
    <figure ref={ref} className={`timefig ${cls}`} style={{ '--c': 'var(--uwi)' }}>
      <div className="timefig-body">
        <div className="timefig-chart"><WaveChart value={p.value} intro={!tl.touched} /></div>
        <div className="timefig-num">
          <span className="big">{formatValue(p.value, 'UWI')}</span>
          <span className="mono">record highs vs a stable climate · {y}</span>
          <Legend id="UWI" />
        </div>
      </div>
      <div className="bars" style={{ '--n': data.length, height: 120, marginTop: 24 }} aria-hidden="true">
        {data.map((d) => (
          <button type="button" tabIndex={-1} key={d.year} className={`bar ${d.year === y ? 'now' : ''}`} onClick={() => tl.scrub(d.year)} style={{ border: 0, background: 'none', padding: 0, cursor: 'pointer' }}>
            <i style={{ height: `${(d.value / max) * 92}%` }} />
          </button>
        ))}
      </div>
      <Scrubber tl={tl} label="Year shown" readout={String(y)} />
      <DataTable caption="Unusual weather index by year" head={['Year', 'Index']} rows={[...data].reverse().map((d) => [d.year, `×${d.value}`])} />
    </figure>
  )
}

// One region table for the overview and the Regions page.
// Every metric cell is the same two-part shape (graphic, then value in a fixed-width slot) so values line up.
// Imbalance is measured for the whole planet only, so regional rows show a dash.
export function RegionTable({ years }) {
  const [ref, cls] = useInView({ threshold: 0.1 })
  const stc = regionsLatest('STC')
  const uwi = Object.fromEntries(years.map((y) => [y, regionsForYear('UWI', y)]))
  const eei = latest('EEI').value
  return (
    <div ref={ref} className={`scroll ${cls}`}>
      <table className="regions" style={{ minWidth: 560 + years.length * 160 }}>
        <caption className="visually-hidden">Imbalance, speed of temperature change, total warming and unusual weather index by region</caption>
        <colgroup>
          <col style={{ width: years.length > 1 ? '11%' : '17%' }} />
          <col style={{ width: years.length > 1 ? '11%' : '17%' }} />
          <col style={{ width: years.length > 1 ? '17%' : '26%' }} />
          <col style={{ width: years.length > 1 ? '9%' : '14%' }} />
          {years.map((y) => <col key={y} />)}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Region</th>
            <th scope="col">Imbalance<span>watt/m²</span></th>
            <th scope="col">Speed<span>°C/decade</span></th>
            <th scope="col" className="num">Total<span>°C warming</span></th>
            {years.map((y) => <th key={y} scope="col">Unusualness<span>{y}</span></th>)}
          </tr>
        </thead>
        <tbody>
          {stc.map((r, i) => (
            <tr key={r.region}>
              <th scope="row">{r.region}</th>
              <td>
                {r.region === 'Global' ? (
                  <div className="cell"><span className="g imb"><MiniImbalance value={eei} width={28} delay={0.2} /></span><span className="v">{signed(eei, 'EEI')}</span></div>
                ) : (
                  <div className="cell"><span className="g imb" /><span className="v muted" aria-label="Global measure only">–</span></div>
                )}
              </td>
              <td><div className="cell"><span className="g spd"><MiniSpeed value={r.value} width={96} delay={0.2 + i * 0.06} /></span><span className="v">{signed(r.value, 'STC')}</span></div></td>
              <td className="num"><div className="cell" style={{ justifyContent: 'flex-end' }}><span className="v muted">{r.total.toFixed(2)}</span></div></td>
              {years.map((y) => {
                const u = uwi[y][i].value
                return (
                  <td key={y}><div className="cell"><span className="g wav">{u !== null && <MiniWave value={u} width={64} delay={0.25 + i * 0.05} />}</span><span className="v">{u === null ? 'n/a' : `×${u}`}</span></div></td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="lbl" style={{ marginTop: 10 }}>Imbalance is a single global measure; there are no regional values.</p>
    </div>
  )
}

export const latestUwiYear = () => latest('UWI').year
