import { rebuildAllCharts, updateChartScale } from './charts.js';

const BLOCKS = [
  {
    id: 1,
    name: 'Команда і проблема',
    minutes: 2,
    slides: [
      { n: 1, minutes: 0.5, title: 'Титул і команда' },
      { n: 2, minutes: 1.5, title: 'Проблема' }
    ]
  },
  {
    id: 2,
    name: 'Наукова основа',
    minutes: 3,
    slides: [
      { n: 3, minutes: 1, title: 'Вхідні параметри' },
      { n: 4, minutes: 0.75, title: 'Гіпотеза' },
      { n: 5, minutes: 1.25, title: 'Математична модель' }
    ]
  },
  {
    id: 3,
    name: 'Цифрова 3D-модель',
    minutes: 4.5,
    slides: [
      { n: 6, minutes: 3, title: 'Живий 3D-симулятор' },
      { n: 7, minutes: 0.75, title: 'Привід і керування' },
      { n: 8, minutes: 0.75, title: 'Панель і добова генерація' }
    ]
  },
  {
    id: 4,
    name: 'Перевірка моделі',
    minutes: 2,
    slides: [{ n: 9, minutes: 2, title: 'Валідація моделі' }]
  },
  {
    id: 5,
    name: "Що ми з'ясували",
    minutes: 2,
    slides: [
      { n: 10, minutes: 0.6, title: 'Частота регулювання' },
      { n: 11, minutes: 0.5, title: 'Хмарність і температура' },
      { n: 12, minutes: 0.45, title: 'Оптимальні кути по містах' },
      { n: 13, minutes: 0.45, title: 'Висновки' }
    ]
  },
  {
    id: 6,
    name: 'Підсумок і джерела',
    minutes: 1.5,
    slides: [
      { n: 14, minutes: 0.75, title: 'Застосування та межі' },
      { n: 15, minutes: 0.5, title: 'Джерела' },
      { n: 16, minutes: 0.25, title: 'Дякуємо за увагу' }
    ]
  }
];

const SLIDE_META = new Map();
for (const block of BLOCKS) {
  for (const s of block.slides) {
    SLIDE_META.set(s.n, { block, slide: s });
  }
}

const TOTAL_SLIDES = 16;

