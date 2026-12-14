import { useEffect, useRef, useState } from 'react'

// Adds the "inview" class once the element first scrolls into view, which starts its CSS animations.
export function useInView(options = { threshold: 0.25 }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) return setSeen(true)
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true)
        io.disconnect()
      }
    }, options)
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen ? 'inview' : '']
}

// Minimal hash router: #imbalance, #speed … (plain names keep links shareable and work on GitHub Pages)
export function useRoute() {
  const PAGES = ['overview', 'imbalance', 'speed', 'unusualness', 'regions', 'method', 'about']
  const read = () => {
    const h = (window.location.hash || '#').slice(1)
    return PAGES.includes(h) ? h : null
  }
  const [route, setRoute] = useState(() => read() || 'overview')
  useEffect(() => {
    const on = () => {
      const r = read()
      if (r) {
        setRoute(r)
        window.scrollTo(0, 0)
      } else {
        // an in-page anchor such as #metrics
        const el = document.getElementById(window.location.hash.slice(1))
        if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      }
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
