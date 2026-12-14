// Custom select: keeps the native <select> as the source of truth (form data,
// change events) and draws an accessible, animated listbox on top of it.
let uid = 0;
let openInstance = null;

const chevron = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const tick = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function splitText(text) {
  const [main, ...rest] = text.split(' · ');
  return { main, hint: rest.join(' · ') };
}

export function enhanceSelect(select) {
  if (select._csync) return select._csync;
  const id = `cs-${++uid}`;
  const wrap = document.createElement('div');
  wrap.className = 'c-select';
  if (select.dataset.variant) wrap.classList.add(`c-select--${select.dataset.variant}`);
  select.parentNode.insertBefore(wrap, select);
  wrap.append(select);
  select.classList.add('c-select-native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'c-select-trigger';
  button.id = `${select.id || id}-trigger`;
  button.setAttribute('role', 'combobox');
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', `${id}-list`);
  button.innerHTML = `<span class="c-select-value"></span><span class="c-select-chevron">${chevron}</span>`;

  const label = select.id && document.querySelector(`label[for="${select.id}"]`);
  if (label) {
    label.htmlFor = button.id;
    label.id ||= `${id}-label`;
    button.setAttribute('aria-labelledby', label.id);
  } else if (select.getAttribute('aria-label')) {
    button.setAttribute('aria-label', select.getAttribute('aria-label'));
  }

  const list = document.createElement('ul');
  list.className = 'c-select-list';
  list.id = `${id}-list`;
  list.setAttribute('role', 'listbox');
  list.tabIndex = -1;
  if (label) list.setAttribute('aria-labelledby', label.id);
  wrap.append(button, list);

  let active = 0;
  let typed = '';
  let typedTimer;
  const options = () => [...select.options];

  function renderList() {
    list.innerHTML = options().map((o, i) => {
      const { main, hint } = splitText(o.textContent);
      return `<li role="option" id="${id}-opt-${i}" data-index="${i}" aria-selected="${o.selected}" class="${o.selected ? 'is-selected' : ''}"><span class="c-option-text"><span>${main}</span>${hint ? `<small>${hint}</small>` : ''}</span><span class="c-option-tick">${tick}</span></li>`;
    }).join('');
  }

  function sync() {
    const opt = select.options[select.selectedIndex];
    button.querySelector('.c-select-value').textContent = opt ? splitText(opt.textContent).main : '';
    list.querySelectorAll('[role=option]').forEach((li, i) => {
      const on = i === select.selectedIndex;
      li.setAttribute('aria-selected', String(on));
      li.classList.toggle('is-selected', on);
    });
  }

  function setActive(i) {
    const items = list.querySelectorAll('[role=option]');
    if (!items.length) return;
    active = Math.max(0, Math.min(items.length - 1, i));
    items.forEach((li, n) => li.classList.toggle('is-active', n === active));
    button.setAttribute('aria-activedescendant', items[active].id);
    items[active].scrollIntoView({ block: 'nearest' });
  }

  function open() {
    if (openInstance && openInstance !== api) openInstance.close();
    renderList();
    const rect = button.getBoundingClientRect();
    const below = innerHeight - rect.bottom;
    wrap.classList.toggle('opens-up', below < Math.min(320, list.scrollHeight + 24) && rect.top > below);
    wrap.classList.add('is-open');
    button.setAttribute('aria-expanded', 'true');
    setActive(select.selectedIndex);
    openInstance = api;
  }

  function close(focus = false) {
    wrap.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
    if (openInstance === api) openInstance = null;
    if (focus) button.focus();
  }

  function choose(i) {
    if (i !== select.selectedIndex) {
      select.selectedIndex = i;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    sync();
    close(true);
    button.classList.remove('just-picked');
    void button.offsetWidth;
    button.classList.add('just-picked');
  }

  button.addEventListener('click', () => (wrap.classList.contains('is-open') ? close() : open()));
  button.addEventListener('keydown', e => {
    const isOpen = wrap.classList.contains('is-open');
    const count = select.options.length;
    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
      return;
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActive(active + 1); break;
      case 'ArrowUp': e.preventDefault(); setActive(active - 1); break;
      case 'Home': e.preventDefault(); setActive(0); break;
      case 'End': e.preventDefault(); setActive(count - 1); break;
      case 'Enter': case ' ': e.preventDefault(); choose(active); break;
      case 'Escape': e.preventDefault(); close(true); break;
      case 'Tab': close(); break;
      default:
        if (e.key.length === 1) {
          typed += e.key.toLowerCase();
          clearTimeout(typedTimer);
          typedTimer = setTimeout(() => (typed = ''), 600);
          const hit = options().findIndex(o => o.textContent.toLowerCase().startsWith(typed));
          if (hit >= 0) setActive(hit);
        }
    }
  });
  list.addEventListener('pointermove', e => {
    const li = e.target.closest('[role=option]');
    if (li && Number(li.dataset.index) !== active) setActive(Number(li.dataset.index));
  });
  list.addEventListener('click', e => {
    const li = e.target.closest('[role=option]');
    if (li) choose(Number(li.dataset.index));
  });
  select.addEventListener('change', sync);

  const api = { close, sync };
  renderList();
  sync();
  select._csync = sync;
  return sync;
}

document.addEventListener('pointerdown', e => {
  if (openInstance && !e.target.closest('.c-select.is-open')) openInstance.close();
});
addEventListener('resize', () => openInstance?.close());
