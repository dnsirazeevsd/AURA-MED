import { searchDocuments } from './global';

interface SearchDoc {
  id: string;
  type: string;
  typeLabel: string;
  title: string;
  snippet: string;
  keywords: string;
  url: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initStandaloneSearchPage() {
  const root = document.querySelector<HTMLElement>('[data-search-page-root]');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';

  const indexUrl = root.dataset.indexUrl || '/search-index.json';
  const input = root.querySelector<HTMLInputElement>('[data-page-search-input]');
  const typeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-search-type]'));
  const statusEl = root.querySelector<HTMLElement>('[data-page-search-status]');
  const resultsEl = root.querySelector<HTMLElement>('[data-page-search-results]');
  const directoryEl = root.querySelector<HTMLElement>('[data-page-search-directory]');

  let docs: SearchDoc[] = [];
  let activeType = 'all';

  const runQuery = () => {
    const q = input?.value || '';
    const trimmed = q.trim();

    const url = new URL(window.location.href);
    if (trimmed) url.searchParams.set('q', trimmed);
    else url.searchParams.delete('q');
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);

    if (!trimmed) {
      if (resultsEl) resultsEl.innerHTML = '';
      if (directoryEl) directoryEl.hidden = false;
      if (statusEl) {
        statusEl.textContent =
          'Введите ключевое слово выше или выберите нужный раздел из указателя ниже.';
      }
      return;
    }

    if (directoryEl) directoryEl.hidden = true;
    const allMatches = searchDocuments(docs, trimmed, 60);
    const filtered =
      activeType === 'all' ? allMatches : allMatches.filter((m) => m.type === activeType);

    if (statusEl) {
      statusEl.textContent =
        filtered.length > 0
          ? `По запросу «${trimmed}» найдено материалов: ${filtered.length}`
          : `По запросу «${trimmed}» совпадений не найдено. Попробуйте изменить формулировку.`;
    }

    if (resultsEl) {
      resultsEl.innerHTML = filtered
        .map(
          (item) => `
          <article class="sp-result">
            <a href="${escapeHtml(item.url)}" class="sp-result__link">
              <span class="sp-result__badge">${escapeHtml(item.typeLabel)}</span>
              <h2 class="heading-3 sp-result__title">${escapeHtml(item.title)}</h2>
              <p class="sp-result__snippet">${escapeHtml(item.snippet)}</p>
            </a>
          </article>`
        )
        .join('');
    }
  };

  (async () => {
    try {
      const res = await fetch(indexUrl);
      if (res.ok) {
        docs = (await res.json()) as SearchDoc[];
      }
    } catch {
      // keep static directory visible
    }

    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get('q');
    if (initialQ && input) {
      input.value = initialQ;
    }
    runQuery();
  })();

  input?.addEventListener('input', runQuery);

  typeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeType = btn.dataset.searchType || 'all';
      typeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      runQuery();
    });
  });
}

document.addEventListener('astro:page-load', initStandaloneSearchPage);
