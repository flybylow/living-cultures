/* Wild Cultures board · muted loop autoplay (films rail, update slides, full-width .wv). */
(function () {
  const CSS =
    '.cell .shot{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;pointer-events:none;transition:opacity .2s}' +
    '.cell:hover .shot{opacity:0}.cell .cap{z-index:2}';
  const AUTO =
    /installation-square|printer-first-prints|update-clay-printer|update-specimens|update-printed|update-organisms|update-viewer-section|update-organism-viewer|where-do-we-come-from|the-installation-5|glazing-printer|glazing-lab|tile-making/;

  const absSrc = (v) => {
    const s = v.getAttribute('src') || '';
    if (!s || /^https?:\/\//.test(s) || s.startsWith('/')) return;
    let path = location.pathname.replace(/\/index\.html$/i, '');
    if (!path.endsWith('/')) path += '/';
    v.setAttribute('src', path + s.replace(/^\//, ''));
  };

  const playVis = (v) => {
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    absSrc(v);
    const go = () =>
      v
        .play()
        .then(() => v.removeAttribute('poster'))
        .catch(() => setTimeout(() => v.play().catch(() => {}), 500));
    if (v.readyState >= 2) go();
    else v.addEventListener('canplay', go, { once: true });
  };

  const visIo =
    window.__boardVisIo ||
    (window.__boardVisIo = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const v = e.target;
          if (e.isIntersecting) playVis(v);
          else if (!v.closest('.wv')) v.pause();
        }),
      { threshold: [0, 0.08, 0.2], rootMargin: '160px 0px' }
    ));

  const inView = (el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  };

  const arm = (v) => {
    if (v.closest('.cover-reel')) return;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    absSrc(v);
    const host = v.closest('figure,.cell,.bf-vid,.wv') || v.parentElement;
    const src = v.getAttribute('src') || v.currentSrc || '';
    if (AUTO.test(src)) {
      host.querySelectorAll('img.shot').forEach((im) => im.remove());
      if (!v.dataset.visio) {
        v.dataset.visio = '1';
        visIo.observe(v);
      }
      if (inView(v)) playVis(v);
      return;
    }
    v.pause();
    if (host.dataset.hv) return;
    host.dataset.hv = '1';
    if (!host.querySelector('img.shot') && v.getAttribute('poster')) {
      const im = document.createElement('img');
      im.className = 'shot';
      im.alt = '';
      im.src = v.getAttribute('poster');
      host.appendChild(im);
    }
    host.addEventListener('mouseenter', () => v.play().catch(() => {}));
    host.addEventListener('mouseleave', () => v.pause());
    if (v.hasAttribute('autoplay') && inView(v)) playVis(v);
  };

  const kickWv = () => {
    document.querySelectorAll('.wv video').forEach((v) => {
      if (!v.dataset.visio && AUTO.test(v.getAttribute('src') || '')) arm(v);
      if (v.dataset.visio && inView(v)) playVis(v);
    });
  };

  const kickVisible = () => {
    document.querySelectorAll('video').forEach((v) => {
      if (v.closest('.cover-reel')) return;
      if (v.dataset.visio && inView(v)) playVis(v);
    });
  };

  const scrollToViewerBlock = () => {
    const id =
      location.hash === '#update-viewer'
        ? 'update-viewer'
        : location.hash === '#update-colony-viewer'
          ? 'update-colony-viewer'
          : '';
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
    if (id === 'update-viewer') kickWv();
  };

  function boot() {
    document.querySelectorAll('.vindex video,.bf video,.wv video').forEach(arm);
    document.querySelectorAll('lc-page').forEach((p) => {
      if (!p.shadowRoot) return;
      if (!p.shadowRoot.querySelector('style[data-board-hover]')) {
        const st = document.createElement('style');
        st.dataset.boardHover = '1';
        st.textContent = CSS;
        p.shadowRoot.appendChild(st);
      }
      p.shadowRoot.querySelectorAll('video').forEach(arm);
    });
    kickWv();
    kickVisible();
    scrollToViewerBlock();
  }

  const scheduleBoot = () => {
    boot();
    setTimeout(boot, 400);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(scheduleBoot, 0));
  } else setTimeout(scheduleBoot, 0);

  customElements.whenDefined('lc-page').then(() => {
    scheduleBoot();
    [800, 2000].forEach((ms) => setTimeout(boot, ms));
  });

  window.addEventListener('load', () => {
    [0, 200, 800, 2000].forEach((ms) =>
      setTimeout(() => {
        scrollToViewerBlock();
        kickWv();
        kickVisible();
      }, ms)
    );
  });
  window.addEventListener('pageshow', () => {
    setTimeout(() => {
      kickWv();
      kickVisible();
    }, 0);
  });
  window.addEventListener('hashchange', () => setTimeout(scrollToViewerBlock, 0));
})();