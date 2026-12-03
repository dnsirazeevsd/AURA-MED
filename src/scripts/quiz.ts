interface QuizCategoryPayload {
  id: string;
  title: string;
  direction: string;
  quizSummary: string;
  url: string;
  bookingHref: string;
  services: Array<{
    title: string;
    duration: string;
    price: string;
    url: string;
  }>;
}

function initQuizzes() {
  const roots = document.querySelectorAll<HTMLElement>('[data-quiz-root]');
  roots.forEach((root) => {
    if (root.dataset.quizReady === 'true') return;
    root.dataset.quizReady = 'true';

    const rawData = root.querySelector<HTMLScriptElement>('[data-quiz-payload]')?.textContent;
    if (!rawData) return;

    let categories: Record<string, QuizCategoryPayload>;
    try {
      categories = JSON.parse(rawData) as Record<string, QuizCategoryPayload>;
    } catch {
      return;
    }

    const interactiveBox = root.querySelector<HTMLElement>('[data-quiz-interactive]');
    const fallbackBox = root.querySelector<HTMLElement>('[data-quiz-nojs]');
    if (interactiveBox) interactiveBox.hidden = false;
    if (fallbackBox) fallbackBox.hidden = true;

    const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-quiz-step]'));
    const resultPanel = root.querySelector<HTMLElement>('[data-quiz-result]');
    const progressEl = root.querySelector<HTMLElement>('[data-quiz-progress]');
    const backBtn = root.querySelector<HTMLButtonElement>('[data-quiz-back]');
    const nextBtn = root.querySelector<HTMLButtonElement>('[data-quiz-next]');
    const resetBtn = root.querySelector<HTMLButtonElement>('[data-quiz-reset]');
    const errorEl = root.querySelector<HTMLElement>('[data-quiz-error]');

    let currentStep = 0;

    const updateView = (focusHeading = false) => {
      const inResult = currentStep >= steps.length;
      steps.forEach((stepEl, idx) => {
        stepEl.hidden = inResult || idx !== currentStep;
      });
      if (resultPanel) resultPanel.hidden = !inResult;

      if (progressEl) {
        progressEl.textContent = inResult
          ? 'Рекомендация сформирована'
          : `Вопрос ${currentStep + 1} из ${steps.length}`;
      }

      if (backBtn) {
        backBtn.hidden = inResult || currentStep === 0;
      }
      if (nextBtn) {
        nextBtn.hidden = inResult;
        nextBtn.textContent =
          currentStep === steps.length - 1 ? 'Показать рекомендацию' : 'Следующий вопрос';
      }
      if (errorEl) errorEl.textContent = '';

      if (focusHeading) {
        const target = inResult
          ? resultPanel?.querySelector<HTMLElement>('[data-quiz-result-title]')
          : steps[currentStep]?.querySelector<HTMLElement>('input');
        target?.focus();
      }
    };

    const getStepValue = (stepIndex: number): string | null => {
      const checked = steps[stepIndex]?.querySelector<HTMLInputElement>('input[type="radio"]:checked');
      return checked ? checked.value : null;
    };

    const computeCategoryKey = (): string => {
      const a1 = getStepValue(0) || 'skin';
      const a2 = getStepValue(1) || 'care';
      const a3 = getStepValue(2) || 'gentle';

      if (a1 === 'skin') {
        if (a2 === 'tech' || a3 === 'texture') {
          return 'apparatnaya-kosmetologiya';
        }
        return 'dermatologiya-i-uhod';
      } else {
        if (a2 === 'tech' || a3 === 'texture') {
          return 'chekapy-i-diagnostika';
        }
        return 'preventivnaya-terapiya';
      }
    };

    const renderResult = () => {
      const key = computeCategoryKey();
      const cat = categories[key];
      if (!cat || !resultPanel) return;

      const titleEl = resultPanel.querySelector<HTMLElement>('[data-quiz-result-title]');
      const descEl = resultPanel.querySelector<HTMLElement>('[data-quiz-result-desc]');
      const listEl = resultPanel.querySelector<HTMLElement>('[data-quiz-result-services]');
      const catLink = resultPanel.querySelector<HTMLAnchorElement>('[data-quiz-result-link]');
      const bookLink = resultPanel.querySelector<HTMLAnchorElement>('[data-quiz-result-book]');

      if (titleEl) titleEl.textContent = cat.title;
      if (descEl) descEl.textContent = cat.quizSummary;
      if (catLink) catLink.href = cat.url;
      if (bookLink) bookLink.href = cat.bookingHref;

      if (listEl) {
        listEl.innerHTML = cat.services
          .map(
            (s) => `
            <li class="quiz-result__srv">
              <a href="${s.url}" class="quiz-result__srv-link">
                <span>${s.title}</span>
                <span class="tabular quiz-result__srv-meta">${s.duration} · ${s.price}</span>
              </a>
            </li>`
          )
          .join('');
      }
    };

    nextBtn?.addEventListener('click', () => {
      const val = getStepValue(currentStep);
      if (!val) {
        if (errorEl) errorEl.textContent = 'Пожалуйста, выберите один из вариантов ответа.';
        return;
      }
      if (currentStep === steps.length - 1) {
        renderResult();
      }
      currentStep += 1;
      updateView(true);
    });

    backBtn?.addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep -= 1;
        updateView(true);
      }
    });

    resetBtn?.addEventListener('click', () => {
      root.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((inp) => {
        inp.checked = false;
      });
      currentStep = 0;
      updateView(true);
    });

    // Clear validation message on selection
    root.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((inp) => {
      inp.addEventListener('change', () => {
        if (errorEl) errorEl.textContent = '';
      });
    });

    updateView(false);
  });
}

document.addEventListener('astro:page-load', initQuizzes);
