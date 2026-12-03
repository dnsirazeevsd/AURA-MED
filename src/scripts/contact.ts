async function copyContactText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // clipboard unavailable
  }
  return false;
}

function initContactForm() {
  const root = document.querySelector<HTMLElement>('[data-contact-root]');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';

  const endpoint = (root.dataset.endpoint || '').trim();
  const form = root.querySelector<HTMLFormElement>('[data-contact-form]');
  const resultBox = root.querySelector<HTMLElement>('[data-contact-result]');
  const submitBtn = root.querySelector<HTMLButtonElement>('[data-contact-submit]');

  if (!form || !resultBox) return;

  const setErr = (name: string, msg: string) => {
    const inp = form.querySelector<HTMLElement>(`[name="${name}"]`);
    const err = form.querySelector<HTMLElement>(`[data-contact-err="${name}"]`);
    if (inp) {
      if (msg) inp.setAttribute('aria-invalid', 'true');
      else inp.removeAttribute('aria-invalid');
    }
    if (err) err.textContent = msg;
  };

  form.addEventListener('input', (e) => {
    const t = e.target as HTMLElement & { name?: string };
    if (t?.name) setErr(t.name, '');
  });

  form.addEventListener('change', (e) => {
    const t = e.target as HTMLElement & { name?: string };
    if (t?.name) setErr(t.name, '');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInp = form.querySelector<HTMLInputElement>('input[name="name"]');
    const contactInp = form.querySelector<HTMLInputElement>('input[name="contact"]');
    const topicInp = form.querySelector<HTMLSelectElement>('select[name="topic"]');
    const messageInp = form.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
    const consentInp = form.querySelector<HTMLInputElement>('input[name="consent"]');
    const hpInp = form.querySelector<HTMLInputElement>('input[name="website_url"]');

    let valid = true;
    let firstInvalid: HTMLElement | null = null;

    const nameVal = nameInp?.value.trim() || '';
    if (nameVal.length < 2) {
      setErr('name', 'Пожалуйста, укажите ваше имя.');
      valid = false;
      firstInvalid ??= nameInp ?? null;
    } else {
      setErr('name', '');
    }

    const contactVal = contactInp?.value.trim() || '';
    const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
    const hasPhone = contactVal.replace(/\D/g, '').length >= 10;
    if (!hasEmail && !hasPhone) {
      setErr('contact', 'Укажите телефон (не менее 10 цифр) или корректный адрес эл. почты.');
      valid = false;
      firstInvalid ??= contactInp ?? null;
    } else {
      setErr('contact', '');
    }

    const msgVal = messageInp?.value.trim() || '';
    if (msgVal.length < 10) {
      setErr('message', 'Опишите ваш вопрос чуть подробнее (от 10 символов).');
      valid = false;
      firstInvalid ??= messageInp ?? null;
    } else {
      setErr('message', '');
    }

    if (!consentInp?.checked) {
      setErr('consent', 'Требуется согласие с политикой конфиденциальности.');
      valid = false;
      firstInvalid ??= consentInp ?? null;
    } else {
      setErr('consent', '');
    }

    if (!valid) {
      firstInvalid?.focus();
      return;
    }

    const topicVal = topicInp?.value || 'Общий вопрос';
    const summaryText = [
      'AURA MED — обращение со страницы контактов',
      `Имя: ${nameVal}`,
      `Контакт для связи: ${contactVal}`,
      `Тема: ${topicVal}`,
      `Сообщение: ${msgVal}`,
    ].join('\n');

    const showOutcome = (mode: 'sent' | 'local' | 'error') => {
      form.hidden = true;
      resultBox.hidden = false;

      const titleEl = resultBox.querySelector<HTMLElement>('[data-contact-res-title]');
      const descEl = resultBox.querySelector<HTMLElement>('[data-contact-res-desc]');
      const preEl = resultBox.querySelector<HTMLElement>('[data-contact-res-summary]');
      const copyBtn = resultBox.querySelector<HTMLButtonElement>('[data-contact-copy]');
      const copyStatus = resultBox.querySelector<HTMLElement>('[data-contact-copy-status]');
      const backBtn = resultBox.querySelector<HTMLButtonElement>('[data-contact-back]');

      if (preEl) preEl.textContent = summaryText;

      if (mode === 'sent') {
        if (titleEl) titleEl.textContent = 'Обращение отправлено';
        if (descEl) {
          descEl.textContent =
            'Администратор ознакомится с сообщением и ответит в рабочие часы клиники.';
        }
      } else if (mode === 'error') {
        if (titleEl) titleEl.textContent = 'Не удалось передать сообщение по сети';
        if (descEl) {
          descEl.textContent =
            'Сервер приёма обращений недоступен. Скопируйте подготовленный текст ниже или свяжитесь с нами по телефону.';
        }
      } else {
        if (titleEl) titleEl.textContent = 'Текст обращения подготовлен';
        if (descEl) {
          descEl.textContent =
            'Внешний обработчик форм в этой конфигурации не задан. Скопируйте текст обращения или позвоните в клинику напрямую.';
        }
      }

      copyBtn?.addEventListener('click', async () => {
        const ok = await copyContactText(summaryText);
        if (copyStatus) {
          copyStatus.textContent = ok
            ? 'Текст обращения скопирован в буфер обмена.'
            : 'Выделите текст выше вручную для копирования.';
        }
      });

      backBtn?.addEventListener('click', () => {
        resultBox.hidden = true;
        form.hidden = false;
        nameInp?.focus();
      });

      titleEl?.focus();
    };

    // Honeypot
    if (hpInp?.value) {
      showOutcome('local');
      return;
    }

    if (!endpoint) {
      showOutcome('local');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Отправка…';
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          type: 'contact',
          submittedAt: new Date().toISOString(),
          name: nameVal,
          contact: contactVal,
          topic: topicVal,
          message: msgVal,
        }),
      });
      if (!res.ok) throw new Error('HTTP Error');
      showOutcome('sent');
    } catch {
      showOutcome('error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить обращение';
      }
    }
  });
}

document.addEventListener('astro:page-load', initContactForm);
