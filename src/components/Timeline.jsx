import { useEffect, useRef, useState, useCallback } from 'react'

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Time state shared by a set of charts.
//  - play: moves smoothly through real months/years and pauses briefly on each tick (decade)
//  - stop: freezes, and the range input can then be scrubbed by hand (mouse, touch or arrow keys)
//  - touched: true once the visitor has played or scrubbed, which turns off the intro animations
export function useTimeline({ start, end, ticks, duration = 14, hold = 0.7 }) {
  const [t, setT] = useState(end)
  const [playing, setPlaying] = useState(false)
  const [touched, setTouched] = useState(false)
  const raf = useRef(0)
  const st = useRef({ t: end, holdUntil: 0, last: 0 })

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current)
    setPlaying(false)
  }, [])

  const play = useCallback(() => {
    setTouched(true)
    let cur = st.current.t >= end - 1e-3 ? start : st.current.t
    st.current = { t: cur, holdUntil: 0, last: 0 }
    setT(cur)
    setPlaying(true)
    const rate = (end - start) / duration
    const stepMode = reduced()
    const tickList = ticks.map((k) => k.t).filter((x) => x > cur + 1e-6).concat(end)
    let nextTick = 0
    const frame = (now) => {
      const s = st.current
      if (!s.last) s.last = now
      const dt = (now - s.last) / 1000
      s.last = now
      if (now < s.holdUntil) {
        raf.current = requestAnimationFrame(frame)
        return
      }
      const target = tickList[nextTick]
      let nt = stepMode ? target : s.t + rate * dt
      if (nt >= target - 1e-6) {
        nt = target
        nextTick++
        s.holdUntil = now + (stepMode ? 1200 : hold * 1000)
      }
      s.t = nt
      setT(nt)
      if (nextTick >= tickList.length) {
        setPlaying(false)
        return
      }
      raf.current = requestAnimationFrame(frame)
    }
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(frame)
  }, [start, end, ticks, duration, hold])

  const scrub = useCallback((v) => {
    cancelAnimationFrame(raf.current)
    setPlaying(false)
    setTouched(true)
    st.current.t = v
    setT(v)
  }, [])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  return { t, playing, touched, play, stop, scrub, start, end, ticks }
}

// Readout: "Sep 2026" is stacked as Sep over 2026; a lone year or "Latest" sits on one line.
function Readout({ text }) {
  const m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(text)
  return (
    <output className="readout" aria-live="off">
      {m ? (<><span>{m[1]}</span><span>{m[2]}</span></>) : <span>{text}</span>}
    </output>
  )
}

// placement: 'side' puts the date in a fixed-width slot to the right; 'below' centres it under the timeline
export function Scrubber({ tl, label = 'Year', readout, placement = 'side' }) {
  const { t, playing, play, stop, scrub, start, end, ticks } = tl
  const pct = (x) => `${((x - start) / (end - start)) * 100}%`
  return (
    <div className={`scrubber ${placement}`}>
      <button type="button" className="play" onClick={playing ? stop : play} aria-label={playing ? 'Stop' : 'Play through the years'}>
        {playing ? (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="1" y="1" width="10" height="10" fill="currentColor" /></svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 0.5 L11.5 6 L2 11.5 Z" fill="currentColor" /></svg>
        )}
        <span>{playing ? 'Stop' : 'Play'}</span>
      </button>
      <div className="track">
        <div className="rail" aria-hidden="true">
          <div className="fill" style={{ width: pct(t) }} />
          {ticks.map((k) => <i key={k.t} style={{ left: pct(k.t) }} />)}
        </div>
        <input type="range" min={start} max={end} step={1 / 12} value={t}
          onChange={(e) => scrub(+e.target.value)} aria-label={label} aria-valuetext={readout} />
        <div className="ticks" aria-hidden="true">
          {ticks.map((k) => (
            <button key={k.t} type="button" tabIndex={-1} style={{ left: pct(k.t) }} onClick={() => scrub(k.t)}>{k.label}</button>
          ))}
        </div>
      </div>
      <Readout text={readout} />
    </div>
  )
}

// Decade ticks between two fractional years, plus a final "Now" (or a custom last label)
export function decadeTicks(start, end, { every = 10, lastLabel = 'Now', first = true } = {}) {
  const out = []
  if (first) out.push({ t: start, label: String(Math.floor(start)), minor: false })
  for (let y = Math.ceil(start / every) * every; y < end - 1; y += every) if (y > start + 1) out.push({ t: y, label: String(y) })
  out.push({ t: end, label: lastLabel })
  return out
}
