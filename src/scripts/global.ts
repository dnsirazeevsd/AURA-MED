interface SearchDoc {
  id: string;
  type: string;
  typeLabel: string;
  title: string;
  snippet: string;
  keywords: string;
  url: string;
}

let cachedSearchDocs: SearchDoc[] | null = null;
let globalKeydownBound = false;

async function loadSearchIndex(indexUrl: string): Promise<SearchDoc[]> {
  if (cachedSearchDocs) return cachedSearchDocs;
  const response = await fetch(indexUrl);
  if (!response.ok) throw new Error('Не удалось загрузить индекс поиска');
  cachedSearchDocs = (await response.json()) as SearchDoc[];
  return cachedSearchDocs;
}

export function searchDocuments(docs: SearchDoc[], rawQuery: string, limit = 10): SearchDoc[] {
  const q = rawQuery.trim().toLowerCase().replace(/ё/g, 'е');
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);

  const scored: Array<{ doc: SearchDoc; score: number }> = [];
  for (const doc of docs) {
    const titleNorm = doc.title.toLowerCase().replace(/ё/g, 'е');
    const hayNorm = `${doc.title} ${doc.snippet} ${doc.keywords} ${doc.typeLabel}`
      .toLowerCase()
      .replace(/ё/g, 'е');

    let matchedAll = true;
    let score = 0;
    for (const term of terms) {
      if (!hayNorm.includes(term)) {
        matchedAll = false;
        break;
      }
      if (titleNorm.startsWith(term)) score += 6;
      else if (titleNorm.includes(term)) score += 4;
      else score += 1;
    }

    if (matchedAll) {
      if (doc.type === 'service') score += 1.5;
      if (doc.type === 'doctor') score += 1.2;
      scored.push({ doc, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => item.doc);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initPageContextBooking() {
  const body = document.body;
  const dir = body.dataset.pageDirection || '';
  const srv = body.dataset.pageService || '';
  const doc = body.dataset.pageDoctor || '';

  if (dir || srv || doc) {
    try {
      sessionStorage.setItem(
        'aura_booking_context',
        JSON.stringify({ direction: dir, service: srv, doctor: doc })
      );
    } catch {
      // ignore storage errors
    }

    // Also enrich header/sticky booking links on this specific page
    document.querySelectorAll<HTMLAnchorElement>('[data-header-booking]').forEach((link) => {
      const url = new URL(link.href, window.location.origin);
      if (dir) url.searchParams.set('direction', dir);
      if (srv) url.searchParams.set('service', srv);
      if (doc) url.searchParams.set('doctor', doc);
      link.href = `${url.pathname}${url.search}`;
    });
  }
}

function initHeaderAndMenus() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;

  const updateScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  updateScroll();
  window.addEventListener('scroll', updateScroll, { passive: true });

  // Mega menu
  const megaRoot = header.querySelector<HTMLElement>('[data-mega-root]');
  const megaToggle = header.querySelector<HTMLButtonElement>('[data-mega-toggle]');
  const megaPanel = header.querySelector<HTMLElement>('[data-mega-panel]');
  let closeTimer: number | undefined;

  const setMega = (open: boolean) => {
    if (!megaToggle || !megaPanel) return;
    megaToggle.setAttribute('aria-expanded', String(open));
    megaPanel.hidden = !open;
  };

  if (megaRoot && megaToggle && megaPanel) {
    megaToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = megaToggle.getAttribute('aria-expanded') !== 'true';
      setMega(next);
    });

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    megaRoot.addEventListener('mouseenter', () => {
      if (!finePointer.matches) return;
      window.clearTimeout(closeTimer);
      setMega(true);
    });

    megaRoot.addEventListener('mouseleave', () => {
      if (!finePointer.matches) return;
      closeTimer = window.setTimeout(() => setMega(false), 160);
    });

    megaRoot.addEventListener('focusout', (e: FocusEvent) => {
      const nextTarget = e.relatedTarget as Node | null;
      if (nextTarget && !megaRoot.contains(nextTarget)) {
        setMega(false);
      }
    });

    document.addEventListener('click', (e) => {
      if (!megaRoot.contains(e.target as Node)) {
        setMega(false);
      }
    });
  }

  // Mobile drawer
  const mobileToggle = header.querySelector<HTMLButtonElement>('[data-mobile-toggle]');
  const mobileDrawer = header.querySelector<HTMLElement>('[data-mobile-drawer]');

  const setMobile = (open: boolean) => {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileToggle.setAttribute(
      'aria-label',
      open ? 'Закрыть меню навигации' : 'Открыть меню навигации'
    );
    mobileDrawer.hidden = !open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const next = mobileToggle.getAttribute('aria-expanded') !== 'true';
      setMobile(next);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobile(false));
    });
  }
}

