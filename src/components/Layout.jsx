import { UCLClimateActionUnitLOGO } from '../icons/UCLClimateActionUnitLOGO'
import { Data4ChangeLOGO } from '../icons/Data4ChangeLOGO'
import { AccuratLOGO } from '../icons/AccuratLOGO'
import { useState, useEffect } from 'react'
import fixed from '../data/fixed_content.json'

export const PAGES = [
  { id: 'overview', label: 'Overview' },
  { id: 'imbalance', label: 'Imbalance' },
  { id: 'speed', label: 'Speed' },
  { id: 'unusualness', label: 'Unusualness' },
  { id: 'regions', label: 'Regions' },
  { id: 'method', label: 'Data & method' },
  { id: 'about', label: 'About' },
]

export function Nav({ route }) {
  return (
    <nav aria-label="Main" className="nav">
      {PAGES.map((p) => (
        <a key={p.id} href={`#${p.id}`} aria-current={route === p.id ? 'page' : undefined}>
          {p.label}
        </a>
      ))}
    </nav>
  )
}

// Sticky header on every page. On narrow screens the links fold behind a Menu button.
export function SiteHeader({ route }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [route])
  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <a className="brand" href="#overview">Climate Change <em>in Numbers</em></a>
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <div id="site-nav" className={`site-nav ${open ? 'open' : ''}`}>
          <Nav route={route} />
        </div>
      </div>
    </header>
  )
}

// Dark band used by Regions, Data & method and About
export function PageHead({ route, kicker, title, intro, image, credit }) {
  return (
    <header className="chapter-hero">
      {image && <img src={image} alt="" />}
      <div className="shade" />
      <div className="wrap" style={{ minHeight: 360 }}>
        <div className="chapter-title">
          {kicker && <span className="num">{kicker}</span>}
          <h1>{title}</h1>
          {intro && <p style={{ fontSize: 19, lineHeight: 1.55, color: 'var(--on-night-muted)', maxWidth: '46ch' }}>{intro}</p>}
        </div>
        {credit && <span className="lbl" style={{ color: '#8c9199', alignSelf: 'flex-end' }}>{credit}</span>}
      </div>
    </header>
  )
}

export function Footer({ route }) {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span className="lbl">{fixed.foooter_title}</span>
            <p style={{ fontSize: 16, lineHeight: 1.65, maxWidth: '60ch', color: 'var(--on-night)' }}>{fixed.footer_body}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <dl className="credits">
              <div>
                <dt className="lbl">Project lead and metric design by</dt>
                <dd><a href="https://www.ucl.ac.uk/climate-action-unit/climate-action-unit-0" aria-label="UCL Climate Action Unit"><UCLClimateActionUnitLOGO /></a></dd>
              </div>
              <div>
                <dt className="lbl">Project workshop and design by</dt>
                <dd><a href="https://www.data4chan.ge/" aria-label="Data4Change"><Data4ChangeLOGO /></a></dd>
              </div>
              <div>
                <dt className="lbl">Project design and build in collaboration with</dt>
                <dd><a href="https://www.accurat.it/" aria-label="Accurat"><AccuratLOGO /></a></dd>
              </div>
            </dl>
            <span className="lbl" style={{ lineHeight: 1.6 }}>Earth photography: NASA (Artemis II, Apollo 17).</span>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', borderTop: '1px solid rgba(244,242,238,.2)', paddingTop: 20 }}>
          <Nav route={route} />
          <a href="https://www.ucl.ac.uk/climate-action-unit/climate-risk/climate-change-numbers" className="lbl">UCL Climate Change in Numbers project ↗</a>
        </div>
      </div>
    </footer>
  )
}
