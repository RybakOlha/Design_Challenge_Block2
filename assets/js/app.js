'use strict';
const $ = id => document.getElementById(id), work = $('work'), key = 'design-challenge-block2-v2';
const fresh = () => ({ version: 2, student: '', className: '', variant: 'A', tab: 3, theme: false, A: { puzzle: {}, logic: {}, fact: {} }, B: { puzzle: {}, logic: {}, fact: {} } });
let state = fresh();
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (validState(saved))
    state = saved;
}
catch (e) { }
// Validate backups before replacing the current work.
function validState(s) {
  const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  return record(s) && s.version === 2 && typeof s.student === 'string' && typeof s.className === 'string' && typeof s.theme === 'boolean' && ['A', 'B'].includes(s.variant) && [3, 4, 5].includes(s.tab) && ['A', 'B'].every(v => {
    const r = s[v];
    return record(r) && ['puzzle', 'logic', 'fact'].every(k => r[k] === undefined || (record(r[k]) && Object.entries(r[k]).every(([id, value]) => k === 'puzzle' && /^screen[0-3]$/.test(id) ? Array.isArray(value) && value.length <= 30 && value.every(n => Number.isInteger(n) && n >= 0 && n < 16) : typeof value === 'string')));

  });
}
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    $('status').textContent = 'Збережено локально';
  }
  catch (e) {
    $('status').textContent = 'Автозбереження недоступне — експортуйте JSON';
  }
};
const current = () => state[state.variant];
const el = (tag, attrs = {}, text = '') => {
  const n = document.createElement(tag);
  if (tag === 'button')
    n.type = 'button';
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  n.textContent = text;
  return n;
};
function bindText(id, obj, k) {
  const n = $(id);
  n.value = obj[k] ?? '';
  n.oninput = () => {
    obj[k] = n.value;
    save();
  };
}
function sync() {
  for (const k of ['student', 'className'])
    bindText(k, state, k);
  $('variant').value = state.variant;
  document.body.classList.toggle('dark', state.theme);
  $('theme').setAttribute('aria-pressed', String(state.theme));
  render();
}
$('variant').onchange = e => {
  state.variant = e.target.value;

  save();
  render();
};
$('theme').onclick = () => {
  state.theme = !state.theme;
  document.body.classList.toggle('dark', state.theme);
  $('theme').setAttribute('aria-pressed', String(state.theme));
  save();
};
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  state.tab = +b.dataset.tab;
  save();
  render();
});
function render() {
  document.querySelectorAll('[data-tab]').forEach(b => {
    b.classList.toggle('active', +b.dataset.tab === state.tab);
    b.setAttribute('aria-current', +b.dataset.tab === state.tab ? 'page' : 'false');
  });

  [puzzle, logic, fact][state.tab - 3]();
}
function download(name, text, type) {
  const u = URL.createObjectURL(new Blob([text], { type })), a = el('a', { href: u, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
$('json').onclick = () => download('design-challenge-block2.json', JSON.stringify(state, null, 2), 'application/json');
$('txt').onclick = () => {
  let out = `Design Challenge Digital · Block 02\nУчень: ${state.student}\nКлас: ${state.className}\n`;
  for (const v of ['A', 'B']) {
    const r = state[v];
    out += `\nВаріант ${v}\n`;
    out += extraReport(r, v);
  }
  download('design-challenge-block2.txt', out, 'text/plain;charset=utf-8');
};
$('restore').onchange = async (e) => {
  try {
    const s = JSON.parse(await e.target.files[0].text());
    if (!validState(s))
      throw Error();
    state = s;

    save();
    sync();
  }
  catch (e) {
    alert('Не вдалося відновити: некоректний JSON.');
  }
  finally {
    $('restore').value = '';
  }
};
sync();