function initSearchOverlay() {
  const overlay = document.querySelector<HTMLElement>('#search-overlay');
  if (!overlay) return;

  const indexUrl = overlay.dataset.searchIndex || '/search-index.json';
  const input = overlay.querySelector<HTMLInputElement>('[data-search-input]');
  const resultsEl = overlay.querySelector<HTMLElement>('[data-search-results]');
  const statusEl = overlay.querySelector<HTMLElement>('[data-search-status]');
  let lastTrigger: HTMLElement | null = null;
  let activeIndex = -1;

  const closeSearch = () => {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.documentElement.style.overflow = '';
    lastTrigger?.focus();
  };

  const openSearch = async (trigger?: HTMLElement | null) => {
    lastTrigger = trigger ?? (document.activeElement as HTMLElement | null);
    overlay.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    window.setTimeout(() => input?.focus(), 20);
    try {
      await loadSearchIndex(indexUrl);
    } catch {
      if (statusEl) {
        statusEl.textContent = 'Нажмите «Найти», чтобы перейти на страницу поиска.';
      }
    }
  };

  document.querySelectorAll<HTMLElement>('[data-search-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openSearch(btn);
    });
  });

  overlay.querySelectorAll<HTMLElement>('[data-search-close]').forEach((el) => {
    el.addEventListener('click', closeSearch);
  });

  const renderHits = (hits: SearchDoc[], query: string) => {
    if (!resultsEl || !statusEl) return;
    activeIndex = -1;
    if (!query.trim()) {
      resultsEl.innerHTML = '';
      statusEl.textContent =
        'Начните вводить запрос — поиск работает по услугам, врачам, прайс-листу, журналу и частым вопросам.';
      return;
    }

    if (hits.length === 0) {
      resultsEl.innerHTML = '';
      statusEl.textContent = `По запросу «${query}» точных совпадений не найдено. Попробуйте более короткое слово.`;
      return;
    }

    statusEl.textContent = `Найдено результатов: ${hits.length}`;
    resultsEl.innerHTML = hits
      .map(
        (hit) => `
        <a href="${escapeHtml(hit.url)}" class="search-hit" data-search-hit>
          <span>
            <span class="search-hit__title">${escapeHtml(hit.title)}</span>
            <span class="search-hit__snippet">${escapeHtml(hit.snippet)}</span>
          </span>
          <span class="search-hit__badge">${escapeHtml(hit.typeLabel)}</span>
        </a>`
      )
      .join('');
  };

  input?.addEventListener('input', async () => {
    const q = input.value;
    try {
      const docs = await loadSearchIndex(indexUrl);
      const hits = searchDocuments(docs, q, 8);
      renderHits(hits, q);
    } catch {
      // fallback form submit remains available
    }
  });

  overlay.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
      return;
    }

    if (!resultsEl) return;
    const items = Array.from(resultsEl.querySelectorAll<HTMLAnchorElement>('[data-search-hit]'));
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      items.forEach((el, idx) => el.classList.toggle('is-focused', idx === activeIndex));
      items[activeIndex]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = activeIndex <= 0 ? items.length - 1 : activeIndex - 1;
      items.forEach((el, idx) => el.classList.toggle('is-focused', idx === activeIndex));
      items[activeIndex]?.focus();
    }
  });

  if (!globalKeydownBound) {
    globalKeydownBound = true;
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      const activeOverlay = document.querySelector<HTMLElement>('#search-overlay');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const trigger = document.querySelector<HTMLElement>('[data-search-open]');
        trigger?.click();
        return;
      }
      if (e.key === 'Escape') {
        if (activeOverlay && !activeOverlay.hidden) {
          activeOverlay.querySelector<HTMLElement>('[data-search-close]')?.click();
        }
        const megaToggle = document.querySelector<HTMLButtonElement>('[data-mega-toggle]');
        const megaPanel = document.querySelector<HTMLElement>('[data-mega-panel]');
        if (megaToggle && megaPanel && !megaPanel.hidden) {
          megaToggle.setAttribute('aria-expanded', 'false');
          megaPanel.hidden = true;
          megaToggle.focus();
        }
        const mobToggle = document.querySelector<HTMLButtonElement>('[data-mobile-toggle]');
        const mobDrawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
        if (mobToggle && mobDrawer && !mobDrawer.hidden) {
          mobToggle.setAttribute('aria-expanded', 'false');
          mobDrawer.hidden = true;
          document.documentElement.style.overflow = '';
          mobToggle.focus();
        }
      }
    });
  }
}

function initScrollRevealsAndProgress() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealNodes = document.querySelectorAll<HTMLElement>('[data-reveal]');

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealNodes.forEach((el) => io.observe(el));
  }

  // Reading progress bar fallback when CSS animation-timeline: scroll() is not supported
  const progressBar = document.querySelector<HTMLElement>('[data-reading-progress]');
  if (progressBar && !CSS.supports('animation-timeline: scroll()')) {
    const updateProgress = () => {
      const docEl = document.documentElement;
      const scrollable = docEl.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.setProperty('--read-progress', ratio.toFixed(4));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
  }
}

function initHeroCursorAura() {
  const hero = document.querySelector<HTMLElement>('[data-hero-aura-stage]');
  const follower = document.querySelector<HTMLElement>('[data-hero-aura-follow]');
  if (!hero || !follower) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reducedMotion) return;

  let targetX = 0;
  let targetY = 0;
  let rafId = 0;

  const apply = () => {
    rafId = 0;
    follower.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
  };

  hero.addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = relX * 38;
      targetY = relY * 28;
      if (!rafId) {
        rafId = window.requestAnimationFrame(apply);
      }
    },
    { passive: true }
  );
}

function initCookieBanner() {
  const banner = document.querySelector<HTMLElement>('#cookie-banner');
  if (!banner) return;

  try {
    if (localStorage.getItem('aura_cookie_ack') === '1') {
      banner.hidden = true;
      return;
    }
  } catch {
    return;
  }

  banner.hidden = false;
  banner.querySelector<HTMLButtonElement>('[data-cookie-accept]')?.addEventListener('click', () => {
    banner.hidden = true;
    try {
      localStorage.setItem('aura_cookie_ack', '1');
    } catch {
      // ignore
    }
  });
}

function bootGlobal() {
  document.documentElement.style.overflow = '';
  initPageContextBooking();
  initHeaderAndMenus();
  initSearchOverlay();
  initScrollRevealsAndProgress();
  initHeroCursorAura();
  initCookieBanner();
}

document.addEventListener('astro:page-load', bootGlobal);
