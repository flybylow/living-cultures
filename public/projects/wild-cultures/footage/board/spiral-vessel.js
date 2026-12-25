/* Parent vessel · one spiral, four colony phases (deterministic draw). */
(function () {
  const PHASES = [
    { name: 'Seed', sub: 'Lag', rgb: [143, 165, 124] },
    { name: 'Bloom', sub: 'Boom', rgb: [217, 160, 59] },
    { name: 'Shift', sub: 'Succession', rgb: [176, 108, 155] },
    { name: 'Death', sub: 'Decline', rgb: [208, 80, 63] },
  ];

  function point(t, cx, cy, span) {
    const turns = 2.65;
    const a = t * turns * Math.PI * 2 - Math.PI / 2;
    const r = 6 + t * span;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a) * 0.52 - t * span * 0.22];
  }

  function draw(ctx) {
    const dpr = devicePixelRatio || 1;
    const W = ctx.canvas.clientWidth, H = ctx.canvas.clientHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx = W * 0.56, cy = H * 0.78, span = Math.min(W, H) * 0.34;
    const N = 480;
    for (let i = 1; i < N; i++) {
      const t0 = (i - 1) / N, t1 = i / N;
      const pi = Math.min(3, Math.floor(t1 * 4));
      const [r, g, b] = PHASES[pi].rgb;
      const p0 = point(t0, cx, cy, span), p1 = point(t1, cx, cy, span);
      const grad = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
      grad.addColorStop(0, `rgba(${r},${g},${b},${0.25 + t0 * 0.35})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${0.45 + t1 * 0.5})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 0.8 + t1 * 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
    }
    ctx.font = '500 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    PHASES.forEach((ph, i) => {
      const t = (i + 0.5) / 4;
      const [x, y] = point(t, cx, cy, span);
      const [r, g, b] = ph.rgb;
      ctx.fillStyle = `rgba(${r},${g},${b},0.95)`;
      ctx.fillRect(x - 3, y - 3, 6, 6);
      ctx.fillStyle = 'rgba(242,235,227,0.92)';
      ctx.fillText(ph.name, x + 10, y + 3);
      ctx.fillStyle = 'rgba(168,159,147,0.85)';
      ctx.font = '400 10px Inter, system-ui, sans-serif';
      ctx.fillText(ph.sub, x + 10, y + 15);
      ctx.font = '500 11px Inter, system-ui, sans-serif';
    });
  }

  function attach(canvas) {
    const run = () => draw(canvas.getContext('2d'));
    const fit = () => {
      const r = canvas.parentElement.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(r.width * devicePixelRatio));
      canvas.height = Math.max(1, Math.floor(r.height * devicePixelRatio));
      canvas.style.width = r.width + 'px';
      canvas.style.height = r.height + 'px';
      run();
    };
    new ResizeObserver(fit).observe(canvas.parentElement);
    fit();
  }

  window.SpiralVessel = { attach };
})();