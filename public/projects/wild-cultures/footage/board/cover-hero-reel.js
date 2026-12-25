/* Wild Cultures · cover right panel — ~15 s loop: vessel dive + project footage montage. */
(function () {
  const LOOP = 15;
  const BASE = 'footage/board/videos/';
  const SEGMENTS = [
    { hold: true, d: 1.35, z0: 1, z1: 1.05 },
    { file: 'installation-square-6.mp4', d: 1.85, at: 0 },
    { file: 'update-specimens-2.mp4', d: 1.75, at: 5 },
    { file: 'update-organisms.mp4', d: 2.05, at: 0 },
    { file: 'update-organism-viewer.mp4', d: 2.25, at: 10 },
    { file: 'update-printed.mp4', d: 1.85, at: 14 },
    { file: 'update-clay-printer.mp4', d: 1.7, at: 0 },
    { file: 'printer-first-prints.mp4', d: 1.65, at: 3 },
    { hold: true, d: 0.65, z0: 1.06, z1: 1.12 },
  ];
  let t0 = performance.now();

  function schedule(bg) {
    const photo = bg.querySelector('.cover-photo');
    const reel = bg.querySelector('.cover-reel');
    if (!photo || !reel) return;
    const va = reel.querySelector('video.a');
    const vb = reel.querySelector('video.b');
    if (!va || !vb) return;

    let cur = va, nxt = vb, flip = false, segi = -1;

    const loadSeg = (seg, el) => {
      if (seg.hold) return;
      el.src = BASE + seg.file;
      el.currentTime = seg.at || 0;
    };

    const playSeg = seg => {
      if (seg.hold) {
        reel.classList.remove('show');
        va.classList.remove('on');
        vb.classList.remove('on');
        photo.style.opacity = '1';
        return;
      }
      reel.classList.add('show');
      photo.style.opacity = '0.35';
      flip = !flip;
      cur = flip ? va : vb;
      nxt = flip ? vb : va;
      nxt.classList.remove('on');
      loadSeg(seg, cur);
      cur.loop = true;
      cur.muted = true;
      cur.playsInline = true;
      const go = () => cur.play().catch(() => {});
      cur.addEventListener('loadeddata', go, { once: true });
      go();
      cur.classList.add('on');
    };

    const tick = () => {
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
        const z = 1 + p * 0.07;
        reel.style.transform = `scale(${z})`;
        photo.style.transform = `scale(${1.04 + p * 0.04})`;
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function initRoot(root) {
    const bg = root.querySelector('.cover .bg');
    if (!bg || bg.dataset.reelInit) return;
    bg.dataset.reelInit = '1';
    schedule(bg);
  }

  window.CoverHeroReel = { LOOP, initRoot };
})();