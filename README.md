<p align="center">
  <img src="docs/hero.jpg" alt="Raffealla Fernando portfolio: the hero with a large wordmark across her portrait" width="100%">
</p>

<h1 align="center">Raffealla Fernando</h1>
<p align="center"><b>A concept portfolio for a Sri Lankan fashion photographer and creative director.</b><br>
Static, scroll-driven and mobile-friendly. Plain HTML, CSS and JavaScript, no build step.</p>

<p align="center">
  <img alt="Static site" src="https://img.shields.io/badge/site-static-0d0d0d?style=flat-square">
  <img alt="No build" src="https://img.shields.io/badge/build-none-0d0d0d?style=flat-square">
  <img alt="Mobile friendly" src="https://img.shields.io/badge/mobile-friendly-8a2a2f?style=flat-square">
  <img alt="Status" src="https://img.shields.io/badge/status-concept%20preview-6c675f?style=flat-square">
</p>

---

## What it looks like

A magazine-style page in ivory, ink black and oxblood, set in Bodoni Moda and Jost, with every section reacting to scroll.

<p align="center">
  <img src="docs/gallery.jpg" alt="Selected frames: a pinned horizontal film strip of her photographs" width="100%">
</p>

<p align="center">
  <img src="docs/ventures.jpg" alt="Beyond the camera: Elevare magazine, the RFCC calendar, FELLA and Viv by FELLA" width="49%">
  <img src="docs/polaroids.jpg" alt="Behind the lens: polaroids from on set and a Canon workshop" width="49%">
</p>

<p align="center">
  <img src="docs/awards.jpg" alt="Recognised worldwide: award cards that stack as you scroll" width="100%">
</p>

### On a phone

<p align="center">
  <img src="docs/mobile.jpg" alt="The page on a phone: hero, swipeable gallery and awards" width="100%">
</p>

## What scrolls and moves

| Section | Effect |
|---|---|
| Hero | Pinned stage: the wordmark splits upward, the portrait grows slightly, the badge spins with scroll |
| Ticker | Two rows run with your scroll in opposite directions |
| Statement | Pinned: the words light up one by one |
| Numbers | Count up, with columns drifting at different speeds |
| Work | Pinned horizontal film strip (a swipeable strip on phones), photos drift inside their frames, click for a lightbox |
| Awards | Cards stack, and earlier ones shrink and dim as the next one arrives |
| Ventures | Bento grid, line art that draws itself, the Elevare cover drifts |
| Story | The timeline line draws as you scroll |
| Behind the lens | Polaroids drift at different speeds |
| Contact | Oxblood panel with her portrait |

All of it is switched off for `prefers-reduced-motion`, and the page stays fully readable with JavaScript disabled. Pinned scrolling falls back to native swiping on touch screens. The film grain is turned off on phones.

## Run it

```powershell
python -m http.server 8000
```

Then open http://localhost:8000. Any static host works too (Vercel, Netlify, GitHub Pages).

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole page |
| `style.css` | Layout, type and every scroll effect (scoped under `html.anim`) |
| `script.js` | One scroll loop for all effects, plus the lightbox, menu and cursor |
| `assets/portrait.jpg` | Hero portrait |
| `assets/photos/` | The 13 photographs on the page |
| `docs/` | Screenshots used in this README |

To swap in final, high-resolution photos, replace the files in `assets/` and keep the same file names.

## Content sources

- **Facts:** her LinkedIn profile (titles and dates, Elevare Editor in Chief, the Envision'26 and workshop posts) and her 1839 Awards artist profile (awards, fashion weeks, ventures). Nothing is invented: no testimonials, prices, contact details or client names.
- **Images:** `portrait.jpg` comes from her 1839 Awards profile. The files in `assets/photos/` come from her own public LinkedIn posts, resized to 800 px wide.
  - Her shoots: `fashion-red`, `editorial-purple`, `concept-aquarium`, `editorial-white`, `campaign-tree`, `portrait-floral`, `beauty-pink`, `people-steps`.
  - Behind-the-scenes photographs of her (not her frames): `bts-gold`, `bts-teal`, `lecture-canon`.
  - `elevare-cover` is a photograph of the Elevare volume 05 cover.
- The people in her photographs are not named on the page.

## Rights

This is an unofficial **concept preview** built by [SYNCODE](https://www.teamsyncode.com) to show what a portfolio could look like. All photographs, names and likenesses belong to Raffealla Fernando and the respective photographers and subjects, and are shown here only to illustrate the design. If you are a rights holder and want something removed, please open an issue and it will be taken down. The page is marked `noindex`.
