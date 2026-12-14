import ReactMarkdown from 'react-markdown'
import about from '../data/about_the_metrics.json'
import fixed from '../data/fixed_content.json'
import { yearly, asOf, SOURCES, REGIONS, span, commonSpan, tLabel } from '../lib/data'
import { RegionTable } from '../components/Viz'
import { PageHead } from '../components/Layout'

export function Regions({ route }) {
  const years = yearly('UWI', 4).map((d) => d.year)
  return (
    <>
      <PageHead route={route} kicker="Around the world" title="Regions"
        intro="The planet is not warming evenly. Land warms faster than ocean, and the far north faster than the tropics. Here are six regions side by side."
        image="./images/marble.jpg" credit="NASA / Apollo 17, AS17-148-22727" />
      <main id="main" tabIndex={-1} className="wrap" style={{ paddingBlock: '56px 96px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <RegionTable years={years} />
        <p className="lbl" style={{ lineHeight: 1.6, maxWidth: '80ch' }}>
          Imbalance: 10-year average to {asOf('EEI')}. Speed: 10-year average to {asOf('STC')}; total is warming since 1850–1900. Unusualness: yearly index. Regions as in the original analysis: {REGIONS.slice(1).join(', ')}.
        </p>
      </main>
    </>
  )
}

export function Method({ route }) {
  const rows = [
    { id: 'EEI', name: 'Earth’s energy imbalance', how: 'Difference between energy arriving from the sun and energy leaving Earth, as a 10-year average.', unit: 'watt/m²', file: ['EEI_Global'] },
    { id: 'STC', name: 'Speed of temperature change', how: 'Rate of change of global and regional surface temperature, as a 10-year average. The “total” column is warming since pre-industrial times.', unit: '°C/decade', file: ['STC_Global', 'STC_Australia', 'STC_East-Asia', 'STC_Europe', 'STC_Russia', 'STC_USA'] },
    { id: 'UWI', name: 'Unusual weather index', how: 'How often high-temperature records are broken at weather stations, compared with the number expected without climate change.', unit: 'ratio (×1 = expected)', file: ['UWI_Global', 'UWI_Australia', 'UWI_East-Asia', 'UWI_Europe', 'UWI_Russia', 'UWI_USA'] },
  ]
  return (
    <>
      <PageHead route={route} kicker="Sources, definitions, downloads" title="Data & method"
        intro="Every figure on this site comes from the files below. Download them, check them, use them." image="./images/limb.jpg" credit="NASA / Artemis II, art002e023710" />
      <main id="main" tabIndex={-1} className="wrap" style={{ paddingBlock: '56px 96px', display: 'flex', flexDirection: 'column', gap: 56 }}>
        {rows.map((r) => (
          <section key={r.id} className="split" style={{ borderTop: `3px solid var(--${r.id.toLowerCase()})`, paddingTop: 22 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="serif" style={{ fontWeight: 400, fontSize: 32 }}>{r.name}</h2>
              <p style={{ maxWidth: '60ch' }}>{r.how}</p>
            </div>
            <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', margin: 0, fontSize: 15 }}>
              <dt className="lbl">Source</dt><dd style={{ margin: 0 }}>{SOURCES[r.id].url ? <a href={SOURCES[r.id].url}>{SOURCES[r.id].name}</a> : SOURCES[r.id].name}</dd>
              <dt className="lbl">Unit</dt><dd style={{ margin: 0 }}>{r.unit}</dd>
              <dt className="lbl">Record</dt><dd style={{ margin: 0 }}>{Math.floor(span(r.id).start)} to {asOf(r.id)}</dd>
              <dt className="lbl">CSV</dt>
              <dd style={{ margin: 0, display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
                {r.file.map((f) => <a key={f} href={`./data/${f}.csv`} download className="mono" style={{ fontSize: 13 }}>{f}.csv</a>)}
              </dd>
            </dl>
          </section>
        ))}
        <section className="section-rule prose">
          <h2>Why the comparisons start in 2010</h2>
          <p>The three records start at different times. Earth’s energy imbalance is measured by satellite from {tLabel(commonSpan().start)}; the speed of temperature change goes back to {Math.floor(span('STC').start)}, and the unusual weather index to {Math.floor(span('UWI').start)}. Wherever the site shows the metrics side by side, or lets you play or scrub through time, it uses only the span all three share: {tLabel(commonSpan().start)} to today. Before that, imbalance would show “no data”, so a comparison would mislead.</p>
          <p>The deeper records are real and complete. They are in the CSV downloads above, and the unusual weather chapter shows the last 40 years of its index.</p>
          <h2>Reading the numbers</h2>
          <p>Imbalance and speed are 10-year averages, so they move slowly and smooth out natural year-to-year swings such as El Niño. The unusual weather index is yearly and swings more. A missing value is shown as missing, never as zero.</p>
          {about.filter((r) => r && r.type === 'text').map((r, i) => <ReactMarkdown key={i}>{r.content}</ReactMarkdown>)}
        </section>
      </main>
    </>
  )
}

export function About({ route }) {
  return (
    <>
      <PageHead route={route} kicker="The project" title="About" image="./images/window.jpg" credit="NASA / Artemis II, art002e000191" />
      <main id="main" tabIndex={-1} className="wrap" style={{ paddingBlock: '56px 96px' }}>
        <div className="split">
          <div className="prose">
            <p className="statement" style={{ maxWidth: '30ch', marginBottom: 24 }}>New metrics, better suited to communicating the nature and scale of climate change.</p>
            <p>{fixed.footer_body}</p>
            <p>The metrics were developed through a design sprint convened by Data4Change with scientists from the UCL Climate Action Unit, in London in November 2022. The visual mechanics of the three graphics (the leaning bar, the sliding disc and the growing wave) come from that work and the original site designed by Accurat.</p>
          </div>
          <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '10px 16px', margin: 0, fontSize: 15, alignContent: 'start' }}>
            <dt className="lbl">Metrics</dt><dd style={{ margin: 0 }}>UCL Climate Action Unit</dd>
            <dt className="lbl">Unusual weather index</dt><dd style={{ margin: 0 }}>Dr Selma Guerreiro (Newcastle University), Chris Parker (WSP)</dd>
            <dt className="lbl">Design sprint</dt><dd style={{ margin: 0 }}>Data4Change</dd>
            <dt className="lbl">Original site</dt><dd style={{ margin: 0 }}>Accurat</dd>
            <dt className="lbl">Photography</dt><dd style={{ margin: 0 }}>NASA, Artemis II and Apollo 17</dd>
            <dt className="lbl">More</dt><dd style={{ margin: 0 }}><a href="https://www.ucl.ac.uk/climate-action-unit/climate-risk/climate-change-numbers">UCL project page</a></dd>
          </dl>
        </div>
      </main>
    </>
  )
}
