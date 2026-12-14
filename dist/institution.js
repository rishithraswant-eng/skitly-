// Institution search: turns the plain institution input into a combobox with
// suggestions from a list of Indian institutions. Free text is always allowed.
import { INSTITUTIONS } from './institutions.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = v => String(v || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// The full AISHE directory (50k+ rows) loads on first use; the curated list ranks first.
let pool = INSTITUTIONS;
let fullLoad = null;
function loadFull() {
  fullLoad ||= fetch('./data/institutions-india.json')
    .then(r => (r.ok ? r.json() : []))
    .then(rows => {
      const have = new Set(INSTITUTIONS.map(i => norm(i.name)));
      const extra = [];
      for (const [name, place] of rows) {
        if (have.has(norm(name))) continue;
        extra.push({ name, place, keys: norm(name + ' ' + place), full: true });
      }
      pool = INSTITUTIONS.concat(extra);
      return pool.length;
    })
    .catch(() => pool.length);
  return fullLoad;
}
export const institutionCount = () => pool.length;

const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

function search(query, limit = 8) {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(' ');
  const scored = [];
  for (const inst of pool) {
    if (!words.every(w => inst.keys.includes(w))) continue;
    const name = norm(inst.name);
    const short = norm((inst.name.match(/\(([^)]+)\)/) || [])[1]);
    let score = 4;
    if (short && short.startsWith(q)) score = 0;
    else if (name.startsWith(q)) score = 1;
    else if (inst.keys.split(' ').some(k => k === q)) score = 2;
    else if (name.split(' ').some(w => w.startsWith(words[0]))) score = 3;
    scored.push([score + (inst.full ? 0.5 : 0), inst.name.length, inst]);
  }
  return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, limit).map(x => x[2]);
}

function highlight(text, query) {
  const words = norm(query).split(' ').filter(w => w.length > 1);
  if (!words.length) return esc(text);
  const re = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return esc(text).replace(re, '<mark>$1</mark>');
}

export function enhanceInstitution(input) {
  const wrap = document.createElement('div');
  wrap.className = 'c-select c-combo';
  input.parentNode.insertBefore(wrap, input);
  const icon = document.createElement('span');
  icon.className = 'c-combo-icon';
  icon.innerHTML = searchIcon;
  const list = document.createElement('ul');
  list.className = 'c-select-list c-combo-list';
  list.id = `${input.id}-list`;
  list.setAttribute('role', 'listbox');
  wrap.append(icon, input, list);
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', list.id);
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('spellcheck', 'false');
  input.placeholder = 'Search your college or university';

  let results = [];
  let active = -1;

  function open() { wrap.classList.add('is-open'); input.setAttribute('aria-expanded', 'true'); }
  function close() { wrap.classList.remove('is-open'); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; }

  function render() {
    const q = input.value.trim();
    loadFull();
    results = q.length < 2 ? [] : search(q);
    if (q.length < 2) {
      list.innerHTML = `<li class="c-combo-hint" role="presentation">Type a name, city or short form like VIT, IITB or DU. ${pool.length.toLocaleString('en-IN')} Indian institutions.</li>`;
    } else if (!results.length) {
      list.innerHTML = `<li class="c-combo-hint" role="presentation">No match in the list. We’ll use “${esc(q)}” as you typed it.</li>`;
    } else {
      list.innerHTML = results.map((r, i) => `<li role="option" id="${list.id}-${i}" data-index="${i}" aria-selected="false"><span class="c-option-text"><span>${highlight(r.name, q)}</span><small>${esc(r.place)}</small></span></li>`).join('');
    }
    active = -1;
    open();
  }

  function setActive(i) {
    const items = list.querySelectorAll('[role=option]');
    if (!items.length) return;
    active = (i + items.length) % items.length;
    items.forEach((li, n) => li.classList.toggle('is-active', n === active));
    input.setAttribute('aria-activedescendant', items[active].id);
    items[active].scrollIntoView({ block: 'nearest' });
  }

  function choose(i) {
    const pick = results[i];
    if (!pick) return;
    input.value = pick.name;
    close();
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  input.addEventListener('input', render);
  input.addEventListener('focus', () => loadFull().then(() => { if (document.activeElement === input) render(); }), { once: true });
  input.addEventListener('focus', () => { input.select(); render(); });
  input.addEventListener('keydown', e => {
    const isOpen = wrap.classList.contains('is-open');
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!isOpen) render(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter' && isOpen && active >= 0) { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape' && isOpen) { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close();
  });
  list.addEventListener('pointerdown', e => e.preventDefault());
  list.addEventListener('pointermove', e => { const li = e.target.closest('[role=option]'); if (li && Number(li.dataset.index) !== active) setActive(Number(li.dataset.index)); });
  list.addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (li) choose(Number(li.dataset.index)); });
  input.addEventListener('blur', close);
}
