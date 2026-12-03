interface BookingCatalogData {
  formEndpoint: string;
  phoneHref: string;
  phoneFormatted: string;
  directions: Array<{ id: string; title: string; shortTitle: string }>;
  services: Array<{
    id: string;
    title: string;
    direction: string;
    duration: string;
    priceFormatted: string;
  }>;
  doctors: Array<{
    id: string;
    name: string;
    role: string;
    direction: string;
    serviceSlugs: string[];
    scheduleNote: string;
  }>;
  promos: Array<{ id: string; title: string }>;
}

const WEEKDAYS_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS_SHORT = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

function buildUpcomingDays(count = 10) {
  const days: Array<{ iso: string; label: string; sub: string }> = [];
  const base = new Date();
  for (let i = 1; i <= count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push({
      iso: `${yyyy}-${mm}-${dd}`,
      label: `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`,
      sub: WEEKDAYS_SHORT[d.getDay()],
    });
  }
  return days;
}

async function copyText(text: string): Promise<boolean> {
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

function initBookingWizard() {
  const root = document.querySelector<HTMLElement>('[data-booking-root]');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';

  const rawPayload = root.querySelector<HTMLScriptElement>('[data-booking-payload]')?.textContent;
  if (!rawPayload) return;

  let data: BookingCatalogData;
  try {
    data = JSON.parse(rawPayload) as BookingCatalogData;
  } catch {
    return;
  }

  const form = root.querySelector<HTMLFormElement>('[data-booking-form]');
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-booking-step]'));
  const stepperBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-step-nav]'));
  const navBar = root.querySelector<HTMLElement>('[data-booking-controls]');
  const prevBtn = root.querySelector<HTMLButtonElement>('[data-booking-prev]');
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-booking-next]');
  const submitBtn = root.querySelector<HTMLButtonElement>('[data-booking-submit]');
  const stepAlert = root.querySelector<HTMLElement>('[data-booking-step-alert]');
  const finalPanel = root.querySelector<HTMLElement>('[data-booking-final]');

  const dateSlotGrid = root.querySelector<HTMLElement>('[data-date-slots]');
  if (dateSlotGrid) {
    const days = buildUpcomingDays(10);
    dateSlotGrid.innerHTML = days
      .map(
        (day, idx) => `
      <label class="slot-chip">
        <input type="radio" name="date" value="${day.iso}" ${idx === 0 ? 'checked' : ''} />
        <span class="slot-chip__box">
          <span class="slot-chip__day">${day.label}</span>
          <span class="slot-chip__wk">${day.sub}</span>
        </span>
      </label>`
      )
      .join('');
  }

  if (navBar) navBar.hidden = false;
  root.classList.add('is-wizard');

  let currentStep = 0;
  let maxVisitedStep = 0;

  const getChecked = (name: string): string => {
    const el = form?.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
    return el ? el.value : '';
  };

  const setRadio = (name: string, val: string): boolean => {
    if (!val || !form) return false;
    const target = form.querySelector<HTMLInputElement>(
      `input[name="${name}"][value="${CSS.escape(val)}"]`
    );
    if (target && !target.disabled) {
      target.checked = true;
      return true;
    }
    return false;
  };

  // Filter services & doctors dynamically based on direction & service
  const filterServicesAndDoctors = () => {
    const dir = getChecked('direction');
    const srvCards = Array.from(root.querySelectorAll<HTMLElement>('[data-srv-option]'));
    let activeSrvStillValid = false;
    const currentSrv = getChecked('service');

    srvCards.forEach((card) => {
      const cardDir = card.dataset.direction || '';
      const visible = !dir || cardDir === dir;
      card.hidden = !visible;
      const inp = card.querySelector<HTMLInputElement>('input[name="service"]');
      if (inp) {
        inp.disabled = !visible;
        if (!visible && inp.checked) inp.checked = false;
        if (visible && inp.value === currentSrv && inp.checked) activeSrvStillValid = true;
      }
    });

    if (!activeSrvStillValid && dir) {
      const firstVisible = root.querySelector<HTMLInputElement>(
        '[data-srv-option]:not([hidden]) input[name="service"]'
      );
      if (firstVisible && !currentSrv) {
        // leave unselected until user picks or prefill runs
      }
    }

    const selectedSrv = getChecked('service');
    const docCards = Array.from(root.querySelectorAll<HTMLElement>('[data-doc-option]'));
    docCards.forEach((card) => {
      const docVal = card.dataset.docId || '';
      if (docVal === 'any') {
        card.hidden = false;
        return;
      }
      const docDir = card.dataset.direction || '';
      const docServices = (card.dataset.services || '').split(',').filter(Boolean);
      const matchDir = !dir || docDir === dir;
      const matchSrv = !selectedSrv || docServices.includes(selectedSrv);
      const visible = matchDir && matchSrv;
      card.hidden = !visible;
      const inp = card.querySelector<HTMLInputElement>('input[name="doctor"]');
      if (inp) {
        inp.disabled = !visible;
        if (!visible && inp.checked) {
          setRadio('doctor', 'any');
        }
      }
    });
  };

  // Pre-fill from URL query or sessionStorage context
  const applyPrefill = () => {
    const params = new URLSearchParams(window.location.search);
    let dir = params.get('direction') || '';
    let srv = params.get('service') || '';
    let doc = params.get('doctor') || '';
    const promoId = params.get('promo') || '';

    if (!dir && !srv && !doc) {
      try {
        const rawCtx = sessionStorage.getItem('aura_booking_context');
        if (rawCtx) {
          const parsed = JSON.parse(rawCtx) as {
            direction?: string;
            service?: string;
            doctor?: string;
          };
          dir = parsed.direction || '';
          srv = parsed.service || '';
          doc = parsed.doctor || '';
        }
      } catch {
        // ignore
      }
    }

    // Infer direction from service or doctor if omitted or invalid
    if (!data.directions.some((d) => d.id === dir)) {
      dir = '';
    }
    if (!dir && srv) {
      const foundSrv = data.services.find((s) => s.id === srv);
      if (foundSrv) dir = foundSrv.direction;
    }
    if (!dir && doc) {
      const foundDoc = data.doctors.find((d) => d.id === doc);
      if (foundDoc) dir = foundDoc.direction;
    }

    if (dir) setRadio('direction', dir);
    filterServicesAndDoctors();

    if (srv) setRadio('service', srv);
    filterServicesAndDoctors();

    if (doc) setRadio('doctor', doc);

    if (promoId) {
      const foundPromo = data.promos.find((p) => p.id === promoId);
      const commentEl = form?.querySelector<HTMLTextAreaElement>('textarea[name="comment"]');
      if (foundPromo && commentEl && !commentEl.value) {
        commentEl.value = `Программа: ${foundPromo.title}`;
      }
    }

    // Update live prefill banner if anything was preselected
    const prefillNote = root.querySelector<HTMLElement>('[data-booking-prefill-note]');
    if (prefillNote && (dir || srv || doc || promoId)) {
      const parts: string[] = [];
      const dirObj = data.directions.find((d) => d.id === dir);
      const srvObj = data.services.find((s) => s.id === srv);
      const docObj = data.doctors.find((d) => d.id === doc);
      if (dirObj) parts.push(dirObj.shortTitle);
      if (srvObj) parts.push(srvObj.title);
      if (docObj) parts.push(docObj.name);
      if (parts.length > 0) {
        prefillNote.textContent = `Предварительно выбрано: ${parts.join(' · ')}. Вы можете изменить любой пункт.`;
        prefillNote.hidden = false;
      }
    }
  };

  const buildSummaryData = () => {
    const dirId = getChecked('direction');
    const srvId = getChecked('service');
    const docId = getChecked('doctor') || 'any';
    const dateVal = getChecked('date');
    const timeVal = getChecked('time');
    const nameVal =
      form?.querySelector<HTMLInputElement>('input[name="patient_name"]')?.value.trim() || '';
    const phoneVal =
      form?.querySelector<HTMLInputElement>('input[name="patient_phone"]')?.value.trim() || '';
    const emailVal =
      form?.querySelector<HTMLInputElement>('input[name="patient_email"]')?.value.trim() || '';
    const commentVal =
      form?.querySelector<HTMLTextAreaElement>('textarea[name="comment"]')?.value.trim() || '';

    const dirObj = data.directions.find((d) => d.id === dirId);
    const srvObj = data.services.find((s) => s.id === srvId);
    const docObj = data.doctors.find((d) => d.id === docId);

    return {
      directionId: dirId,
      directionTitle: dirObj?.title || 'Не выбрано',
      serviceId: srvId,
      serviceTitle: srvObj?.title || 'Не выбрано',
      servicePrice: srvObj ? `${srvObj.priceFormatted} (${srvObj.duration})` : '—',
      doctorId: docId,
      doctorTitle:
        docId === 'any'
          ? 'Любой профильный специалист'
          : docObj
            ? `${docObj.name} (${docObj.role})`
            : 'Любой профильный специалист',
      date: dateVal,
      time: timeVal,
      name: nameVal,
      phone: phoneVal,
      email: emailVal,
      comment: commentVal,
    };
  };

  const renderSummaryPreview = () => {
    const summary = buildSummaryData();
    const map: Record<string, string> = {
      direction: summary.directionTitle,
      service: `${summary.serviceTitle} · ${summary.servicePrice}`,
      doctor: summary.doctorTitle,
      datetime: `${summary.date}, ${summary.time}`,
      contacts: `${summary.name}, ${summary.phone}${summary.email ? `, ${summary.email}` : ''}`,
      comment: summary.comment || 'Без дополнительных пожеланий',
    };

    Object.entries(map).forEach(([key, val]) => {
      root.querySelectorAll<HTMLElement>(`[data-summary-${key}]`).forEach((el) => {
        el.textContent = val;
      });
    });
  };

  const setFieldError = (inputName: string, message: string) => {
    const input = form?.querySelector<HTMLElement>(`[name="${inputName}"]`);
    const errEl = root.querySelector<HTMLElement>(`[data-error-for="${inputName}"]`);
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    if (errEl) {
      errEl.textContent = message;
    }
  };

  const validateStep = (stepIdx: number): boolean => {
    if (stepAlert) stepAlert.textContent = '';

    if (stepIdx === 0) {
      if (!getChecked('direction')) {
        if (stepAlert) stepAlert.textContent = 'Пожалуйста, выберите направление клиники.';
        return false;
      }
      return true;
    }

    if (stepIdx === 1) {
      if (!getChecked('service')) {
        if (stepAlert) stepAlert.textContent = 'Пожалуйста, выберите услугу или консультацию.';
        return false;
      }
      return true;
    }

    if (stepIdx === 2) {
      if (!getChecked('doctor')) {
        setRadio('doctor', 'any');
      }
      return true;
    }

    if (stepIdx === 3) {
      if (!getChecked('date') || !getChecked('time')) {
        if (stepAlert) stepAlert.textContent = 'Выберите желаемую дату и временной интервал.';
        return false;
      }
      return true;
    }

    if (stepIdx === 4) {
      let valid = true;
      let firstInvalid: HTMLElement | null = null;

      const nameInp = form?.querySelector<HTMLInputElement>('input[name="patient_name"]');
      const phoneInp = form?.querySelector<HTMLInputElement>('input[name="patient_phone"]');
      const emailInp = form?.querySelector<HTMLInputElement>('input[name="patient_email"]');
      const consentInp = form?.querySelector<HTMLInputElement>('input[name="consent"]');

      const nameVal = nameInp?.value.trim() || '';
      if (nameVal.length < 2) {
        setFieldError('patient_name', 'Укажите ваше имя (не менее 2 символов).');
        valid = false;
        firstInvalid ??= nameInp ?? null;
      } else {
        setFieldError('patient_name', '');
      }

      const phoneDigits = (phoneInp?.value || '').replace(/\D/g, '');
      if (phoneDigits.length < 10) {
        setFieldError('patient_phone', 'Введите корректный номер телефона (минимум 10 цифр).');
        valid = false;
        firstInvalid ??= phoneInp ?? null;
      } else {
        setFieldError('patient_phone', '');
      }

      const emailVal = emailInp?.value.trim() || '';
      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setFieldError('patient_email', 'Проверьте формат адреса электронной почты.');
        valid = false;
        firstInvalid ??= emailInp ?? null;
      } else {
        setFieldError('patient_email', '');
      }

      if (!consentInp?.checked) {
        setFieldError('consent', 'Необходимо согласие на обработку контактных данных.');
        valid = false;
        firstInvalid ??= consentInp ?? null;
      } else {
        setFieldError('consent', '');
      }

      if (!valid) {
        firstInvalid?.focus();
      }
      return valid;
    }

    return true;
  };

  const goToStep = (nextIdx: number, focusStep = true) => {
    currentStep = Math.max(0, Math.min(steps.length - 1, nextIdx));
    maxVisitedStep = Math.max(maxVisitedStep, currentStep);

    if (currentStep === steps.length - 1) {
      renderSummaryPreview();
    }

    steps.forEach((el, idx) => {
      const active = idx === currentStep;
      el.hidden = !active;
      el.classList.toggle('is-active-step', active);
    });

    stepperBtns.forEach((btn, idx) => {
      const active = idx === currentStep;
      btn.classList.toggle('is-current', active);
      btn.classList.toggle('is-done', idx < currentStep);
      btn.disabled = idx > maxVisitedStep;
      if (active) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });

    if (prevBtn) prevBtn.hidden = currentStep === 0;
    if (nextBtn) nextBtn.hidden = currentStep === steps.length - 1;
    if (submitBtn) submitBtn.hidden = currentStep !== steps.length - 1;

    if (stepAlert) stepAlert.textContent = '';

    if (focusStep) {
      const heading = steps[currentStep]?.querySelector<HTMLElement>('[data-step-heading]');
      heading?.focus();
    }
  };

  form?.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.name === 'direction' || target.name === 'service') {
      filterServicesAndDoctors();
    }
    if (stepAlert) stepAlert.textContent = '';
    if (target.name) setFieldError(target.name, '');
  });

  nextBtn?.addEventListener('click', () => {
    if (validateStep(currentStep)) {
      goToStep(currentStep + 1, true);
    }
  });

  prevBtn?.addEventListener('click', () => {
    goToStep(currentStep - 1, true);
  });

  stepperBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (idx <= maxVisitedStep) {
        goToStep(idx, true);
      }
    });
  });

  const formatClipboardSummary = (s: ReturnType<typeof buildSummaryData>) => {
    return [
      'AURA MED — лист предварительной записи',
      `Направление: ${s.directionTitle}`,
      `Услуга: ${s.serviceTitle} (${s.servicePrice})`,
      `Специалист: ${s.doctorTitle}`,
      `Желаемые дата и время: ${s.date}, ${s.time}`,
      `Контактное лицо: ${s.name}, ${s.phone}${s.email ? `, ${s.email}` : ''}`,
      ...(s.comment ? [`Пожелания: ${s.comment}`] : []),
    ].join('\n');
  };

  const showFinalSheet = (mode: 'sent' | 'local' | 'error', errorMessage?: string) => {
    const summary = buildSummaryData();
    renderSummaryPreview();

    if (form) form.hidden = true;
    if (navBar) navBar.hidden = true;
    if (!finalPanel) return;

    finalPanel.hidden = false;
    const titleEl = finalPanel.querySelector<HTMLElement>('[data-final-title]');
    const noteEl = finalPanel.querySelector<HTMLElement>('[data-final-note]');
    const copyBtn = finalPanel.querySelector<HTMLButtonElement>('[data-final-copy]');
    const copyStatus = finalPanel.querySelector<HTMLElement>('[data-final-copy-status]');
    const retryBtn = finalPanel.querySelector<HTMLButtonElement>('[data-final-edit]');

    if (mode === 'sent') {
      if (titleEl) titleEl.textContent = 'Запрос передан администратору';
      if (noteEl) {
        noteEl.textContent =
          'Мы получили параметры вашего визита и свяжемся по указанному номеру для подтверждения точного времени.';
      }
    } else if (mode === 'error') {
      if (titleEl) titleEl.textContent = 'Не удалось отправить запрос по сети';
      if (noteEl) {
        noteEl.textContent =
          errorMessage ||
          'Сервер приёма заявок временно недоступен. Вы можете позвонить в клинику напрямую или скопировать готовую сводку ниже.';
      }
    } else {
      // Honest offline / unconfigured endpoint mode (NEVER show a fake sent message!)
      if (titleEl) titleEl.textContent = 'Сводка вашей записи сформирована';
      if (noteEl) {
        noteEl.textContent =
          'Онлайн-передача заявок в этой конфигурации не подключена. Сохраните или скопируйте параметры ниже и свяжитесь с клиникой по телефону.';
      }
    }

    copyBtn?.addEventListener(
      'click',
      async () => {
        const ok = await copyText(formatClipboardSummary(summary));
        if (copyStatus) {
          copyStatus.textContent = ok
            ? 'Детали записи скопированы в буфер обмена.'
            : 'Выделите текст сводки вручную для копирования.';
        }
      },
      { once: false }
    );

    retryBtn?.addEventListener('click', () => {
      finalPanel.hidden = true;
      if (form) form.hidden = false;
      if (navBar) navBar.hidden = false;
      goToStep(steps.length - 1, true);
    });

    titleEl?.focus();
  };

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    for (let i = 0; i < steps.length - 1; i++) {
      if (!validateStep(i)) {
        goToStep(i, true);
        return;
      }
    }

    // Honeypot check
    const hp = form.querySelector<HTMLInputElement>('input[name="company_website"]')?.value;
    if (hp) {
      showFinalSheet('local');
      return;
    }

    const summary = buildSummaryData();
    if (!data.formEndpoint) {
      showFinalSheet('local');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Отправка…';
    }

    try {
      const response = await fetch(data.formEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          type: 'booking',
          submittedAt: new Date().toISOString(),
          ...summary,
        }),
      });

      if (!response.ok) {
        throw new Error(`Код ответа сервера: ${response.status}`);
      }
      showFinalSheet('sent');
    } catch {
      showFinalSheet(
        'error',
        'Не удалось соединиться с сервером обработки форм. Пожалуйста, воспользуйтесь кнопкой звонка или скопируйте сводку записи.'
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Сформировать запись';
      }
    }
  });

  applyPrefill();
  goToStep(0, false);
}

document.addEventListener('astro:page-load', initBookingWizard);
