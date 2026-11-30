const cv = document.getElementById("c");
const logEl = document.getElementById("log");
const ctx = cv.getContext("2d", { alpha: false });
if (!ctx) throw new Error("Canvas 2D unavailable");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const RAMP = " \xB7:-=+*o\u2592\u2593\u2588";
const rampAt = (t) => RAMP[Math.max(0, Math.min(RAMP.length - 1, t * (RAMP.length - 1) | 0))];
const P = {
  nodes: 12,
  spontaneous: 0.28,
  gain: 0.45,
  threshold: 0.62,
  memory: 0.55,
  hopDelay: 120,
  mode: "oled",
  zoom: 1,
  running: true
};
const COLS = 16;
const ROWS = 9;
let nodes = [];
let edges = [];
let W = 0;
let H = 0;
let DPR = 1;
let msgs = [];
let pulses = [];
const logLines = [];

// --- tiny audio: a soft tick whenever a node fires (starts after first tap/key) ---
let actx = null, master = null, lastTick = 0, muted = false;
function audioOn() {
  if (actx) { if (actx.state === "suspended") actx.resume(); return; }
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain();
    master.gain.value = 0.9;
    master.connect(actx.destination);
  } catch (e) { actx = null; }
}
addEventListener("pointerdown", audioOn);
addEventListener("keydown", audioOn);
function clickSound(node, spontaneous) {
  if (!actx || actx.state !== "running" || !master || muted) return;
  const now = actx.currentTime;
  if (now - lastTick < 0.028) return;            // throttle a wall of clicks
  lastTick = now;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = "triangle";
  const base = 360 + node.id * 16;
  o.frequency.value = base * (0.99 + Math.random() * 0.02);
  const peak = spontaneous ? 0.05 : 0.08;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(peak, now + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  o.connect(g); g.connect(master);
  o.start(now);
  o.stop(now + 0.07);
}

function rand(a, b) {
  return a + Math.random() * (b - a);
}
function buildMesh(n) {
  nodes = [];
  for (let i = 0; i < n; i++) {
    nodes.push({
      id: i,
      x: rand(0.1, 0.9),
      y: rand(0.12, 0.88),
      charge: 0,
      flash: 0,
      refr: 0,
      phase: Array.from({ length: COLS * ROWS }, () => Math.random() * 6.283),
      speed: rand(0.6, 1.3),
      nbr: []
    });
  }
  for (let it = 0; it < 80; it++) {
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        const A = nodes[a];
        const B = nodes[b];
        let dx = B.x - A.x;
        let dy = B.y - A.y;
        const d = Math.hypot(dx, dy) || 1e-4;
        const min = 0.22;
        if (d < min) {
          const push = (min - d) / 2;
          dx /= d;
          dy /= d;
          A.x -= dx * push;
          A.y -= dy * push;
          B.x += dx * push;
          B.y += dy * push;
        }
      }
    }
    for (const N of nodes) {
      N.x = Math.min(0.92, Math.max(0.08, N.x));
      N.y = Math.min(0.9, Math.max(0.12, N.y));
    }
  }
  edges = [];
  const seen = /* @__PURE__ */ new Set();
  for (let i = 0; i < n; i++) {
    const d = nodes.map((N, j) => ({
      j,
      d: j === i ? 1e9 : Math.hypot(N.x - nodes[i].x, N.y - nodes[i].y)
    })).sort((a, b) => a.d - b.d);
    const k = Math.min(3, n - 1);
    for (let m = 0; m < k; m++) {
      const j = d[m].j;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push({ a: i, b: j });
      }
    }
  }
  for (const N of nodes) N.nbr = [];
  for (const e of edges) {
    nodes[e.a].nbr.push(e.b);
    nodes[e.b].nbr.push(e.a);
  }
}
function fire(node, t, spontaneous) {
  clickSound(node, spontaneous);
  node.flash = 1;
  node.charge = 0.2;
  node.refr = t + 420 + (1 - P.memory) * 300;
  const tag = `n${String(node.id).padStart(2, "0")}`;
  const outs = node.nbr.map((j) => `n${String(j).padStart(2, "0")}`).join(" ");
  logLines.unshift(`${spontaneous ? "\u25E6 " : "\u25B8 "}${tag}  \u25B8  ${outs || "\u2014"}`);
  if (logLines.length > 7) logLines.pop();
  for (const j of node.nbr) {
    msgs.push({ to: j, at: t + P.hopDelay * (0.7 + Math.random() * 0.6) });
    pulses.push({ a: node.id, b: j, born: t, dur: P.hopDelay });
  }
}
let last = performance.now();
function step(now) {
  const dt = Math.min(0.05, (now - last) / 1e3);
  last = now;
  if (P.running) {
    const decayCharge = Math.exp(-(0.4 + (1 - P.memory) * 3) * dt);
    const decayFlash = Math.exp(-6.5 * dt);
    for (const N of nodes) {
      N.charge *= decayCharge;
      N.flash *= decayFlash;
      if (now > N.refr && Math.random() < P.spontaneous * 0.7 * dt) {
        fire(N, now, true);
      }
    }
    if (msgs.length) {
      const still = [];
      for (const m of msgs) {
        if (now >= m.at) {
          const N = nodes[m.to];
          if (N) {
            N.charge = Math.min(1, N.charge + P.gain);
            if (N.charge >= P.threshold && now > N.refr) fire(N, now, false);
          }
        } else {
          still.push(m);
        }
      }
      msgs = still;
    }
    pulses = pulses.filter((p) => now - p.born < p.dur);
  }
  draw(now);
  logEl.textContent = logLines.join("\n");
  requestAnimationFrame(step);
}
function palette() {
  return P.mode === "oled" ? {
    bg: "#07080a",
    panel: null,
    ink: "#bfe9d6",
    bezel: "#14201b",
    edge: "rgba(120,190,160,.10)",
    glow: true
  } : {
    bg: "#0c0d0c",
    panel: "#b7bcac",
    ink: "#24271f",
    bezel: "#8f9384",
    edge: "rgba(150,155,140,.14)",
    glow: false
  };
}
function panelSize() {
  const base = Math.min(W, H) * (P.zoom === 2 ? 0.2 : 0.135);
  const cw = base / COLS * 1;
  return { cw, ch: cw * 1.7, w: cw * COLS, h: cw * 1.7 * ROWS };
}
function draw(now) {
  const pal = palette();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, W, H);
  const ps = panelSize();
  const px = (N) => N.x * W;
  const py = (N) => N.y * H;
  ctx.lineWidth = 1;
  for (const e of edges) {
    const A = nodes[e.a];
    const B = nodes[e.b];
    ctx.strokeStyle = pal.edge;
    ctx.beginPath();
    ctx.moveTo(px(A), py(A));
    ctx.lineTo(px(B), py(B));
    ctx.stroke();
  }
  for (const p of pulses) {
    const A = nodes[p.a];
    const B = nodes[p.b];
    const k = reduce ? 1 : Math.min(1, (now - p.born) / p.dur);
    const x = px(A) + (px(B) - px(A)) * k;
    const y = py(A) + (py(B) - py(A)) * k;
    ctx.strokeStyle = pal.glow ? "rgba(191,233,214,.28)" : "rgba(60,64,52,.4)";
    ctx.beginPath();
    ctx.moveTo(px(A), py(A));
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = pal.glow ? "#bfe9d6" : "#2a2d24";
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, 6.283);
    ctx.fill();
  }
  ctx.font = `${ps.cw.toFixed(1)}px ui-monospace, Menlo, Consolas, monospace`;
  ctx.textBaseline = "top";
  for (const N of nodes) {
    const x = px(N) - ps.w / 2;
    const y = py(N) - ps.h / 2;
    const intensity = Math.min(1, N.charge * 0.9 + N.flash);
    if (pal.panel) {
      ctx.fillStyle = pal.panel;
      ctx.fillRect(x - 6, y - 6, ps.w + 12, ps.h + 12);
    }
    ctx.strokeStyle = pal.bezel;
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 6.5, y - 6.5, ps.w + 13, ps.h + 13);
    if (pal.glow) {
      ctx.shadowColor = `rgba(191,233,214,${(0.5 + intensity * 0.5).toFixed(2)})`;
      ctx.shadowBlur = 2 + intensity * 14;
      const lum = 90 + intensity * 150;
      ctx.fillStyle = `rgb(${lum * 0.75 | 0},${lum | 0},${lum * 0.86 | 0})`;
    } else {
      ctx.shadowBlur = 0;
      const d = 30 + (1 - intensity) * 8;
      ctx.fillStyle = `rgb(${d + 6},${d + 9},${d})`;
    }
    for (let r = 0; r < ROWS; r++) {
      let line = "";
      for (let cix = 0; cix < COLS; cix++) {
        const idx = r * COLS + cix;
        const ph = N.phase[idx];
        const s = 0.5 + 0.5 * Math.sin(now * 1e-3 * N.speed * (reduce ? 0 : 1.4) + ph) + 0.25 * Math.sin(now * 17e-4 + ph * 1.7);
        let lvl = s * 0.3 + N.charge * 0.55 + N.flash * 0.9;
        if (N.flash > 0.15) {
          const dx = (cix - COLS / 2) / COLS;
          const dy = (r - ROWS / 2) / ROWS;
          lvl += N.flash * (0.5 - Math.hypot(dx, dy)) * 1.4;
        }
        line += rampAt(lvl);
      }
      ctx.fillText(line, x, y + r * ps.ch);
    }
    ctx.shadowBlur = 0;
  }
}
function resize() {
  const r = cv.getBoundingClientRect();
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = r.width;
  H = r.height;
  cv.width = W * DPR;
  cv.height = H * DPR;
}
function el(id) {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id}`);
  return node;
}
function sync() {
  el("v-nodes").textContent = String(P.nodes);
  el("v-spon").textContent = `${Math.round(P.spontaneous * 100)}%`;
  el("v-gain").textContent = `${Math.round(P.gain * 100)}%`;
  el("v-thr").textContent = `${Math.round(P.threshold * 100)}%`;
  el("v-dec").textContent = `${Math.round(P.memory * 100)}%`;
  el("v-del").textContent = `${P.hopDelay}ms`;
}
function initRange(id, val, map, unmap) {
  const e = el(id);
  e.value = String(unmap(val));
  e.addEventListener("input", () => map(+e.value));
}
el("p-nodes").value = String(P.nodes);
el("p-nodes").addEventListener("input", (e) => {
  P.nodes = +e.target.value;
  buildMesh(P.nodes);
  msgs = [];
  pulses = [];
  sync();
});
initRange("p-spon", P.spontaneous, (v) => {
  P.spontaneous = v / 100;
  sync();
}, (v) => v * 100);
initRange("p-gain", P.gain, (v) => {
  P.gain = v / 100;
  sync();
}, (v) => v * 100);
initRange("p-thr", P.threshold, (v) => {
  P.threshold = v / 100;
  sync();
}, (v) => v * 100);
initRange("p-dec", P.memory, (v) => {
  P.memory = v / 100;
  sync();
}, (v) => v * 100);
el("p-del").value = String(P.hopDelay);
el("p-del").addEventListener("input", (e) => {
  P.hopDelay = +e.target.value;
  sync();
});
function seg(id, cb) {
  const box = el(id);
  box.querySelectorAll("button").forEach((b) => {
    b.addEventListener("click", () => {
      box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      cb(b.dataset.v);
    });
  });
}
seg("mode", (v) => {
  P.mode = v;
});
seg("zoom", (v) => {
  P.zoom = +v;
});
seg("run", (v) => {
  P.running = v === "run";
});
function ensureAudio(){ audioOn(); if(actx && actx.state==="suspended") actx.resume(); }
function setMuted(m){ muted=m; const b=document.getElementById("audioBtn"); if(b) b.textContent = m ? "\u{1F50A} Sound on" : "\u{1F507} Sound off"; }
{ const b=document.getElementById("audioBtn"); if(b) b.onclick=()=>{ ensureAudio(); setMuted(!muted); }; }
setMuted(false);
window.addEventListener("resize", resize);
resize();
buildMesh(P.nodes);
sync();
requestAnimationFrame(step);
