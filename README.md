# Climate Change in Numbers

A redesign of [climatedash.org](https://www.climatedash.org/) as a microsite, built from style board 7 (Ledger, refined + colour). This is v4. A 1:1 rebuild of the original site and the earlier versions (v2, v3) are kept outside this repository.

**What changed in v4**
- **Lines and charts:** metric rules are 3 px (half of before). The Imbalance bar and the Unusualness line are 3 px.
- **Navigation:** a sticky header on every page; on phones the links fold behind a Menu button.
- **Hero:** the date line is removed.
- **Scrubber, one style everywhere:** no outline around Play, which sits in line with the timeline. The date is small and stacked (month over year) in a fixed-width slot, so the timeline never changes length. In the chapter side column the date is centred under the timeline, and "Next" sits above the next metric's name.
- **Region table:** one shared table on the overview and the Regions page, with fixed columns. Every cell is a graphic followed by a value in a fixed-width slot, so values line up. On the overview it now sits below the 40-year chart instead of beside it.
- **Small multiples:** unusualness by region is always 3 + 3 (2 columns on narrow screens), with waves filling their column.
- **Icons:** removed from titles and table headers.
- **"View as table":** removed from view; the same tables remain for screen readers.
- **Chapter side column:** compacted, so module, scrubber and Next stay on screen while reading.

**What changed in v3**
- Unusualness is now green `#4E9A06`, which shows clearly on paper (3.1:1) and on the night hero (5.7:1); lime was 1.2:1 on paper. Its sentence glyph now uses white marks like the other two.
- No date is ever shown that the data doesn't have. Each chapter's scrubber ends at that metric's own last data point (Imbalance: August 2026). On the overview, the end of the shared bar reads "Latest", and any tile showing its most recent value because its record ends earlier is marked "· latest".

## What it is

A seven-page microsite (hash routes, so links can be shared and it runs on GitHub Pages):

| Route | Page |
|---|---|
| `#overview` | Artemis II crescent hero with the opening sentence (lines un-blur, glyphs move, digits roll, coloured underline draws), the three metrics, a 40-year unusualness chart and a region table |
| `#imbalance` `#speed` `#unusualness` | Chapters I–III: the original explainer copy, a sticky "today" panel (chart, source, date, CSV), and restyled small multiples |
| `#regions` | All six regions: speed, total warming and four years of unusualness |
| `#method` | Sources, units, "data to" dates and CSV downloads for every series |
| `#about` | Project background and credits |

## Design (board 7)

- **Colour on the marks, not the cards.** Purple `#A82CC9` = Imbalance, cobalt `#2442FF` = Speed, green `#4E9A06` = Unusualness. All three clear 3:1 on paper and on the night hero. The wave has no outline and square ends, as in the original. Every chart also has an equivalent data table that is hidden on screen but read by screen readers.
- **Shapes identify metrics** (bar, disc, wave) so colour is never the only cue.
- **Rules:** 3 px in the metric colour opens a metric; 1 px ink opens any other section. Nothing is boxed.
- **Type:** Newsreader (words), IBM Plex Sans Light (big figures, tabular), IBM Plex Mono (labels). Fonts are self-hosted with @fontsource, so no Google Fonts requests.
- **Motion:** each element plays once as it scrolls into view. With `prefers-reduced-motion`, nothing animates and every chart simply shows today's value (the final state is the base style).

Tokens are CSS custom properties at the top of `src/styles.css`.

## Time: play, stop and scrub

The three metrics on the overview, and the metric module at the top of each chapter, share a scrubber (`src/components/Timeline.jsx`).

- It moves through **real data**: monthly for imbalance and speed, yearly for unusualness, which holds each year's value. Nothing is interpolated.
- It covers only the span where all three metrics have data: **Feb 2010 to today**. Imbalance satellite data starts in 2010, so earlier dates would leave it empty. The deeper records (speed from 1900, unusualness from 1972) are in the CSV downloads, and the Data & method page explains this.
- **Play** runs through the span and pauses on 2010, 2018 and Now, the three moments from the original site. **Stop** freezes it, and then it can be dragged or moved with the arrow keys.
- With reduced motion turned on, Play steps from one marked date to the next instead of moving continuously.

Inside the chapters, the original "2010 · 2018 · 2026" dials and the 40 yearly unusualness tiles are now single animated figures with their own scrubbers, plus a "view as table" option.

## Metric module layout

`src/components/Metric.jsx`. Each module has six rows: title and subtitle, chart, figure, key (Current/Natural) with the "How to read" button, the collapsible explanation, and the Explore link. These rows sit on a shared subgrid, so across the three modules every row lines up. All charts share one 280 × 230 viewBox and scale with their column, so they keep the same proportions at any width.

## Regions

Imbalance is a single global measure: the data has no regional values. The region tables show its leaning-bar graphic on the Global row and mark the other regions "global only".

## The charts keep the original mechanics

`src/charts/Charts.jsx`
- **Imbalance:** the bar rotates 22.5° per watt/m² from a dashed vertical (balance). Faint steps every 0.2.
- **Speed:** the disc slides along a −0.6 to +0.6 axis from a dashed disc at 0. Faint steps every 0.1.
- **Unusualness:** the wave's amplitude scales from ×1 (dashed) towards ×10. Faint scale lines ×2 to ×10.

## Data

`src/data/*.json` are the files shipped on the original site. `src/lib/data.js` computes every figure the same way as the original `utils/values.js` (latest row; last month of each year), and every value was checked against the live site. `public/data/*.csv` are the same series as CSV for download.

Copy fixes made in the content JSON: "suface", "consistenly", "occurence", and NOAA's name ("Administration", not "Association"). In v3 the Imbalance text "1.26 watt/m² by September 2026" was corrected to August 2026, the last month in the EEI series. Flag this to UCL CAU in case their source has a September figure.

**Still to resolve with UCL CAU (not changed):**
- `STC_Australia` total is 1.34 °C, identical to Global.
- The Speed copy says both 1.34 °C and 1.32 °C for current warming.
- The `<noscript>` text in `index.html` states the headline figures and must be updated by hand when the data changes.

## Images

NASA photography, credited on every page: Artemis II (art002e009166, art002e000193, art002e023506, art002e000190, art002e023710, art002e000191) and Apollo 17 (AS17-148-22727). Check NASA's media usage guidelines before public launch.

## Run and deploy

```bash
npm install
npm run dev
npm run build      # static site in dist/
```

Push to `main` and the workflow in `.github/workflows/deploy.yml` publishes to GitHub Pages (set Settings → Pages → Source to GitHub Actions).
