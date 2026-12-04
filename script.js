(() => {
  'use strict';

  const { brand, contacts, booking: bookingConfig, services, masters, categories, gallery } = window.STUDIO_CONFIG;
  const get = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const mobileMenu = matchMedia('(max-width: 850px)');
  const brandName = brand.name + ' ' + brand.detail;

  function element(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  for (const [selector, value] of [
    ['[data-brand]', brand.name],
    ['[data-brand-detail]', brand.detail],
    ['[data-city]', contacts.city],
    ['[data-address]', contacts.address],
    ['[data-hours]', contacts.hours + (contacts.demo ? ' (демо)' : '')]
  ]) {
    for (const node of all(selector)) {
      node.textContent = value;
      node.hidden = !value;
    }
  }
  for (const mark of all('.wordmark')) mark.setAttribute('aria-label', brandName + ', начало страницы');

  const telegramUsername = bookingConfig.telegramUsername.trim();
  const telegram = /^[a-zA-Z0-9_]{5,32}$/.test(telegramUsername) ? new URL('https://t.me/' + telegramUsername) : null;
  if (telegram) {
    const contactLink = get('[data-telegram]');
    contactLink.href = telegram.href;
    contactLink.hidden = false;
    get('[data-contact-status]').hidden = true;
    get('#booking-mode').textContent = 'Запись через Telegram';
    get('#booking-description').textContent = 'Подготовьте сообщение администратору и проверьте его перед переходом в Telegram.';
    get('#preview-note').textContent = 'Telegram получит текст черновика после перехода. Отправьте сообщение вручную и дождитесь подтверждения студии.';
  } else {
    get('[data-contact-status]').textContent = contacts.demo ? 'Демонстрационные контакты' : 'Связь со студией пока недоступна';
  }

  const nav = get('#primary-nav');
  const menuToggle = get('.menu-toggle');

  function setMenu(open, restoreFocus = false) {
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (restoreFocus) menuToggle.focus();
  }

  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !mobileMenu.matches) return;
    setMenu(false);
    const section = get(link.hash);
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.site-header')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true);
  });
  mobileMenu.addEventListener('change', () => setMenu(false));

  const priceList = get('#price-list');
  const formatPrice = new Intl.NumberFormat('ru-RU');
  for (const service of services) {
    const item = element('li');
    const button = element('button');
    button.type = 'button';
    button.dataset.book = '';
    button.dataset.service = service.id;
    button.append(element('span', '', service.title), element('span', '', (service.from ? 'от ' : '') + formatPrice.format(service.price) + ' ₽'));
    item.append(button);
    priceList.append(item);
  }

  const teamGrid = get('#team-grid');
  for (const master of masters) {
    const card = element('article', 'master reveal');
    const photo = element('img');
    photo.src = master.image;
    photo.alt = 'Демонстрационный портрет мастера ' + master.name;
    photo.loading = 'lazy';
    photo.decoding = 'async';
    photo.width = 502;
    photo.height = 640;
    const button = element('button', 'master-book', 'Записаться к мастеру');
    button.type = 'button';
    button.dataset.book = '';
    button.dataset.master = master.id;
    button.setAttribute('aria-label', 'Записаться к мастеру: ' + master.name);
    card.append(photo, element('h3', '', master.name), element('p', '', master.specialty), button);
    teamGrid.append(card);
  }

  const filters = get('#filters');
  const galleryGrid = get('#gallery-grid');
  const galleryStatus = get('#gallery-status');
  const categoryLabels = new Map(categories.map((category) => [category.id, category.label]));
  let visibleWorks = [];
  let activeImage = 0;

  for (const category of categories) {
    const button = element('button', 'filter', category.label);
    button.type = 'button';
    button.dataset.category = category.id;
    button.setAttribute('aria-controls', galleryGrid.id);
    button.setAttribute('aria-pressed', String(category.id === 'all'));
    filters.append(button);
  }

  function showWorks(category, animate = false) {
    visibleWorks = category === 'all' ? gallery : gallery.filter((work) => work.category === category);
    galleryGrid.classList.remove('is-changing');
    galleryGrid.classList.toggle('is-filtered', category !== 'all');
    const cards = visibleWorks.map((work, index) => {
      const card = element('button', 'gallery-card');
      card.type = 'button';
      card.dataset.index = index;
      card.setAttribute('aria-label', 'Открыть работу «' + work.title + '»');
      const photo = element('span', 'gallery-photo');
      const img = element('img');
      img.src = work.image;
      img.alt = work.alt;
      img.width = 621;
      img.height = 621;
      img.loading = 'lazy';
      img.decoding = 'async';
      photo.append(img);
      card.append(photo, element('span', 'gallery-name', work.title), element('span', 'gallery-type', categoryLabels.get(work.category)));
      return card;
    });
    galleryGrid.replaceChildren(...(cards.length ? cards : [element('p', '', 'В этой категории пока нет работ.')]));
    if (animate) {
      galleryGrid.classList.add('is-changing');
      galleryStatus.textContent = categoryLabels.get(category) + '. Показано работ: ' + visibleWorks.length;
    }
  }

  filters.addEventListener('click', (event) => {
    const next = event.target.closest('.filter');
    if (!next || next.getAttribute('aria-pressed') === 'true') return;
    filters.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    next.setAttribute('aria-pressed', 'true');
    showWorks(next.dataset.category, true);
  });
  showWorks('all');

  const lightbox = get('#lightbox');
  const lightboxImage = get('#lightbox-img');
  const lightboxCaption = get('#lightbox-caption');
  const prev = get('.lightbox-prev');
  const next = get('.lightbox-next');

  function showImage(index) {
    activeImage = (index + visibleWorks.length) % visibleWorks.length;
    const work = visibleWorks[activeImage];
    lightboxImage.src = work.image;
    lightboxImage.alt = work.alt;
    lightboxCaption.textContent = work.title + ' · ' + (activeImage + 1) + ' / ' + visibleWorks.length;
    prev.hidden = next.hidden = visibleWorks.length < 2;
  }

  galleryGrid.addEventListener('click', (event) => {
    const card = event.target.closest('.gallery-card');
    if (!card) return;
    showImage(Number(card.dataset.index));
    lightbox.showModal();
  });
  prev.addEventListener('click', () => showImage(activeImage - 1));
  next.addEventListener('click', () => showImage(activeImage + 1));
  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(activeImage + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  const booking = get('#booking');
  const form = get('#booking-form');
  const { service, master, date, client } = form.elements;
  const preview = get('#booking-preview');
  const message = get('#preview-text');
  const draft = get('#telegram-draft');
  const edit = get('#edit-booking');
  let bookingOpener = null;

  service.append(new Option('Выберите услугу', ''), ...services.map((item) => new Option(item.title, item.id)));
  service.options[0].disabled = true;
  master.append(new Option('Любой мастер', 'any'), ...masters.map((item) => new Option(item.name, item.id)));

  function clearDraft() {
    form.hidden = false;
    preview.hidden = true;
    message.textContent = '';
    draft.hidden = true;
    draft.removeAttribute('href');
  }

  function resetBooking() {
    form.reset();
    service.value = '';
    master.value = 'any';
    client.setCustomValidity('');
    clearDraft();
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-book]');
    if (!trigger || booking.open) return;
    bookingOpener = nav.contains(trigger) ? menuToggle : trigger;
    setMenu(false);
    resetBooking();
    const today = new Date();
    const day = [today.getFullYear(), today.getMonth() + 1, today.getDate()];
    date.min = day.map((part) => String(part).padStart(2, '0')).join('-');
    if (trigger.dataset.service) service.value = trigger.dataset.service;
    if (trigger.dataset.master) master.value = trigger.dataset.master;
    booking.showModal();
  });

  client.addEventListener('input', () => client.setCustomValidity(''));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = client.value.trim();
    if (!name) {
      client.setCustomValidity('Введите ваше имя.');
      client.reportValidity();
      return;
    }
    const displayDate = date.value.split('-').reverse().join('.');
    const text = [
      'Здравствуйте! Хочу записаться в ' + brandName + '.',
      'Услуга: ' + service.selectedOptions[0].text,
      'Мастер: ' + master.selectedOptions[0].text,
      'Желаемая дата: ' + displayDate,
      'Имя: ' + name
    ].join('\n');
    message.textContent = text;
    if (telegram) {
      const draftUrl = new URL(telegram);
      draftUrl.searchParams.set('text', text);
      draft.href = draftUrl.href;
      draft.hidden = false;
    }
    form.hidden = true;
    preview.hidden = false;
    get('#preview-title').focus();
  });

  edit.addEventListener('click', () => {
    clearDraft();
    service.focus();
  });
  booking.addEventListener('close', () => {
    if (booking.open) return;
    resetBooking();
    bookingOpener?.focus({ preventScroll: true });
    bookingOpener = null;
  });
  window.addEventListener('pagehide', () => {
    if (booking.open) booking.close();
    resetBooking();
  });

  for (const dialog of [booking, lightbox]) {
    const close = dialog.querySelector('[data-close]');
    close.addEventListener('click', () => dialog.close());
  }
  booking.addEventListener('click', (event) => {
    if (event.target !== booking) return;
    const bounds = booking.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) booking.close();
  });

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const reveal = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }, { threshold: .12 });
    for (const node of all('.reveal')) reveal.observe(node);
  }

  const parallax = get('[data-parallax]');
  if (parallax && 'IntersectionObserver' in window) {
    let inView = false;
    let frame = 0;
    function updateShift() {
      if (!inView || !motion.matches || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = parallax.parentElement.getBoundingClientRect();
        const progress = (bounds.top + bounds.height / 2 - innerHeight / 2) / ((innerHeight + bounds.height) / 2);
        parallax.style.setProperty('--shift', (-5 + Math.min(1, Math.max(-1, progress)) * 3.5) + '%');
      });
    }
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateShift();
    }).observe(parallax.parentElement);
    window.addEventListener('scroll', updateShift, { passive: true });
    window.addEventListener('resize', updateShift);
    motion.addEventListener('change', updateShift);
  }
})();

