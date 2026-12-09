/* Wild Cultures · cover particles (direction C "Field", mapped onto cover-vessel.jpg).
   A network without a centre: activity starts at a few seeds on the vessel floor and spreads
   node to node, out over the floor and up the inner wall. Deterministic: draw(t) is a pure
   function of t (0..LOOP s), so HyperFrames can seek it and the PDF snapshot is stable.
   Geometry is in panel pixels (998 x 1080, the right 52% of the 1920x1080 cover). */
(function () {
  const LOOP = 12, W = 998, H = 1080;
  // fitted to the photo: floor disc and inner lip (ellipses in panel px)
  const FLOOR = { x: 330, y: 560, rx: 200, ry: 150 };
  const RIM   = { x: 300, y: 250, rx: 635, ry: 505 };
  const CLAY = [198, 123, 78], PAPER = [242, 235, 227];
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const rnd = mulberry32(20261207);
  const nodes = [];
  // floor nodes (r<=1) and wall nodes (h in 0..1), in a simple 3D vessel: floor radius 1, rim radius 1.5, height 1.7
  for (let i = 0; i < 650; i++) { const a = rnd() * 6.2832, r = Math.sqrt(rnd()); nodes.push({ a, r, h: 0 }); }
  for (let i = 0; i < 1700; i++) { const a = rnd() * 6.2832, h = Math.pow(rnd(), 0.85); nodes.push({ a, r: 1, h }); }
  const P3 = n => { const R = n.h > 0 ? 1 + 0.5 * n.h : n.r; return [R * Math.cos(n.a), R * Math.sin(n.a), n.h * 1.7]; };
  nodes.forEach(n => { n.p3 = P3(n);
    const k = n.h, cx = FLOOR.x + (RIM.x - FLOOR.x) * k, cy = FLOOR.y + (RIM.y - FLOOR.y) * k;
    const rx = n.h > 0 ? FLOOR.rx + (RIM.rx - FLOOR.rx) * k : FLOOR.rx * n.r, ry = n.h > 0 ? FLOOR.ry + (RIM.ry - FLOOR.ry) * k : FLOOR.ry * n.r;
    n.x = cx + rx * Math.cos(n.a); n.y = cy + ry * Math.sin(n.a); n.tw = rnd() * 6.2832; });
  // k nearest neighbours (k=3), undirected
  const N = nodes.length, K = 3, edges = [], adj = nodes.map(() => []);
  for (let i = 0; i < N; i++) {
    const a = nodes[i].p3, best = [];
    for (let j = 0; j < N; j++) { if (i === j) continue; const b = nodes[j].p3;
      const d = (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;
      if (best.length < K) { best.push([d, j]); best.sort((p, q) => p[0] - q[0]); }
      else if (d < best[K-1][0]) { best[K-1] = [d, j]; best.sort((p, q) => p[0] - q[0]); } }
    for (const [d, j] of best) { const w = Math.sqrt(d) * (0.6 + 0.8 * rnd());
      if (!adj[i].some(e => e[0] === j)) { adj[i].push([j, w]); adj[j].push([i, w]); edges.push([i, j]); } }
  }
  // uneven rust edge: how high the culture can climb at each angle
  const edgeH = a => 0.48 + 0.22 * Math.sin(3 * a + 1.3) + 0.12 * Math.sin(7 * a + 0.4) + 0.08 * Math.sin(13 * a);
  // activation time from 5 seeds on a floor circle (Dijkstra)
  const T = new Float32Array(N).fill(Infinity), done = new Uint8Array(N);
  for (let s = 0; s < 5; s++) { const a = s * 1.2566 + 0.3; let bi = 0, bd = 1e9;
    for (let i = 0; i < 650; i++) { const n = nodes[i], d = (n.r * Math.cos(n.a) - 0.45 * Math.cos(a)) ** 2 + (n.r * Math.sin(n.a) - 0.45 * Math.sin(a)) ** 2; if (d < bd) { bd = d; bi = i; } }
    T[bi] = s * 0.12; }
  for (;;) { let u = -1, m = Infinity; for (let i = 0; i < N; i++) if (!done[i] && T[i] < m) { m = T[i]; u = i; }
    if (u < 0) break; done[u] = 1;
    for (const [v, w] of adj[u]) { if (nodes[v].h > edgeH(nodes[v].a)) continue; if (T[u] + w < T[v]) T[v] = T[u] + w; } }
  let Tmax = 0; for (let i = 0; i < N; i++) if (T[i] < Infinity && T[i] > Tmax) Tmax = T[i];
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 1.6);
  function draw(ctx, t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    const s = ctx.canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.clearRect(0, 0, W, H);
    const front = ease((t - 0.4) / 8.6) * Tmax;          // grows 0.4 s .. 9 s
    const fade = t < 10.4 ? 1 : Math.max(0, 1 - (t - 10.4) / 1.4);
    const on = i => T[i] <= front;
    // resting nodes: faint paper dots everywhere the culture could live
    ctx.fillStyle = `rgba(${PAPER},0.16)`;
    for (let i = 0; i < N; i++) { if (on(i) && fade > 0) continue; const n = nodes[i]; ctx.fillRect(n.x - 0.8, n.y - 0.8, 1.6, 1.6); }
    if (fade <= 0) return;
    // links between active neighbours
    ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${CLAY},${0.42 * fade})`; ctx.beginPath();
    for (const [i, j] of edges) if (on(i) && on(j)) { ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); }
    ctx.stroke();
    // active nodes; the newest glow paper-white at the growing front
    for (let i = 0; i < N; i++) { if (!on(i)) continue; const n = nodes[i], age = (front - T[i]) / (Tmax * 0.06);
      const hot = Math.max(0, 1 - age), tw = 0.75 + 0.25 * Math.sin(t * 2.0944 * 2 + n.tw);
      ctx.fillStyle = hot > 0 ? `rgba(${PAPER},${(0.5 + 0.5 * hot) * fade})` : `rgba(${CLAY},${0.9 * tw * fade})`;
      const r = 1.3 + 1.2 * hot; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 6.2832); ctx.fill(); }
  }
  window.CultureField = { LOOP, W, H, draw,
    attach(canvas) { canvas.width = W * 2; canvas.height = H * 2; return t => draw(canvas.getContext('2d'), t); },
    play(canvas) { const r = this.attach(canvas); const loop = () => { r(performance.now() / 1000); requestAnimationFrame(loop); }; loop(); } };
})();
