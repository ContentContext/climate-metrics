// Data layer. The JSON files are exactly as shipped on climatedash.org.
// Each series' first row is a header row from the original spreadsheet export and is skipped.
// Calculations follow the original utils/values.js, so every figure matches the live site.
import EEI_Global from '../data/EEI_Global.json'
import STC_Global from '../data/STC_Global.json'
import UWI_Global from '../data/UWI_Global.json'
import STC_Australia from '../data/STC_Australia.json'
import STC_East_Asia from '../data/STC_East-Asia.json'
import STC_Europe from '../data/STC_Europe.json'
import STC_Russia from '../data/STC_Russia.json'
import STC_USA from '../data/STC_USA.json'
import UWI_Australia from '../data/UWI_Australia.json'
import UWI_East_Asia from '../data/UWI_East-Asia.json'
import UWI_Europe from '../data/UWI_Europe.json'
import UWI_Russia from '../data/UWI_Russia.json'
import UWI_USA from '../data/UWI_USA.json'

const clean = (rows) => rows.slice(1).filter((r) => r && r.value !== undefined && r.value !== '')

export const SERIES = {
  EEI: { Global: clean(EEI_Global) },
  STC: {
    Global: clean(STC_Global),
    Australia: clean(STC_Australia),
    'East Asia': clean(STC_East_Asia),
    Europe: clean(STC_Europe),
    Russia: clean(STC_Russia),
    USA: clean(STC_USA),
  },
  UWI: {
    Global: clean(UWI_Global),
    Australia: clean(UWI_Australia),
    'East Asia': clean(UWI_East_Asia),
    Europe: clean(UWI_Europe),
    Russia: clean(UWI_Russia),
    USA: clean(UWI_USA),
  },
}

export const REGIONS = ['Global', 'Australia', 'East Asia', 'Europe', 'Russia', 'USA']

const round = (v, d) => Math.round(parseFloat(v) * 10 ** d) / 10 ** d
export const decimals = (id) => (id === 'UWI' ? 1 : 2)
export const fmt = (v, id) => (v === null || v === undefined || isNaN(v) ? null : round(v, decimals(id)))

// last row with a value, ordered by year then month
const latestRow = (rows) =>
  rows.reduce((a, b) => (+b.year > +a.year || (+b.year === +a.year && +(b.month || 0) >= +(a.month || 0)) ? b : a))

const lastOfYear = (rows, year) => {
  const inYear = rows.filter((r) => +r.year === +year)
  return inYear.length ? latestRow(inYear) : null
}

export function latest(id, region = 'Global') {
  const r = latestRow(SERIES[id][region])
  return { value: fmt(r.value, id), total: r.total !== undefined ? fmt(r.total, id) : null, year: +r.year, month: r.month ? +r.month : null }
}

export function valueForYear(id, year, region = 'Global') {
  const r = lastOfYear(SERIES[id][region], year)
  return r ? fmt(r.value, id) : null
}

export function regionsLatest(id) {
  return REGIONS.map((region) => ({ region, ...latest(id, region) }))
}

export function regionsForYear(id, year) {
  return REGIONS.map((region) => {
    const r = lastOfYear(SERIES[id][region], year)
    return { region, value: r ? fmt(r.value, id) : null, total: r && r.total !== undefined ? fmt(r.total, id) : null }
  })
}

// one value per year (the last month of each year), most recent n years
export function yearly(id, n = 40, region = 'Global') {
  const years = [...new Set(SERIES[id][region].map((r) => +r.year))].sort((a, b) => a - b)
  return years.slice(-n).map((y) => ({ year: y, value: valueForYear(id, y, region) })).filter((d) => d.value !== null)
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const monthName = (m) => MONTHS[m - 1]

export const SOURCES = {
  EEI: { name: 'NASA / NOAA CERES satellite data', url: 'https://ceres.larc.nasa.gov/data/', note: '10-year average' },
  STC: { name: 'Berkeley Earth temperature datasets', url: 'https://berkeleyearth.org/data/', note: '10-year average' },
  UWI: { name: 'NOAA weather station data; analysis by Dr Selma Guerreiro (Newcastle University) and Chris Parker (WSP)', url: null, note: 'yearly' },
}

export function asOf(id) {
  const l = latest(id)
  return l.month ? `${monthName(l.month)} ${l.year}` : `${l.year}`
}

export const signed = (v, id) => (id === 'UWI' ? `×${v}` : v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2))

// ---------- time-based lookup for the scrubber ----------
// t is a fractional year (2026.5 = July 2026). Monthly series (EEI, STC) use the month t falls in;
// the yearly series (UWI) uses the year. Before a series starts the value is null (shown as "no data").
const INDEX = {}
function index(id, region) {
  const key = `${id}|${region}`
  if (INDEX[key]) return INDEX[key]
  const rows = SERIES[id][region]
  const monthly = rows[0].month !== undefined
  const map = new Map()
  for (const r of rows) map.set(monthly ? +r.year * 12 + (+r.month - 1) : +r.year, r)
  const keys = [...map.keys()].sort((a, b) => a - b)
  return (INDEX[key] = { monthly, map, first: keys[0], last: keys[keys.length - 1] })
}

export function valueAt(id, t, region = 'Global') {
  const ix = index(id, region)
  let k = ix.monthly ? Math.floor(t * 12 + 1e-6) : Math.floor(t + 1e-6)
  if (k < ix.first) return { value: null, year: null, month: null }
  const beyond = k > ix.last
  if (beyond) k = ix.last
  for (let back = 0; back < 3 && !ix.map.has(k); back++) k--
  const r = ix.map.get(k)
  if (!r) return { value: null, year: null, month: null }
  return { value: fmt(r.value, id), total: r.total !== undefined ? fmt(r.total, id) : null, year: +r.year, month: r.month ? +r.month : null, latest: beyond }
}

// first and last points in fractional years
export function span(id, region = 'Global') {
  const ix = index(id, region)
  const toT = (k) => (ix.monthly ? k / 12 : k)
  return { start: toT(ix.first), end: toT(ix.last) }
}

export const periodLabel = (p) =>
  p.year === null ? 'no data' : `${p.month ? `${monthName(p.month).slice(0, 3)} ${p.year}` : p.year}${p.latest ? ' · latest' : ''}`
export const formatValue = (v, id) => (v === null ? '—' : signed(v, id))

// The span in which all three metrics have data (imbalance starts Feb 2010). The site compares them
// only over this span; the longer speed (1900–) and unusualness (1972–) records are in the CSV downloads.
export function commonSpan() {
  const e = span('EEI'), s = span('STC'), u = span('UWI')
  return { start: Math.max(e.start, s.start, u.start), end: Math.max(e.end, s.end) + 1 / 12 - 1e-6 }
}
export function tLabel(t) {
  const k = Math.floor(t * 12 + 1e-6)
  return `${monthName((k % 12) + 1).slice(0, 3)} ${Math.floor(k / 12)}`
}
