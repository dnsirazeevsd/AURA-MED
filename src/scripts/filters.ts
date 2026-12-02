function normalizeText(str: string): string {
  return str.toLowerCase().replace(/ё/g, 'е').trim();
}

function initDoctorsFilter() {
  const root = document.querySelector<HTMLElement>('[data-doctors-filter-root]');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';

  const dirBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-doc-dir]'));
  const srvSelect = root.querySelector<HTMLSelectElement>('[data-doc-service]');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-doc-card]'));
  const statusEl = root.querySelector<HTMLElement>('[data-doc-status]');
  const emptyEl = root.querySelector<HTMLElement>('[data-doc-empty]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-doc-reset]');

  let currentDir = 'all';

  const apply = () => {
    const selectedService = srvSelect?.value || 'all';
    let visibleCount = 0;

    cards.forEach((card) => {
      const dir = card.dataset.direction || '';
      const services = (card.dataset.services || '').split(',').filter(Boolean);
      const matchDir = currentDir === 'all' || dir === currentDir;
      const matchSrv = selectedService === 'all' || services.includes(selectedService);
      const show = matchDir && matchSrv;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (statusEl) {
      statusEl.textContent = `Показано специалистов: ${visibleCount} из ${cards.length}`;
    }
    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
  };

  dirBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentDir = btn.dataset.docDir || 'all';
      dirBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      apply();
    });
  });

  srvSelect?.addEventListener('change', apply);

  resetBtn?.addEventListener('click', () => {
    currentDir = 'all';
    if (srvSelect) srvSelect.value = 'all';
    dirBtns.forEach((b) => {
      const active = b.dataset.docDir === 'all';
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    apply();
  });
}

function initPricesFilter() {
  const root = document.querySelector<HTMLElement>('[data-prices-root]');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';

  const searchInput = root.querySelector<HTMLInputElement>('[data-price-search]');
  const dirBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-price-dir]'));
  const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-price-group]'));
  const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-price-row]'));
  const countEl = root.querySelector<HTMLElement>('[data-price-count]');
  const emptyEl = root.querySelector<HTMLElement>('[data-price-empty]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-price-reset]');

  let currentDir = 'all';

  const params = new URLSearchParams(window.location.search);
  const initialQ = params.get('q');
  if (initialQ && searchInput) {
    searchInput.value = initialQ;
  }

  const apply = () => {
    const q = normalizeText(searchInput?.value || '');
    let totalVisible = 0;

    rows.forEach((row) => {
      const dir = row.dataset.direction || '';
      const hay = normalizeText(row.dataset.search || '');
      const matchDir = currentDir === 'all' || dir === currentDir;
      const matchQ = !q || hay.includes(q);
      const show = matchDir && matchQ;
      row.hidden = !show;
      if (show) totalVisible += 1;
    });

    groups.forEach((grp) => {
      const hasVisible = grp.querySelectorAll('[data-price-row]:not([hidden])').length > 0;
      grp.hidden = !hasVisible;
    });

    if (countEl) {
      countEl.textContent = `Показано позиций: ${totalVisible} из ${rows.length}`;
    }
    if (emptyEl) {
      emptyEl.hidden = totalVisible > 0;
    }
  };

  searchInput?.addEventListener('input', apply);

  dirBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentDir = btn.dataset.priceDir || 'all';
      dirBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      apply();
    });
  });

  resetBtn?.addEventListener('click', () => {
    currentDir = 'all';
    if (searchInput) searchInput.value = '';
    dirBtns.forEach((b) => {
      const active = b.dataset.priceDir === 'all';
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    apply();
    searchInput?.focus();
  });

  apply();
}

function initSimplePillFilter(rootAttr: string, btnAttr: string, itemAttr: string) {
  const root = document.querySelector<HTMLElement>(`[${rootAttr}]`);
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';

  const btns = Array.from(root.querySelectorAll<HTMLButtonElement>(`[${btnAttr}]`));
  const items = Array.from(root.querySelectorAll<HTMLElement>(`[${itemAttr}]`));

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute(btnAttr) || 'all';
      btns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      items.forEach((item) => {
        const itemVal = item.getAttribute(itemAttr) || '';
        item.hidden = !(val === 'all' || itemVal === val);
      });
    });
  });
}

function bootFilters() {
  initDoctorsFilter();
  initPricesFilter();
  initSimplePillFilter('data-blog-filter-root', 'data-blog-cat', 'data-blog-item');
  initSimplePillFilter('data-reviews-filter-root', 'data-rev-dir', 'data-rev-item');
}

document.addEventListener('astro:page-load', bootFilters);