export function initDeck({ onEnterSlide } = {}) {
  const slideEls = Array.from(document.querySelectorAll('.slide'));
  const progressHost = document.getElementById('deck-progress');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const navCounter = document.getElementById('nav-counter');
  const navBlockName = document.getElementById('nav-block-name');
  const navSlideTime = document.getElementById('nav-slide-time');
  const btnTheme = document.getElementById('btn-pres-theme');
  const iconTheme = document.getElementById('icon-theme');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const iconFullscreen = document.getElementById('icon-fullscreen');
  const simHost = document.getElementById('sim-host');
  const simIframe = document.getElementById('sim-iframe');

  let current = 1;
  let glbPrefetched = false;
  const segButtons = new Map();
  const blockEls = new Map();

  function buildProgressBar() {
    progressHost.innerHTML = '';
    for (const block of BLOCKS) {
      const wrap = document.createElement('div');
      wrap.className = 'prog-block';
      wrap.style.flexGrow = String(block.minutes);

      const label = document.createElement('div');
      label.className = 'prog-block-label';
      label.textContent = `${block.id} · ${block.name} · ${block.minutes} хв`;

      const bars = document.createElement('div');
      bars.className = 'prog-bars';

      for (const s of block.slides) {
        const seg = document.createElement('button');
        seg.type = 'button';
        seg.className = 'prog-seg';
        seg.style.flexGrow = String(s.minutes);
        seg.setAttribute('aria-label', `Слайд ${s.n}: ${s.title}`);
        seg.title = `Слайд ${s.n}: ${s.title} (${s.minutes} хв)`;
        seg.addEventListener('click', () => goTo(s.n));
        bars.appendChild(seg);
        segButtons.set(s.n, seg);
      }

      wrap.appendChild(label);
      wrap.appendChild(bars);
      progressHost.appendChild(wrap);
      blockEls.set(block.id, wrap);
    }
  }

  function applyScale() {
    const compact = window.matchMedia('(max-width: 899px), (orientation: portrait)').matches;
    document.body.classList.toggle('is-compact', compact);
    const scale = compact ? 1 : Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    document.documentElement.style.setProperty('--deck-scale', scale.toFixed(4));
    updateChartScale(scale);
  }

  function syncThemeIcon() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    if (isDark) {
      iconTheme.innerHTML =
        '<circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />';
    } else {
      iconTheme.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />';
    }
  }

  function syncIframeTheme() {
    if (!simIframe || !simIframe.getAttribute('src')) return;
    try {
      const doc = simIframe.contentDocument;
      if (doc?.documentElement) {
        doc.documentElement.dataset.theme = document.documentElement.dataset.theme;
      }
    } catch {
      /* Cross-origin guard */
    }
  }

  function setTheme(theme, persist = true) {
    document.documentElement.dataset.theme = theme;
    if (persist) {
      try {
        localStorage.setItem('sfp-theme', theme);
      } catch {
        /* Ignore storage restrictions */
      }
    }
    syncThemeIcon();
    rebuildAllCharts();
    syncIframeTheme();
  }

  function initTheme() {
    const params = new URLSearchParams(window.location.search);
    const urlTheme = params.get('theme');
    let initial = null;
    if (urlTheme === 'dark' || urlTheme === 'light') {
      initial = urlTheme;
    } else {
      try {
        const saved = localStorage.getItem('sfp-theme');
        if (saved === 'dark' || saved === 'light') initial = saved;
      } catch {
        /* Ignore */
      }
    }
    if (!initial) {
      initial = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    setTheme(initial, false);
  }

  function ensureSimulatorLoaded(slideNum) {
    if (!glbPrefetched && slideNum >= 2 && slideNum <= 5) {
      glbPrefetched = true;
      fetch('./panel.glb').catch(() => {});
    }
    if (!simIframe || slideNum !== 6) return;
    if (!simIframe.getAttribute('src')) {
      simIframe.setAttribute('src', simIframe.dataset.src || './index.html');
    }
  }

  function checkOverflow(slideEl, slideNum) {
    if (!import.meta.env.DEV) return;
    if (document.body.classList.contains('is-compact') || slideNum === 6) return;
    requestAnimationFrame(() => {
      if (
        slideEl.scrollHeight > slideEl.clientHeight + 1 ||
        slideEl.scrollWidth > slideEl.clientWidth + 1
      ) {
        console.warn(
          `[deck] overflow slide ${slideNum}: scrollH=${slideEl.scrollHeight} clientH=${slideEl.clientHeight} scrollW=${slideEl.scrollWidth} clientW=${slideEl.clientWidth}`
        );
      }
    });
  }

  function goTo(target, { updateHash = true } = {}) {
    const next = Math.max(1, Math.min(TOTAL_SLIDES, Number(target) || 1));
    current = next;

    slideEls.forEach((el) => {
      const n = Number(el.dataset.slide);
      el.classList.toggle('is-active', n === current);
      el.classList.toggle('is-prev', n < current);
    });

    const meta = SLIDE_META.get(current);
    for (const [blockId, el] of blockEls) {
      el.classList.toggle('is-current', meta && blockId === meta.block.id);
    }
    for (const [n, seg] of segButtons) {
      seg.classList.toggle('is-active', n === current);
      seg.classList.toggle('is-done', n < current);
    }

    navCounter.textContent = `${current} / ${TOTAL_SLIDES}`;
    if (meta) {
      navBlockName.textContent = `Блок ${meta.block.id} · ${meta.block.name} · ${meta.block.minutes} хв`;
      navSlideTime.textContent = `${meta.slide.minutes} хв`;
    }
    btnPrev.disabled = current === 1;
    btnNext.disabled = current === TOTAL_SLIDES;

    if (updateHash) {
      const targetHash = `#${current}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash);
      }
    }

    const isSim = current === 6;
    document.body.classList.toggle('is-sim-slide', isSim);
    simHost?.setAttribute('aria-hidden', String(!isSim));
    if (!isSim) window.focus();

    ensureSimulatorLoaded(current);
    onEnterSlide?.(current);

    const activeEl = slideEls.find((el) => Number(el.dataset.slide) === current);
    if (activeEl) checkOverflow(activeEl, current);
  }

  function readHashSlide() {
    const raw = window.location.hash.replace('#', '').trim();
    const num = Number.parseInt(raw, 10);
    return Number.isFinite(num) && num >= 1 && num <= TOTAL_SLIDES ? num : 1;
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  function syncFullscreenIcon() {
    if (document.fullscreenElement) {
      iconFullscreen.innerHTML =
        '<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />';
    } else {
      iconFullscreen.innerHTML =
        '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />';
    }
  }

  if (simIframe) {
    simIframe.addEventListener('load', () => {
      syncIframeTheme();
      try {
        simIframe.contentWindow?.addEventListener('keydown', (e) => {
          const tag = e.target?.tagName?.toLowerCase();
          if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
          if (e.key === 'ArrowRight' || e.key === 'PageDown') {
            e.preventDefault();
            goTo(current + 1);
            window.focus();
          } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
            e.preventDefault();
            goTo(current - 1);
            window.focus();
          } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            toggleFullscreen();
          }
        });
        simIframe.contentDocument?.addEventListener('pointerdown', (e) => {
          if (e.target?.tagName?.toLowerCase() === 'canvas') {
            simIframe.contentDocument?.activeElement?.blur?.();
          }
        });
      } catch {
        /* Cross-origin guard */
      }
    });
  }

  const demoChip = document.getElementById('demo-plan-chip');
  const demoToggle = document.getElementById('demo-plan-toggle');
  if (demoChip && demoToggle) {
    demoToggle.addEventListener('click', () => {
      const collapsed = demoChip.dataset.collapsed === 'true';
      demoChip.dataset.collapsed = String(!collapsed);
      demoToggle.setAttribute('aria-expanded', String(collapsed));
    });
  }

  btnPrev.addEventListener('click', () => goTo(current - 1));
  btnNext.addEventListener('click', () => goTo(current + 1));
  btnTheme.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next, true);
  });
  btnFullscreen.addEventListener('click', toggleFullscreen);

  document.addEventListener('fullscreenchange', () => {
    syncFullscreenIcon();
    applyScale();
  });
  window.addEventListener('resize', applyScale);
  window.addEventListener('hashchange', () => goTo(readHashSlide(), { updateHash: false }));

  document.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName?.toLowerCase();
    const isInput = tag === 'input' || tag === 'select' || tag === 'textarea';
    const isInteractive = isInput || tag === 'button' || tag === 'a';

    if (isInput) return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      goTo(current + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      goTo(current - 1);
    } else if (e.key === ' ' && !isInteractive) {
      e.preventDefault();
      goTo(e.shiftKey ? current - 1 : current + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(1);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(TOTAL_SLIDES);
    } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  buildProgressBar();
  applyScale();
  initTheme();
  goTo(readHashSlide(), { updateHash: false });
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.remove('is-booting');
    });
  });
}
