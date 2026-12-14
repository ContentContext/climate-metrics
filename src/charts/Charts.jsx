// The three primary graphics. Mechanics are kept from the original climatedash.org charts:
//  Imbalance – a bar rotated 22.5° per watt/m² from a dashed vertical (balance), with a step every 0.2
//  Speed     – a disc slid along a -0.6…+0.6 axis from a dashed disc at 0, with a step every 0.1
//  Unusual   – a sine wave whose amplitude scales from ×1 (dashed) to ×10, with scale lines ×2…×10
// All three share one viewBox (280 × 230) and scale to the width of their container, so they stay
// in proportion with each other at every screen size. Colour is only on the data mark; structure is ink.
// The final state is the base style: with `intro` the mark animates in from natural on first view;
// without it (while playing or scrubbing) it just follows the value.

const f = (x) => Math.round(x * 10) / 10
const INK = 'var(--ink)'
const SOFT = 'var(--soft)'
const MUTED = 'var(--muted)'
const VB = '0 0 280 230'

export function wavePath(A, x0 = 12, x1 = 228, cy = 112, periods = 2.5, n = 60) {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n
    const y = cy - A * Math.sin((2 * Math.PI * periods * i) / n)
    pts.push(`${f(x)},${f(y)}`)
  }
  return 'M' + pts.join(' L')
}
export const amp = (v) => Math.max(0.6, 5 + ((v - 1) * 75) / 9)

const anim = (intro, name, delay) => (intro ? { animationName: name, animationDelay: `${delay}s` } : {})
const cls = (intro) => (intro ? 'mv' : undefined)

function NoData({ text }) {
  return <text x="140" y="214" textAnchor="middle" fontSize="12" fill={MUTED} fontFamily="var(--mono)">{text}</text>
}

export function ImbalanceChart({ value, intro = true, delay = 0, label }) {
  const cx = 120, py = 196, L = 150, bw = 3
  const x0 = cx - bw / 2, y0 = py - L
  const has = value !== null && value !== undefined
  const ang = has ? (value / 2) * 45 : 0
  const steps = has ? Math.max(0, Math.floor(value / 0.2 + 1e-9)) : 0
  return (
    <svg viewBox={VB} className="chart" role="img"
      aria-label={label || (has ? `Earth’s energy imbalance ${value > 0 ? '+' : ''}${value} watt per square metre; natural balance is 0.` : 'No imbalance data for this date.')}>
      <g transform="translate(20 0)">
        {[-2, -1, 0, 1, 2].map((v) => {
          const a = (v * 22.5 * Math.PI) / 180
          return (
            <g key={v}>
              <line x1={cx} y1={py} x2={f(cx + Math.sin(a) * (L + 4))} y2={f(py - Math.cos(a) * (L + 4))} stroke={SOFT} />
              <text x={f(cx + Math.sin(a) * (L + 20))} y={f(py - Math.cos(a) * (L + 20) + 4)} textAnchor="middle" fontSize="11" fill={MUTED} fontFamily="var(--mono)">{(v > 0 ? '+' : '') + v}</text>
            </g>
          )
        })}
        <rect x={x0} y={y0} width={bw} height={L} fill="none" stroke={INK} strokeDasharray="3 3" />
        {Array.from({ length: steps }, (_, i) => (
          <rect key={i} x={x0} y={y0} width={bw} height={L} fill="var(--eei)" className={cls(intro)}
            style={{ transformBox: 'view-box', transformOrigin: `${cx}px ${py}px`, transform: `rotate(${((i + 1) * 0.2 * 45) / 2}deg)`, '--o': 0.2, opacity: 0.2, ...anim(intro, 'ghost', delay + 0.15 + i * 0.1) }} />
        ))}
        {has && (
          <rect x={x0} y={y0} width={bw} height={L} fill="var(--eei)" className={cls(intro)}
            style={{ transformBox: 'view-box', transformOrigin: `${cx}px ${py}px`, '--a': `${f(ang)}deg`, transform: `rotate(${f(ang)}deg)`, ...anim(intro, 'rot', delay) }} />
        )}
        <circle cx={cx} cy={py} r="3" fill={has ? 'var(--eei)' : INK} />
      </g>
      {!has && <NoData text="No satellite record before 2010" />}
    </svg>
  )
}

