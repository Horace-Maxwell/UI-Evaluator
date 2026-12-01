/* Shared behaviour for the ui-build templates. Plain JavaScript, no build step, no dependencies.
   Copy it next to the page. Every feature is opt-in by an attribute, so a page uses only what it marks up:
     ?look=<id>                 preview the page in another look (templates folder only; see README.md)
     form[data-validate]        validation on submit with an error summary and messages beside each field
     [data-count-for]           a character count that counts what people see (Intl.Segmenter)
     UIProto.toast(text, undo)  a short confirmation with an optional Undo
     UIProto.store              localStorage that fails quietly (private windows, blocked storage) */
(function () {
  'use strict';

  /* 1. Look preview: ?look=warm-craft swaps the look stylesheet and loads its fonts. ------------------------------ */
  const FONTS = {
    'warm-craft': 'family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Source+Sans+3:wght@400;600',
    editorial: 'family=Instrument+Serif:ital@0;1&family=Inter:wght@400;600',
    'bold-community': 'family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;600',
    'ink-heritage': 'family=Noto+Serif:wght@600;700&family=Noto+Sans:wght@400;600',
    'nature-calm': 'family=Cormorant+Garamond:wght@600;700&family=Nunito+Sans:wght@400;600',
    'modern-bright': 'family=Plus+Jakarta+Sans:wght@400;600;800',
    'friendly-material': 'family=Roboto+Flex:opsz,wght@8..144,400;8..144,500;8..144,600',
    'product-dark': 'family=Inter:wght@400;500;600',
  };
  const lookLink = document.getElementById('look');
  const wanted = new URLSearchParams(location.search).get('look');
  if (lookLink && wanted && /^[a-z-]+$/.test(wanted)) {
    lookLink.href = lookLink.getAttribute('href').replace(/[a-z-]+\.css$/, wanted + '.css');
    if (FONTS[wanted]) {
      const f = document.createElement('link');
      f.rel = 'stylesheet';
      f.href = 'https://fonts.googleapis.com/css2?' + FONTS[wanted] + '&display=swap';
      document.head.appendChild(f);
    }
    // Keep the look when following links between templates.
    document.querySelectorAll('a[href$=".html"]').forEach((a) => { a.href = a.getAttribute('href') + '?look=' + wanted; });
  }

  /* 2. Storage that never throws. ---------------------------------------------------------------------------------- */
  const store = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } },
    remove(key) { try { localStorage.removeItem(key); } catch { /* nothing kept, nothing to remove */ } },
  };

  /* 3. Character counts that count what people see: one Chinese character or one emoji counts once. ------------- */
  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const length = (s) => (seg ? Array.from(seg.segment(s)).length : Array.from(s).length);
  document.querySelectorAll('[data-count-for]').forEach((out) => {
    const field = document.getElementById(out.dataset.countFor);
    const max = Number(field?.dataset.maxChars || 0);
    if (!field || !max) return;
    const update = () => {
      const left = max - length(field.value);
      out.textContent = left >= 0 ? `${left} characters left` : `${-left} characters too many`;
      out.classList.toggle('error-message', left < 0);
    };
    field.addEventListener('input', update);
    update();
  });

  /* 4. Validation on submit (forms.md): summary at the top, the same message beside the field, nothing cleared. -- */
  // Postel's law: accept what people type (spaces, dashes, brackets in a phone number) and normalise it here.
  const normalise = (field) => (field.dataset.normalise === 'digits' ? field.value.replace(/[\s\-().]/g, '') : field.value.trim());

  function fieldError(field) {
    const label = field.dataset.label || field.labels?.[0]?.textContent.replace(/\(optional\)/i, '').trim() || field.name;
    const value = normalise(field);
    if (field.type === 'checkbox' && field.required && !field.checked) return field.dataset.errorRequired || `${label}: tick the box to continue`;
    if (field.required && !value) return field.dataset.errorRequired || `${label}: enter your answer`;
    if (!value) return null;
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return field.dataset.errorFormat || `${label}: enter an email address like name@domain.com`;
    if (field.dataset.pattern && !new RegExp(`^(?:${field.dataset.pattern})$`).test(value)) return field.dataset.errorFormat || `${label}: check the format`;
    if (field.dataset.maxChars && length(field.value) > Number(field.dataset.maxChars)) return `${label}: use ${field.dataset.maxChars} characters or fewer`;
    return null;
  }

  function groupError(group) {
    if (!group.hasAttribute('data-required')) return null;
    return group.querySelector('input:checked') ? null : group.dataset.errorRequired || `${group.querySelector('legend')?.textContent.trim()}: choose one`;
  }

  function setMessage(anchor, id, text) {
    let msg = document.getElementById(id);
    if (!text) { msg?.remove(); return; }
    if (!msg) {
      msg = document.createElement('p');
      msg.id = id;
      msg.className = 'error-message';
      anchor.insertAdjacentElement('beforebegin', msg);
    }
    msg.textContent = text;
  }

  function describe(el, id, on) {
    const ids = new Set((el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    on ? ids.add(id) : ids.delete(id);
    ids.size ? el.setAttribute('aria-describedby', [...ids].join(' ')) : el.removeAttribute('aria-describedby');
  }

  /** Validates the form (or only the part inside `scope`) and returns the list of errors shown. */
  function validate(form, scope = form) {
    const errors = [];
    scope.querySelectorAll('fieldset[data-required]').forEach((group) => {
      const text = groupError(group);
      const id = `${group.id || group.querySelector('input').name}-error`;
      setMessage(group.querySelector('legend').nextElementSibling, id, text);
      const first = group.querySelector('input');
      group.querySelectorAll('input').forEach((i) => describe(i, id, !!text));
      if (text) errors.push({ text, target: first });
    });
    scope.querySelectorAll('input:not([type=radio]):not([type=hidden]), select, textarea').forEach((field) => {
      if (field.closest('fieldset[data-required]') || field.disabled) return;
      const text = fieldError(field);
      const id = `${field.id}-error`;
      const anchor = field.type === 'checkbox' ? field.closest('.choice') || field : field;
      setMessage(anchor, id, text);
      describe(field, id, !!text);
      text ? field.setAttribute('aria-invalid', 'true') : field.removeAttribute('aria-invalid');
      if (text) errors.push({ text, target: field });
    });

    const summary = form.querySelector('[data-error-summary]');
    if (summary) {
      summary.hidden = errors.length === 0;
      if (errors.length) {
        summary.innerHTML = '';
        const h = document.createElement('h2');
        h.textContent = errors.length === 1 ? 'There is a problem' : `There are ${errors.length} problems`;
        const ul = document.createElement('ul');
        errors.forEach((e) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = `#${e.target.id}`;
          a.textContent = e.text;
          a.addEventListener('click', (ev) => { ev.preventDefault(); e.target.focus(); });
          li.append(a);
          ul.append(li);
        });
        summary.append(h, ul);
        summary.focus();
      }
    }
    return errors;
  }

  document.querySelectorAll('form[data-validate]').forEach((form) => {
    form.noValidate = true;
    // A format mistake that is certain is shown when the person leaves the field; nothing is checked while typing.
    form.addEventListener('focusout', (ev) => {
      const f = ev.target;
      if (f.type === 'email' && f.value && fieldError(f)) validateOne(f);
    });
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (form.dataset.sending === 'true') return; // a second press never sends twice
      if (validate(form).length) return;
      form.dispatchEvent(new CustomEvent('valid-submit', { detail: new FormData(form) }));
    });
  });

  function validateOne(field) {
    const text = fieldError(field);
    const id = `${field.id}-error`;
    setMessage(field, id, text);
    describe(field, id, !!text);
    text ? field.setAttribute('aria-invalid', 'true') : field.removeAttribute('aria-invalid');
  }

  /* 5. A confirmation that stays long enough to read, with an optional Undo (tools.md). ------------------------- */
  let toastTimer;
  function toast(text, onUndo) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    el.innerHTML = '';
    const p = document.createElement('p');
    p.textContent = text;
    el.append(p);
    if (onUndo) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn--secondary';
      b.textContent = 'Undo';
      b.addEventListener('click', () => { onUndo(); el.hidden = true; });
      el.append(b);
    }
    el.hidden = false;
    clearTimeout(toastTimer);
    // At least about 5 seconds; it stays while the pointer or focus is on it.
    const hide = () => { if (!el.matches(':hover, :focus-within')) el.hidden = true; else toastTimer = setTimeout(hide, 2000); };
    toastTimer = setTimeout(hide, 7000);
  }

  window.UIProto = { validate, toast, store, length };
})();
