import { wavePath } from '../charts/Charts'

const anim = (name, delay) => ({ animationName: name, animationDelay: `${delay}s` })

// Sentence glyphs in the original treatment: coloured rounded square, natural mark in 50% white,
// today's mark in full white.
export function Glyph({ id, size = 36, delay = 0 }) {
  const common = { viewBox: '0 0 27 27', width: size, height: size, 'aria-hidden': true, style: { display: 'inline-block', verticalAlign: '-6px' } }
  if (id === 'EEI')
    return (
      <svg {...common}>
        <rect width="27" height="27" rx="4" fill="var(--eei)" />
        <rect x="10.1" y="4" width="2.45" height="19" fill="#fff" fillOpacity=".5" />
        <rect x="10.1" y="4" width="2.47" height="19.1" fill="#fff" className="mv"
          style={{ transformBox: 'view-box', transformOrigin: '11.3px 23px', '--a': '25deg', transform: 'rotate(25deg)', ...anim('rot', delay) }} />
      </svg>
    )
  if (id === 'STC')
    return (
      <svg {...common}>
        <rect width="27" height="27" rx="4" fill="var(--stc)" />
        <circle cx="10.5" cy="13.5" r="4.5" fill="#fff" fillOpacity=".5" />
        <circle cx="10.5" cy="13.5" r="4.5" fill="#fff" className="mv" style={{ '--d': '7px', transform: 'translateX(7px)', ...anim('slide', delay) }} />
      </svg>
    )
  return (
    <svg {...common}>
      <rect width="27" height="27" rx="4" fill="var(--uwi)" />
      <path d="M24 13C22.8 13 21.7 13.3 20.5 14C18.2 15.3 15.8 15.3 13.5 14C11.2 12.7 8.8 12.7 6.5 14C5.3 14.7 4.2 15 3 15" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      <path d="M24 9C22.8 9 21.7 10.7 20.5 14C18.2 20.7 15.8 20.7 13.5 14C11.2 7.3 8.8 7.3 6.5 14C5.3 17.3 4.2 19 3 19" stroke="#fff" strokeWidth="2" fill="none" className="mv"
        style={{ transformBox: 'view-box', transformOrigin: '13.5px 14px', '--s0': 0.3, ...anim('amp', delay) }} />
    </svg>
  )
}

// Shape keys: bar, disc, wave. They identify each metric without relying on colour.
export function Shape({ id, ink = false }) {
  if (id === 'EEI')
    return (
      <svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-2px' }}>
        <rect x="3.5" y="1" width="5" height="18" fill={ink ? 'var(--ink)' : 'var(--eei)'} transform="rotate(20 6 19)" />
      </svg>
    )
  if (id === 'STC')
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-2px' }}>
        <circle cx="9" cy="9" r="7.5" fill={ink ? 'var(--ink)' : 'var(--stc)'} />
      </svg>
    )
  const p = wavePath(4.5, 1, 21, 7, 1.5, 24)
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: 0 }}>
      <path d={p} fill="none" stroke={ink ? 'var(--ink)' : 'var(--uwi)'} strokeWidth="2.2" />
    </svg>
  )
}

// Digits roll from 0 to their value; the final state is the base style.
export function Roll({ text, delay = 0 }) {
  return (
    <span aria-label={text} role="text" style={{ display: 'inline-block', lineHeight: '1em', whiteSpace: 'nowrap' }}>
      {[...text].map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden="true" style={{ display: 'inline-block', height: '1em', overflow: 'hidden', verticalAlign: 'top' }}>
            <span className="mv" style={{ display: 'block', lineHeight: '1em', '--y': `-${ch}em`, transform: `translateY(-${ch}em)`, animationDuration: '.7s', ...anim('roll', delay + i * 0.06) }}>
              {'0123456789'.split('').map((d) => (
                <span key={d} style={{ display: 'block' }}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden="true">{ch}</span>
        )
      )}
    </span>
  )
}

export const COLOR = { EEI: 'var(--eei)', STC: 'var(--stc)', UWI: 'var(--uwi)' }
