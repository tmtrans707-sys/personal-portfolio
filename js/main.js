(() => {
  'use strict';

  const mobile = window.matchMedia('(max-width: 699px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#main-navigation');

  function setMenu(open, restoreFocus = false) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-label').textContent = open ? 'Закрыть меню' : 'Открыть меню';
    navigation.hidden = mobile.matches && !open;
    if (restoreFocus) toggle.focus();
  }

  function syncMenu() {
    toggle.hidden = !mobile.matches;
    if (!mobile.matches && navigation.contains(document.activeElement)) {
      setMenu(false);
      return;
    }
    const focusWasHidden = mobile.matches && navigation.contains(document.activeElement);
    setMenu(false, focusWasHidden);
  }

  toggle.addEventListener('click', () => {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  navigation.addEventListener('click', (event) => {
    if (!event.target.closest('a[href^="#"]') || !mobile.matches) return;
    // Native anchor navigation preserves URL history and CSS smooth scrolling.
    setMenu(false, true);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobile.matches && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false, true);
    }
  });
  document.addEventListener('click', (event) => {
    if (mobile.matches && !navigation.contains(event.target) && !toggle.contains(event.target)) {
      setMenu(false, navigation.contains(document.activeElement));
    }
  });
  mobile.addEventListener('change', syncMenu);
  syncMenu();

  // Native anchor links also work without JS; motion preferences apply immediately.
  function syncMotion() {
    document.documentElement.style.scrollBehavior = reducedMotion.matches ? 'auto' : 'smooth';
  }
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();

  const form = document.querySelector('#contacts form');
  const fields = [...form.querySelectorAll('input, textarea')];
  const status = document.querySelector('#form-status');
  const errors = new Map();

  fields.forEach((field) => {
    const error = document.createElement('span');
    error.id = `${field.id}-error`;
    error.className = 'field-error';
    error.hidden = true;
    field.setAttribute('aria-describedby', error.id);
    field.after(error);
    errors.set(field, error);
    field.addEventListener('input', () => {
      field.removeAttribute('aria-invalid');
      error.hidden = true;
      error.textContent = '';
      status.hidden = true;
      status.textContent = '';
    });
  });

  // Register cancellation before enabling controls: no network or URL submission.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;
    fields.forEach((field) => {
      let message = '';
      if (!field.value.trim()) message = 'Заполните это поле: пробелы не считаются текстом.';
      else if (field.type === 'email' && !field.validity.valid) message = 'Укажите адрес электронной почты, например demo@example.com.';
      const error = errors.get(field);
      error.textContent = message;
      error.hidden = !message;
      if (message) {
        field.setAttribute('aria-invalid', 'true');
        firstInvalid ??= field;
      } else {
        field.removeAttribute('aria-invalid');
      }
    });
    status.hidden = false;
    status.classList.toggle('is-error', Boolean(firstInvalid));
    if (firstInvalid) {
      status.textContent = 'Проверьте отмеченные поля. Сообщение не отправлено.';
      firstInvalid.focus();
      return;
    }
    status.textContent = 'Демонстрация: все поля заполнены корректно. Реальная отправка пока не подключена. Сообщение никуда не отправлено и не сохранено.';
  });
  form.noValidate = true;
  const submit = form.querySelector('button');
  submit.type = 'submit';
  submit.textContent = 'Проверить форму — демо';
  submit.disabled = false;
  form.querySelector('fieldset').disabled = false;

  const revealTargets = [...document.querySelectorAll('section > h1, section > h2, #hero > p, #hero > a, #projects article, #contacts form')];
  const animations = new Set();
  revealTargets.forEach((element) => { element.dataset.reveal = 'pending'; });
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        element.dataset.reveal = 'visible';
        // Content stays visible if animation support is unavailable or JS stops.
        if (typeof element.animate === 'function') {
          const animation = element.animate([
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ], { duration: 420, easing: 'cubic-bezier(.2,.65,.3,1)' });
          animations.add(animation);
          animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
        }
        observer.unobserve(element);
      });
    }, { threshold: 0.08 });
    revealTargets.forEach((element) => observer.observe(element));
    reducedMotion.addEventListener('change', () => {
      if (!reducedMotion.matches) return;
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
      revealTargets.forEach((element) => { element.dataset.reveal = 'visible'; });
    });
  } else {
    revealTargets.forEach((element) => { element.dataset.reveal = 'visible'; });
  }
})();
