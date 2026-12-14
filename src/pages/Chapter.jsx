import ReactMarkdown from 'react-markdown'
import EEI_content from '../data/EEI_content.json'
import STC_content from '../data/STC_content.json'
import UWI_content from '../data/UWI_content.json'
import { latest, asOf, signed, commonSpan, span, tLabel } from '../lib/data'
import { useInView } from '../lib/hooks'
import { Roll, COLOR } from '../components/Bits'
import { Decades, RegionsSpeed, RegionsUnusual, YearsAnim } from '../components/Viz'
import { MetricModule, METRICS } from '../components/Metric'
import { useTimeline, Scrubber } from '../components/Timeline'
import { COMMON_TICKS } from './Overview'

const CONTENT = { EEI: EEI_content, STC: STC_content, UWI: UWI_content }
const IMAGE = {
  EEI: { src: './images/backlit.jpg', credit: 'NASA / Artemis II, art002e000193', caption: 'Earth’s night side, rimmed by sunlight.' },
  STC: { src: './images/lit.jpg', credit: 'NASA / Artemis II, art002e023506', caption: 'Earth lit against the blackness of space.' },
  UWI: { src: './images/half.jpg', credit: 'NASA / Artemis II, art002e000190', caption: 'Weather systems over the ocean, seen from Orion.' },
}

function Dataviz({ type }) {
  const [base, year] = type.split(':')
  if (base === 'DECADES') return <Decades />
  if (base === 'REGIONS' && year) return <RegionsUnusual year={+year} />
  if (base === 'REGIONS') return <RegionsSpeed />
  if (base === 'YEARS') return <YearsAnim n={40} />
  return null
}

export function Chapter({ id, route }) {
  const m = METRICS.find((x) => x.id === id)
  const next = METRICS[(METRICS.indexOf(m) + 1) % METRICS.length]
  const rows = CONTENT[id].filter((r) => r && r.type && r.type !== 'TYPE' && r.type !== 'title')
  const l = latest(id)
  const c = commonSpan()
  // ends at this metric's last data point, so the readout never shows a date the data doesn't have
  const own = span(id)
  const end = id === 'UWI' ? own.end : own.end + 1 / 12 - 1e-6
  const tl = useTimeline({ start: c.start, end, ticks: [{ t: c.start, label: '2010' }, { t: 2018, label: '2018' }, { t: end, label: 'Latest' }], duration: 12 })
  const readout = id === 'UWI' ? String(Math.floor(tl.t + 1e-6)) : tLabel(tl.t)
  const img = IMAGE[id]
  const [heroRef, heroCls] = useInView({ threshold: 0.1 })
  const [asideRef, asideCls] = useInView({ threshold: 0.1 })
  let firstSubtitle = true
  return (
    <>
      <header className="chapter-hero" style={{ '--c': COLOR[id] }}>
        <img src={img.src} alt="" style={{ left: '30%', width: '70%' }} />
        <div className="shade" />
        <div ref={heroRef} className={`wrap ${heroCls}`}>
          <div className="chapter-title">
            <span className="num">{m.no}. {m.sci}</span>
            <h1 style={{ color: COLOR[id] }}>{m.title}</h1>
            <p style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginTop: 10 }}>
              <span className="big" style={{ fontSize: 'clamp(56px,6vw,84px)', lineHeight: 0.9 }}><Roll text={signed(l.value, id)} delay={0.3} /></span>
              <span className="mono" style={{ fontSize: 13, color: 'var(--on-night-muted)', lineHeight: 1.5 }}>{m.unit}<br />{asOf(id)}</span>
            </p>
          </div>
          <span className="lbl" style={{ color: '#8c9199', alignSelf: 'flex-end' }}>{img.caption} {img.credit}</span>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="wrap">
        <div className="chapter" style={{ '--c': COLOR[id] }}>
          <aside ref={asideRef} className={asideCls} aria-label={`${m.title} over time`}>
            <div className="metrics solo">
              <MetricModule id={id} t={tl.t} intro={!tl.touched} explore={false} Heading="h2" />
            </div>
            <Scrubber tl={tl} label={`Date shown for ${m.title.toLowerCase()}`} readout={readout} placement="below" />
            <a className="next" href={`#${next.route}`}>
              <span className="lbl">Next</span>
              <span>{next.no}. {next.title} →</span>
            </a>
          </aside>

          <article className="prose" style={{ '--c': COLOR[id] }}>
            {rows.map((r, i) => {
              if (r.type === 'subtitle') {
                const lead = firstSubtitle
                firstSubtitle = false
                return <h2 key={i} className={lead ? 'lead' : ''}>{r.content}</h2>
              }
              if (r.type === 'text') return <ReactMarkdown key={i}>{r.content}</ReactMarkdown>
              if (r.type === 'dataviz') return <Dataviz key={i} type={r.content} />
              return null
            })}

          </article>
        </div>
      </main>
    </>
  )
}
