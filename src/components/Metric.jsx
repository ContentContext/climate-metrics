import { useState, useId } from 'react'
import fixed from '../data/fixed_content.json'
import { valueAt, periodLabel, formatValue } from '../lib/data'
import { CHART, Legend } from '../charts/Charts'
import { Roll, COLOR } from './Bits'

export const METRICS = [
  { id: 'EEI', route: 'imbalance', no: 'I', title: 'Imbalance', sci: 'Earth’s energy imbalance', unit: 'watt/m²', natural: '0.00',
    read: 'The bar leans 22.5° for every watt/m². The dashed bar is balance: as much energy leaving Earth as arriving. Each faint step is 0.2 watt/m².' },
  { id: 'STC', route: 'speed', no: 'II', title: 'Speed', sci: 'Rate of temperature change', unit: '°C/decade', natural: '0.00',
    read: 'The disc slides right of the dashed zero as warming speeds up, left if the world cools. Each faint step is 0.1 °C per decade.' },
  { id: 'UWI', route: 'unusualness', no: 'III', title: 'Unusualness', sci: 'Unusual weather index', unit: 'times as many heat records', natural: '×1',
    read: 'The wave grows from the dashed ×1 of a stable climate. Faint lines mark ×2 to ×10.' },
]

const LONGEST = METRICS.reduce((a, m) => (`Explore ${m.title.toLowerCase()}`.length > a.length ? `Explore ${m.title.toLowerCase()}` : a), '')

// One metric module. Rows (heading, chart, figure, key, info, link) sit on a shared grid, so across a row
// of modules every row lines up: titles from the top, charts centred, figures the same distance below.
export function MetricModule({ id, t, intro, delay = 0, explore = true, Heading = 'h3' }) {
  const m = METRICS.find((x) => x.id === id)
  const p = valueAt(id, t)
  const Chart = CHART[id]
  const [open, setOpen] = useState(false)
  const infoId = useId()
  const num = formatValue(p.value, id)
  return (
    <article className={`metric ${id.toLowerCase()}`} style={{ '--c': COLOR[id] }}>
      <div className="metric-head">
        <Heading>{m.title}</Heading>
        <span className="lbl">{m.sci}</span>
      </div>
      <div className="metric-fig"><Chart value={p.value} intro={intro} delay={delay} /></div>
      <div className="metric-num">
        <span className="big">{intro && p.value !== null ? <Roll text={num} delay={delay + 0.2} /> : num}</span>
        <span className="mono">{m.unit}<br />{periodLabel(p)}</span>
      </div>
      <div className="metric-key">
        <Legend id={id} labels={[fixed[`card_${id}_legend1`], fixed[`card_${id}_legend2`]]} />
        <button type="button" className="info" aria-expanded={open} aria-controls={infoId} onClick={() => setOpen(!open)}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.2" /><rect x="7.3" y="7" width="1.4" height="5" fill="currentColor" /><circle cx="8" cy="4.7" r=".9" fill="currentColor" /></svg>
          <span>{open ? 'Hide' : 'How to read'}</span>
        </button>
      </div>
      <div className="metric-info" id={infoId} hidden={!open}>
        <p>{fixed[`${id}_short_description`]} {m.read} Natural state: {m.natural}.</p>
      </div>
      {explore ? (
        <div className="metric-go">
          <a className="more uni" href={`#${m.route}`}>
            <span>Explore {m.title.toLowerCase()} →</span>
            <span aria-hidden="true" className="sizer">{LONGEST} →</span>
          </a>
        </div>
      ) : <div className="metric-go" />}
    </article>
  )
}
