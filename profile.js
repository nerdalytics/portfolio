'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const dialog = byId('profile-dialog');
  const form = byId('profile-form');
  const field = byId('profile-code');
  const submit = form.querySelector('button[type="submit"]');
  const error = byId('profile-error');
  const toggle = byId('profile-toggle');
  const open = byId('profile-open');
  const heading = byId('profile-heading');
  const intro = byId('profile-intro');
  const links = document.querySelectorAll('[data-private-link]');
  const brand = document.querySelectorAll('[data-brand]');
  const publicHeading = heading.textContent;
  const publicIntro = intro.textContent;
  const closedLock = byId('shackle').getAttribute('d');
  let unlocked = false;
  let attempt = 0;
  let box = null;
  let loading;

  function bytes(text) {
    return Uint8Array.from(atob(text), ch => ch.charCodeAt(0));
  }

  async function decrypt(box, code) {
    if (!/^[\w-]{21}[AQgw]$/.test(code)) throw new Error('Invalid format');
    const raw = bytes(code.replaceAll('-', '+').replaceAll('_', '/') + '==');
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    raw.fill(0);
    const plain = await crypto.subtle.decrypt({
      name: 'AES-GCM',
      iv: box.slice(0, 12),
      additionalData: new TextEncoder().encode('portfolio-v1')
    }, key, box.slice(12));
    const data = JSON.parse(new TextDecoder().decode(plain));
    if (typeof data.name !== 'string' || typeof data.intro !== 'string') throw new Error('Invalid profile');
    for (const link of links) {
      const url = new URL(data[link.dataset.privateLink]);
      if (url.origin !== 'https://github.com' || url.username || url.password) throw new Error('Invalid link');
    }
    return data;
  }

  function render(profile) {
    unlocked = Boolean(profile);
    for (const label of brand) label.textContent = profile?.name ?? 'Portfolio';
    heading.textContent = profile?.name ?? publicHeading;
    intro.textContent = profile?.intro ?? publicIntro;
    for (const link of links) {
      if (unlocked) link.href = profile[link.dataset.privateLink];
      else link.removeAttribute('href');
    }
    byId('profile-links').hidden = !unlocked;
    byId('beacon-links').hidden = !unlocked;
    open.hidden = unlocked;
    toggle.querySelector('span').textContent = unlocked ? 'Hide profile' : 'Reveal profile';
    byId('shackle').setAttribute('d', unlocked ? 'M7 10V7a5 5 0 0 1 10 0M12 15v2' : closedLock);
    if (unlocked) toggle.removeAttribute('aria-haspopup');
    else toggle.setAttribute('aria-haspopup', 'dialog');
  }

  function clearForm() {
    attempt++;
    field.value = '';
    error.textContent = '';
    field.removeAttribute('aria-invalid');
    submit.disabled = false;
  }

  function showForm() {
    clearForm();
    dialog.showModal();
    if (!box) {
      submit.disabled = true;
      error.textContent = 'Loading profile…';
      const id = attempt;
      loading ??= loadProfile().catch(() => null);
      loading.then(value => {
        if (id !== attempt || !dialog.open) return;
        loading = null;
        if (!value) {
          error.textContent = 'Could not load the profile. Close this window and try again.';
          field.value = '';
          return;
        }
        box = value;
        error.textContent = '';
        submit.disabled = false;
      });
    }
    field.focus();
  }

  function lock() {
    if (dialog.open) dialog.close();
    clearForm();
    if (unlocked) render(null);
  }

  byId('profile-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', clearForm);
  window.addEventListener('pagehide', lock);
  window.addEventListener('pageshow', event => { if (event.persisted) lock(); });
  field.addEventListener('input', () => {
    if (!box) return;
    error.textContent = '';
    field.removeAttribute('aria-invalid');
  });
  open.addEventListener('click', showForm);
  toggle.addEventListener('click', () => unlocked ? lock() : showForm());
  byId('profile-hide').addEventListener('click', () => {
    lock();
    open.focus({preventScroll: true});
  });

  async function loadProfile() {
    const response = await fetch('profile.txt', {credentials: 'omit', cache: 'no-store', redirect: 'error'});
    if (!response.ok) throw new Error('Profile unavailable');
    const sealed = (await response.text()).trim();
    if (!sealed.startsWith('v1.')) throw new Error('Unknown profile format');
    const payload = bytes(sealed.slice(3));
    if (payload.length < 64 || payload.length > 8192) throw new Error('Invalid profile');
    return payload;
  }

  if (window.crypto?.subtle && dialog.showModal) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!box || submit.disabled || !dialog.open) return;
      const id = ++attempt;
      submit.disabled = true;
      const code = field.value.trim();
      field.value = '';
      try {
        const profile = await decrypt(box, code);
        if (id !== attempt || !dialog.open) return;
        render(profile);
        dialog.close();
        heading.focus({preventScroll: true});
        byId('about').scrollIntoView({block: 'start'});
      } catch {
        if (id !== attempt || !dialog.open) return;
        error.textContent = 'That code didn’t work. Check it and try again.';
        field.setAttribute('aria-invalid', 'true');
        field.focus();
      } finally {
        if (id === attempt) submit.disabled = false;
      }
    });
    toggle.hidden = false;
    open.hidden = false;
    loading = loadProfile().catch(() => null);
    loading.then(value => {
      if (!dialog.open) {
        box = value;
        loading = null;
      }
    });
  }
})();
