# Prototypes — how the sketch template works

Agent manual. Read this before adding or changing a prototype. Each sketch is a
self-contained static page served by Next.js from `public/` at
`/prototypes/<name>/index.html`. No build step, no framework — plain HTML + CSS +
JS. They all share one chrome (the "shell"); only the sim differs.

## Make a new sketch (the whole procedure)

1. `cp -r _template <name>` (kebab-case folder).
2. In `<name>/index.html`: set the `<title>`, the `<h1>`, the info-modal copy and
   legend, and the sliders in the panel. Write the sim in the bottom `<script>`
   (or a sibling `main.js` loaded as a module).
3. Register it on the index: add an entry to
   `../../src/app/(public)/prototypes/page.tsx`
   `{ name, href: "/prototypes/<name>/index.html", text, image? }`.
   Drop a card image in `public/images/<name>.png`; if you omit `image` the card
   shows a gradient placeholder.
4. Commit + `git push` → Vercel auto-deploys `humanmachine.art`.

Verify JS before committing:
`sed -n '/<script>/,/<\/script>/p' <name>/index.html | sed '1d;$d' | node --check /dev/stdin`
(I can only check syntax here, not render — the user eyeballs the result.)

## What the shell gives you (don't re-implement)

**`shell.css`** — design tokens + all chrome styling:
- Palette tokens: `--bg #0c0e11`, `--panel #14171d`, `--line #2a2e37`,
  `--ink #e8e6e1`, `--dim #9aa0ab`, `--accent #e0a96d` (amber).
- `#c` → full-screen canvas (for canvas sims). `.hdr` (top-left: back + title +
  info). `.iconbtn` (30×30 round buttons). `.bar` (bottom-left toolbar) +
  `.bar button` + `.bar button.primary` (amber). `.zoom` (− value +).
  `.panel` (right slide-in controls) + `.ctl` (one per slider) + `.pstat`
  (status footer). `.modal`/`.card`/`.legend`/`.sw` (info dialog + colour
  swatches). `.seg` (segmented toggle buttons). `.log` (bottom-right monospace
  overlay).

**`shell.js`** — wires the generic chrome by **id convention**, no config:
- `#infoBtn` opens `#modal`; `#modalClose` or click-outside or Esc closes it.
- `#ctrlBtn` toggles `#panel`; `#panelClose` or Esc closes it.
- Include once: `<script src="../shell.js"></script>` **before** your sketch script.

## What the shell does NOT do (per-sketch, you write it)

- The simulation and rendering.
- The **audio graph**. Button look is shared; wiring is yours. Standard pattern
  (sound **on by default**, `#audioBtn` is `.primary`, label `🔊 Sound on` /
  `🔇 Sound off`, audio starts on first interaction):
  ```js
  let actx=null, muted=false;
  function audioInit(){ actx=new (window.AudioContext||window.webkitAudioContext)(); /* …graph… */ return actx; }
  function ensureAudio(){ if(!actx) audioInit(); if(actx&&actx.state==="suspended") actx.resume(); }
  function setMuted(m){ muted=m; document.getElementById("audioBtn").textContent=m?"🔊 Sound on":"🔇 Sound off"; }
  document.getElementById("audioBtn").onclick=()=>{ if(!actx) audioInit(); setMuted(!muted); };
  setMuted(false);
  ```
  Keep audio **sparse and event-based** (never one voice per agent).
- **Zoom/pan** — canvas sims only. Keep a `ZOOM` var + `cam{x,y}`, wire
  `#zin`/`#zout`/`#vZoom` and drag on `#c`. DOM-grid sketches omit the whole
  `.zoom` span.
- The **slider wiring** (read `#id`, update the `.val` span, set a sim param).

## Header & bar layout (keep uniform)

- Header, left→right: back arrow `<a class="iconbtn" href="../">←</a>`, `<h1>`
  title, info `<button class="iconbtn" id="infoBtn">i</button>`.
- Bottom bar, left→right: `#audioBtn` (primary) → `#toggle` (Pause) → `#reset`
  → `#ctrlBtn` (Controls) → `.zoom` (canvas only).

## Stage: two kinds of sketch

- **Canvas sim** (ant, mushroom): `<canvas id="c"></canvas>`. The shell makes it
  fill the viewport; the sim reads size from `getBoundingClientRect()` or
  `innerWidth/innerHeight`. For full-screen field sims, cap resolution for
  performance, e.g. `SCALE=2; while(cols*rows>300000) SCALE++;`.
- **DOM grid** (ceramic): wrap the grid in a flex centering container and give
  the grid its own width, e.g.
  `.stagewrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:74px 24px 98px}`
  and `.stage{position:static;width:min(620px,80vmin);display:grid;…}`.
  There is **no** shared `.stage` rule — define your own (a global one caused a
  centering bug, so it was removed).

## Colour conventions (used in sims + legends)

Amber `#e0a96d` (primary/food), blue `#5a82c8` (home), pink `#ff6ec7` (scouts/
leaders), hive yellow `#ffcf5e`, glow `#ffdca8`, green-ready `#57c07a`,
red-playing `#d85c4e`. Build a legend in the info modal with `.sw` swatches:
`<span class="sw" style="background:#e0a96d"></span><b>Amber</b> — meaning`.

## Deploy notes

Static files under `public/` ship as-is. `.vercelignore` excludes
`data/`, `docs/`, `scripts/`, `*.bak`. Keep sketch assets inside the sketch
folder (relative paths), and card images in `public/images/`.