export function SpeedChart({ value, intro = true, delay = 0, label }) {
  const cy = 112, r = 24
  const X = (v) => 120 + v * 150
  const has = value !== null && value !== undefined
  const steps = has ? Math.floor(Math.abs(value) / 0.1 + 1e-9) : 0
  const dir = has && value < 0 ? -1 : 1
  const d = has ? Math.max(-0.75, Math.min(0.75, value)) * 150 : 0
  return (
    <svg viewBox={VB} className="chart" role="img"
      aria-label={label || (has ? `Speed of temperature change ${value > 0 ? '+' : ''}${value} °C per decade; natural state is 0.` : 'No temperature data for this date.')}>
      <g transform="translate(20 0)">
        {[-0.6, -0.3, 0, 0.3, 0.6].map((v) => (
          <g key={v}>
            <line x1={X(v)} y1="44" x2={X(v)} y2="180" stroke={SOFT} />
            <text x={X(v)} y="200" textAnchor="middle" fontSize="11" fill={MUTED} fontFamily="var(--mono)">{v > 0 ? `+${v}` : v === 0 ? '0' : v}</text>
          </g>
        ))}
        <circle cx="120" cy={cy} r={r} fill="none" stroke={INK} strokeDasharray="3 3" />
        {Array.from({ length: steps }, (_, i) => (
          <circle key={i} cx={X(dir * (i + 1) * 0.1)} cy={cy} r={r} fill="var(--stc)" className={cls(intro)}
            style={{ '--o': 0.2, opacity: 0.2, ...anim(intro, 'ghost', delay + 0.15 + i * 0.12) }} />
        ))}
        {has && (
          <circle cx="120" cy={cy} r={r} fill="var(--stc)" className={cls(intro)}
            style={{ '--d': `${f(d)}px`, transform: `translateX(${f(d)}px)`, ...anim(intro, 'slide', delay) }} />
        )}
      </g>
      {!has && <NoData text="No data for this date" />}
    </svg>
  )
}

export function WaveChart({ value, intro = true, delay = 0, label }) {
  const cy = 112
  const has = value !== null && value !== undefined
  const A = has ? amp(value) : amp(1)
  const p = wavePath(A)
  const reached = has ? Math.floor(value) : 1
  return (
    <svg viewBox={VB} className="chart" role="img"
      aria-label={label || (has ? `Unusual weather index ×${value}: record-breaking heat is ${value} times as frequent as in a stable climate (×1).` : 'No index data for this date.')}>
      <g transform="translate(18 0)">
        <line x1="12" y1={f(cy - amp(10))} x2="228" y2={f(cy - amp(10))} stroke={SOFT} />
        <line x1="12" y1={f(cy + amp(10))} x2="228" y2={f(cy + amp(10))} stroke={SOFT} />
        <text x="234" y={f(cy - amp(10) + 4)} fontSize="11" fill={MUTED} fontFamily="var(--mono)">10</text>
        <text x="234" y={cy + 4} fontSize="11" fill={MUTED} fontFamily="var(--mono)">1</text>
        {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => {
          const o = v <= Math.max(2, reached) ? 0.2 : 0.08
          return <path key={v} d={wavePath(amp(v))} fill="none" stroke={INK} strokeWidth="1" className={cls(intro)}
            style={{ '--o': o, opacity: o, ...anim(intro, 'ghost', delay + v * 0.05) }} />
        })}
        <path d={wavePath(amp(1))} fill="none" stroke={INK} strokeWidth="1.2" strokeDasharray="3 3" />
        {has && (
          <path d={p} fill="none" stroke="var(--uwi)" strokeWidth="3" strokeLinecap="square" strokeLinejoin="round" className={cls(intro)}
            style={{ transformBox: 'view-box', transformOrigin: `120px ${cy}px`, '--s0': f(amp(1) / A) || 1, ...anim(intro, 'amp', delay) }} />
        )}
      </g>
      {!has && <NoData text="No data for this date" />}
    </svg>
  )
}

