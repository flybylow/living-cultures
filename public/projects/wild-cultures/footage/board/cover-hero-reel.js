/* Wild Cultures · cover right panel — ~15 s loop: vessel dive + project footage montage. */
(function () {
  const LOOP = 15;
  const SEGMENTS = [
    { hold: true, d: 1.35, z0: 1.02, z1: 1.1 },
    { file: 'installation-square-6.mp4', d: 1.85, at: 0 },
    { file: 'update-specimens-2.mp4', d: 1.75, at: 5 },
    { file: 'update-organisms.mp4', d: 2.05, at: 0 },
    { file: 'update-printed.mp4', d: 1.85, at: 14 },
    { file: 'update-clay-printer.mp4', d: 1.7, at: 0 },
    { file: 'printer-first-prints.mp4', d: 1.65, at: 3 },
    { hold: true, d: 0.65, z0: 1.08, z1: 1.14 },
  ];

  function videoBase() {
    let p = location.pathname.replace(/\/index\.html$/i, '');
    if (!p.endsWith('/')) p += '/';
    return p + 'footage/board/videos/';
  }

  function schedule(bg) {
    const photo = bg.querySelector('.cover-photo');
    const reel = bg.querySelector('.cover-reel');
    if (!photo || !reel) return;
    const va = reel.querySelector('video.a');
    const vb = reel.querySelector('video.b');
    if (!va || !vb) return;
    [va, vb].forEach(v => { v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); });

    const BASE = videoBase();
    let cur = va, nxt = vb, flip = false, segi = -1, t0 = performance.now(), active = false;

    const seek = (el, t) => {
      const run = () => { try { el.currentTime = t; } catch (_) { /* wait for data */ } };
      if (el.readyState >= 1) run();
      else el.addEventListener('loadedmetadata', run, { once: true });
    };

    const playEl = el => {
      const go = () => el.play().catch(() => setTimeout(() => el.play().catch(() => {}), 400));
      if (el.readyState >= 2) go();
      else el.addEventListener('canplay', go, { once: true });
    };

    const loadSeg = (seg, el) => {
      const url = BASE + seg.file;
      if (el.dataset.loaded !== url) {
        el.dataset.loaded = url;
        el.src = url;
        el.load();
      }
      seek(el, seg.at || 0);
    };

    const playSeg = seg => {
      if (seg.hold) {
        bg.classList.remove('montage');
        reel.classList.remove('show');
        va.classList.remove('on');
        vb.classList.remove('on');
        photo.style.opacity = '1';
        reel.style.opacity = '';
        va.pause();
        vb.pause();
        return;
      }
      bg.classList.add('montage');
      reel.classList.add('show');
      photo.style.opacity = '0';
      flip = !flip;
      cur = flip ? va : vb;
      nxt = flip ? vb : va;
      nxt.classList.remove('on');
      nxt.pause();
      loadSeg(seg, cur);
      cur.loop = true;
      playEl(cur);
      cur.classList.add('on');
    };

    const tick = () => {
      if (!active) return;
      const t = ((performance.now() - t0) / 1000) % LOOP;
      let acc = 0;
      let si = SEGMENTS.length - 1;
      for (let i = 0; i < SEGMENTS.length; i++) {
        const d = SEGMENTS[i].d;
        if (t < acc + d) { si = i; break; }
        acc += d;
      }
      const seg = SEGMENTS[si];
      const local = t - acc;
      const p = Math.min(1, Math.max(0, local / seg.d));

      if (si !== segi) {
        segi = si;
        playSeg(seg);
      }

      if (seg.hold) {
        const z = seg.z0 + (seg.z1 - seg.z0) * p;
        photo.style.transform = `scale(${z})`;
        reel.style.transform = `scale(${1 + p * 0.04})`;
      } else {
        reel.style.transform = `scale(${1.06 + p * 0.1})`;
        photo.style.transform = `scale(${1.08 + p * 0.06})`;
      }
      requestAnimationFrame(tick);
    };

    const start = () => {
      if (active) return;
      active = true;
      t0 = performance.now();
      requestAnimationFrame(tick);
    };
    const stop = () => { active = false; };

    const watch = bg.getRootNode().host || bg;
    const vis = () => {
      const r = watch.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight * 0.92;
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        es => es.forEach(e => (e.isIntersecting ? start() : stop())),
        { threshold: 0.12, rootMargin: '80px 0px' }
      ).observe(watch);
    }
    if (vis()) start();
    else document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && vis()) start(); });
  }

  function initRoot(root) {
    const bg = root.querySelector('.cover .bg');
    if (!bg || bg.dataset.reelInit) return;
    bg.dataset.reelInit = '1';
    schedule(bg);
  }

  window.CoverHeroReel = { LOOP, initRoot, videoBase };
})();