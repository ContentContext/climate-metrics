import fixed from '../data/fixed_content.json'
import { latest, asOf, commonSpan, tLabel } from '../lib/data'

const readoutFor = (tl) => (tl.t >= tl.end - 1e-3 ? 'Latest' : tLabel(tl.t))
import { useInView } from '../lib/hooks'
import { Glyph, Roll, COLOR } from '../components/Bits'
import { MetricModule, METRICS } from '../components/Metric'
import { useTimeline, Scrubber } from '../components/Timeline'
import { YearsBars, RegionTable, lastYearBelowOne, latestUwiYear } from '../components/Viz'

export { METRICS }

export const COMMON_TICKS = (c) => [
  { t: c.start, label: '2010' },
  { t: 2018, label: '2018' },
  { t: c.end, label: 'Latest' },
]

function Hero({ route }) {
  const [ref, cls] = useInView({ threshold: 0.1 })
  const v = { EEI: latest('EEI').value, STC: latest('STC').value, UWI: latest('UWI').value }
  const str = { EEI: v.EEI.toFixed(2), STC: v.STC.toFixed(2), UWI: String(v.UWI) }
  return (
    <header className="hero">
      <img className="hero-img" src="./images/crescent.jpg" alt="" />
      <div className="hero-shade" />
      <div ref={ref} className={`wrap hero-inner ${cls}`}>
        <div />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <h1 className="visually-hidden">Climate Change in Numbers</h1>
          <p className="sentence">
            {['EEI', 'STC', 'UWI'].map((id, i) => {
              const d = 0.5 + i * 1.0
              return (
                <span key={id} className="mv" style={{ animationName: 'unblur', animationDuration: '1.3s', animationDelay: `${d - 0.4}s` }}>
                  {fixed[`summary_${id}`]}{' '}
                  <span style={{ display: 'inline-block', verticalAlign: '-2px' }}><Glyph id={id} size={36} delay={d} /></span>{' '}
                  <span className="mk big" style={{ '--mc': COLOR[id], '--md': `${d + 0.9}s`, fontWeight: 300 }}>
                    <Roll text={str[id]} delay={d + 0.2} />
                  </span>{' '}
                  {fixed[`summary_${id}_unit`]}
                </span>
              )
            })}
          </p>
          <a href="#metrics" style={{ alignSelf: 'flex-start', textDecoration: 'none', fontSize: 15, opacity: 0.85 }}>See the three metrics ↓</a>
        </div>
        <div className="hero-foot">
          <span>Earth from the Orion spacecraft on its way to the Moon, April 2026.</span>
          <span>NASA / Artemis II, art002e009166</span>
        </div>
      </div>
    </header>
  )
}

export function Overview({ route }) {
  const [ref, cls] = useInView({ threshold: 0.15 })
  const c = commonSpan()
  const tl = useTimeline({ start: c.start, end: c.end, ticks: COMMON_TICKS(c), duration: 12 })
  const since = lastYearBelowOne()
  const year = latestUwiYear()
  return (
    <>
      <Hero route={route} />
      <main id="main" tabIndex={-1}>
        <section id="metrics" aria-label="The three metrics" className="wrap" style={{ paddingBlock: '64px 72px' }}>
          <div ref={ref} className={`metrics ${cls}`}>
            {METRICS.map((m, i) => <MetricModule key={m.id} id={m.id} t={tl.t} intro={!tl.touched} delay={0.1 + i * 0.25} />)}
          </div>
          <Scrubber tl={tl} label="Date shown in all three metrics" readout={readoutFor(tl)} />
          <p className="scrubber-note">From 2010, the first year all three are measured. Each metric shows the date of its own value: the records end at different times, and unusualness is yearly (latest {year}).</p>
        </section>
        <section aria-label="Forty years of unusual weather" className="wrap" style={{ paddingBottom: 72 }}>
          <div className="section-rule" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <span className="lbl">Unusual weather index · last 40 years</span>
            <p className="statement">
              A stable climate would hover around ×1. {since && <em>It has not dipped below ×1 since {since}.</em>}
            </p>
            <YearsBars n={40} compact />
            <span className="lbl">{year} in green. Values below ×1 were normal before warming; they have not returned since {since}.</span>
          </div>
        </section>
        <section aria-label="By region" className="wrap" style={{ paddingBottom: 96 }}>
          <div className="section-rule" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <span className="lbl">By region · imbalance to {asOf('EEI')} · speed to {asOf('STC')} · unusualness {year}</span>
            <RegionTable years={[year]} />
            <a className="more" href="#regions">All regions →</a>
          </div>
        </section>
      </main>
    </>
  )
}
