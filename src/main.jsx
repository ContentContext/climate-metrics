import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css'
import { useRoute } from './lib/hooks'
import { Footer, PAGES, SiteHeader } from './components/Layout'
import { Overview } from './pages/Overview'
import { Chapter } from './pages/Chapter'
import { Regions, Method, About } from './pages/Other'

function App() {
  const route = useRoute()
  useEffect(() => {
    const p = PAGES.find((x) => x.id === route)
    document.title = route === 'overview' ? 'Climate Change in Numbers' : `${p.label} · Climate Change in Numbers`
  }, [route])
  const page =
    route === 'imbalance' ? <Chapter key="EEI" id="EEI" route={route} /> :
    route === 'speed' ? <Chapter key="STC" id="STC" route={route} /> :
    route === 'unusualness' ? <Chapter key="UWI" id="UWI" route={route} /> :
    route === 'regions' ? <Regions route={route} /> :
    route === 'method' ? <Method route={route} /> :
    route === 'about' ? <About route={route} /> :
    <Overview route={route} />
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus?.(); document.getElementById('main')?.scrollIntoView() }}>Skip to content</a>
      <SiteHeader route={route} />
      {page}
      <Footer route={route} />
    </>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