// ---------- keys, as on the original cards: Current (filled) and Natural (dashed) ----------
export function LegendIcon({ id, type }) {
  const cur = type === 'current'
  const c = { EEI: 'var(--eei)', STC: 'var(--stc)', UWI: 'var(--uwi)' }[id]
  if (id === 'EEI')
    return <svg width="14" height="9" viewBox="0 0 14 9" aria-hidden="true"><rect x=".75" y=".75" width="12.5" height="7.5" fill={cur ? c : 'none'} stroke={cur ? 'none' : INK} strokeWidth="1.2" strokeDasharray={cur ? undefined : '2 1.5'} /></svg>
  if (id === 'STC')
    return <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><circle cx="6.5" cy="6.5" r="5.6" fill={cur ? c : 'none'} stroke={cur ? 'none' : INK} strokeWidth="1.2" strokeDasharray={cur ? undefined : '2 1.5'} /></svg>
  return <svg width="20" height="6" viewBox="0 0 20 6" aria-hidden="true"><line x1="0" y1="3" x2="20" y2="3" stroke={cur ? c : INK} strokeWidth={cur ? 4 : 1.4} strokeDasharray={cur ? undefined : '2 1.5'} /></svg>
}

export function Legend({ id, labels = ['Current', 'Natural'] }) {
  return (
    <ul className="legend" aria-label="Key">
      <li><LegendIcon id={id} type="current" /> {labels[0]}</li>
      <li><LegendIcon id={id} type="natural" /> {labels[1]}</li>
    </ul>
  )
}

// ---------- small multiples ----------
// width: a number of px, or 'fluid' to fill the column while keeping the shape
const fluidProps = (width, w, h) =>
  width === 'fluid'
    ? { width: '100%', style: { display: 'block', height: 'auto', aspectRatio: `${w} / ${h}` } }
    : { width, height: (width * h) / w, style: { display: 'block' } }

export function MiniSpeed({ value, width = 120, delay = 0 }) {
  return (
    <svg viewBox="0 0 120 44" {...fluidProps(width, 120, 44)} aria-hidden="true">
      <line x1="6" y1="22" x2="114" y2="22" stroke={SOFT} />
      <line x1="60" y1="10" x2="60" y2="34" stroke={SOFT} />
      <circle cx="60" cy="22" r="9" fill="none" stroke={INK} strokeWidth=".8" strokeDasharray="2 2" />
      <circle cx="60" cy="22" r="9" fill="var(--stc)" className="mv"
        style={{ '--d': `${f(value * 60)}px`, transform: `translateX(${f(value * 60)}px)`, animationName: 'slide', animationDelay: `${delay}s` }} />
    </svg>
  )
}

export function MiniWave({ value, width = 120, delay = 0 }) {
  const A = Math.min(18, Math.max(0.6, 2 + (value - 1) * 4))
  const p = wavePath(A, 4, 116, 22, 1.5, 36)
  return (
    <svg viewBox="0 0 120 44" {...fluidProps(width, 120, 44)} aria-hidden="true">
      <path d={wavePath(2, 4, 116, 22, 1.5, 36)} fill="none" stroke={INK} strokeWidth=".8" strokeDasharray="2 2" />
      <path d={p} fill="none" stroke="var(--uwi)" strokeWidth="2.5" strokeLinecap="square" className="mv"
        style={{ transformBox: 'view-box', transformOrigin: '60px 22px', '--s0': f(2 / A), animationName: 'amp', animationDelay: `${delay}s` }} />
    </svg>
  )
}

export const CHART = { EEI: ImbalanceChart, STC: SpeedChart, UWI: WaveChart }

// Small leaning bar for tables (Imbalance is a single global measure)
export function MiniImbalance({ value, width = 44, delay = 0 }) {
  const a = (value / 2) * 45
  return (
    <svg viewBox="0 0 40 44" width={width} height={(width * 44) / 40} aria-hidden="true" style={{ display: 'block' }}>
      <rect x="18.5" y="6" width="3" height="34" fill="none" stroke={INK} strokeWidth=".6" strokeDasharray="2 2" />
      <rect x="18.5" y="6" width="3" height="34" fill="var(--eei)" className="mv"
        style={{ transformBox: 'view-box', transformOrigin: '20px 40px', '--a': `${f(a)}deg`, transform: `rotate(${f(a)}deg)`, animationName: 'rot', animationDelay: `${delay}s` }} />
    </svg>
  )
}
