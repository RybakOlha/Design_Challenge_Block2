'use strict';
// Interactive modules 04–06.
function moduleData(k) {
  const r = current();
  return r[k] ?? (r[k] = {});
}
function field(parent, r, k, label, area = true) {
  const l = el('label', {}, label), n = el(area ? 'textarea' : 'input');
  n.value = r[k] ?? '';
  n.oninput = () => {
    r[k] = n.value;
    save();
  };
  l.append(n);
  parent.append(l);
  return n;
}
function puzzle() {
  const r = moduleData('puzzle');
  const a = state.variant === 'A';
  const base = ['Логотип', 'Навігація', 'Hero-блок', 'Пошук', 'Категорії', a ? 'Картка товару' : 'Картка курсу', 'Фільтри', 'Підвал', 'Переваги', 'Хлібні крихти', 'Пагінація', 'Відгуки', a ? 'Кошик' : 'Профіль', 'Рекламний банер', 'Друге меню', 'Другий логотип'];
  const order = a ? base.map((_, i) => i) : [...Array.from({length:12}, (_, i) => i + 4), 0, 1, 2, 3];
  const names = order.map(i => base[i]);
  const previews = [a ? 'NORD.' : 'StudyFlow', 'Головна · Каталог · Контакти', 'Відкрийте нове →', '⌕ Пошук…', '▦  ▦  ▦', '▧  Назва  →', '☷ Категорія · Ціна', 'Контакти · ©', '✓  ✓  ✓', 'Головна / Каталог', '‹ 1 2 3 ›', '★★★★★', a ? '▢ 0' : '◉ ID', 'АКЦІЯ!', 'Меню 2 · Посилання', a ? 'NORD+' : 'StudyFlow+'];
  work.innerHTML = `<article><h2>04 / Design Puzzle</h2>
    <p>20 хв · 12 балів · ${a ? 'NORD — магазин меблів' : 'StudyFlow — освітня платформа'}</p>
    <p>Ви — UI/UX-дизайнер. Колега підготував окремі фрагменти сайту, серед яких є зайві. Відновіть чотири структури сторінок, не використовуючи Figma.</p>
    <h3>Послідовність виконання</h3>
    <ol><li>Дослідіть усі 16 фрагментів: визначте їх призначення. Не обов’язково використовувати всі.</li><li>Оберіть фрагмент у бібліотеці. Він виділиться кольором.</li><li>Натисніть «Додати вибраний» під потрібним екраном або перетягніть фрагмент у його рамку.</li><li>Спочатку створіть головну Desktop: вона знайомить із сайтом. Потім каталог Desktop: він допомагає знайти й обрати товар або курс. Адаптуйте обидві сторінки для Mobile, продумавши порядок, навігацію та колонки. Стрілками змінюйте порядок, кнопкою × вилучайте блоки.</li><li>Для кожного екрана визначте тип навігації та кількість колонок. Заповніть усі п’ять полів обґрунтування. Повторне використання фрагментів дозволено.</li></ol>
    <h3>Бібліотека: 16 фрагментів</h3><div id="palette" class="palette"></div><p id="chosen" role="status"></p>
    <h3>Чотири робочі екрани</h3><div id="screens" class="screen-grid"></div>
    <h3>Обґрунтування</h3><div id="reason"></div><p>Добір, структура, адаптація, аргументація — по 3 бали. Оцінює вчитель.</p></article>`;
  let chosen = 0;
  function preview(id) {
    return el('span', {class: 'mini fragment-' + order[id]}, previews[order[id]]);
  }
  function select(id) {
    chosen = id;
    $('chosen').textContent = 'Вибрано: ' + (id + 1) + '. ' + names[id];
    $('palette').querySelectorAll('button').forEach((b, i) => {
      b.classList.toggle('active', i === id);
      b.setAttribute('aria-pressed', String(i === id));
    });
  }
  names.forEach((name, i) => {
    const b = el('button', {draggable:'true', class:'fragment'});
    b.append(preview(i), el('span', {}, `${i + 1}. ${name}`));
    b.onclick = () => select(i);
    b.ondragstart = e => e.dataTransfer.setData('text/plain', String(i));
    $('palette').append(b);
  });
  select(0);
  ['Головна · Desktop', 'Каталог · Desktop', 'Головна · Mobile', 'Каталог · Mobile'].forEach((title, j) => {
    const k = 'screen' + j;
    if (!Array.isArray(r[k])) r[k] = [];
    const section = el('section', {class:'screen-box'});
    const body = el('div', {class:'wire ' + (j > 1 ? 'mobile' : 'desktop')});
    const add = el('button', {class:'primary'}, 'Додати вибраний');
    const clear = el('button', {}, 'Очистити екран');
    section.append(el('h4', {}, title), body, add, clear);
    $('screens').append(section);
    const nav = field(section, r, 'nav' + j, 'Тип навігації (меню, hamburger тощо)', false);
    const cols = field(section, r, 'cols' + j, 'Кількість колонок карток', false);
    cols.type = 'number'; cols.min = '1'; cols.max = '12';
    function draw() {
      body.replaceChildren();
      if (!r[k].length) body.append(el('p', {class:'empty'}, 'Перетягніть сюди або натисніть «Додати вибраний».'));
      r[k].forEach((id, i) => {
        const row = el('div', {class:'placed'});
        row.append(preview(id), el('span', {}, `${id + 1}. ${names[id]}`));
        const controls = el('div', {class:'controls'});
        for (const [symbol, delta] of [['↑', -1], ['↓', 1], ['×', 0]]) {
          const b = el('button', {'aria-label': `${symbol === '×' ? 'Видалити' : symbol === '↑' ? 'Вище' : 'Нижче'}: ${names[id]}`}, symbol);
          b.disabled = delta !== 0 && (i + delta < 0 || i + delta >= r[k].length);
          b.onclick = () => {
            if (!delta) r[k].splice(i, 1);
            else [r[k][i], r[k][i + delta]] = [r[k][i + delta], r[k][i]];
            save(); draw();
          };
          controls.append(b);
        }
        row.append(controls); body.append(row);
      });
    }
    function insert(id) {
      if (Number.isInteger(id) && id >= 0 && id < 16 && r[k].length < 30) { r[k].push(id); save(); draw(); }
    }
    add.onclick = () => insert(chosen);
    clear.onclick = () => { if (confirm('Очистити цей екран?')) { r[k] = []; save(); draw(); } };
    body.ondragover = e => e.preventDefault();
    body.ondrop = e => { e.preventDefault(); const v = e.dataTransfer.getData('text/plain'); if (/^\d+$/.test(v)) insert(Number(v)); };
    draw();
  });
  ['Спільні фрагменти: номери елементів, які використовуються на різних сторінках', 'Компоненти: які елементи зробите багаторазовими та чому?', 'Auto Layout: де застосуєте та яку проблему вирішите?', 'Адаптація: чому обрали саме таку навігацію та кількість колонок?', 'Зайві фрагменти: номери та причини вилучення'].forEach((q, i) => field($('reason'), r, 'reason' + i, q));
}
function logic() {
  const r = moduleData('logic'), a = state.variant === 'A';
  const base = a ? ['Обрати', 'Синій', '8'] : ['Обрати', 'Синій', '8'], next = a ? ['Детальніше', 'Чорний', '16'] : ['Перейти', 'Сірий', '12'], over = a ? ['Купити', 'Сірий', '0'] : ['Почати', 'Білий', '4'];
  work.innerHTML = `
    <article>
     <h2>
      05 / Figma Logic
     </h2>
     <p>
      15–20 хв · 12 балів. Ви — дизайнер, який має передбачити наслідки змін у макеті без відкриття Figma. Розв’яжіть чотири незалежні ситуації. Кожна — 3 бали.
     </p>
     <h3>
      1. Ефект доміно
     </h3>
     <div id="domino">
     </div>
     <h3>
      2. Ланцюг Auto Layout
     </h3>
     <div id="chain">
     </div>
     <h3>
      3. Знайдіть причину
     </h3>
     <div id="symptoms">
     </div>
     <h3>
      4. Дерево компонентів
     </h3>
     <div id="tree">
     </div>
     <button class="primary" id="logicCheck">
      Перевірити однозначні відповіді
     </button>
     <p class="result" id="logicResult" role="status">
     </p>
    </article>
  `;
  $('domino').append(el('p', {}, `Головний компонент: ${base.join(' / ')}. Нові властивості: ${next.join(' / ')}. Порядок: текст / Fill / Radius (px).`));
  const expected = {};
  const overrides = a ? [-1, 0, 1, 2] : [1, -1, 2, 0];
  const colors = {'Синій':'#254b99','Сірий':'#777','Чорний':'#171717','Білий':'#fff'};
  function sample(values, caption) {
    const box = el('div', {class:'sample'});
    const button = el('span', {class:'sample-button'}, values[0]);
    button.style.backgroundColor = colors[values[1]];
    button.style.color = values[1] === 'Білий' ? '#111' : '#fff';
    button.style.borderRadius = values[2] + 'px';
    box.append(el('strong', {}, caption), button, el('small', {}, values.slice(1).join(' · ') + ' px'));
    return box;
  }
  const examples = el('div', {class:'sample-grid'});
  examples.append(sample(base, 'Головний: до'), sample(next, 'Головний: після'));
  $('domino').append(examples, el('p', {}, 'Розгляньте початкові екземпляри. У кожному рядку запишіть три властивості ПІСЛЯ зміни головного компонента. Не змінюйте локальні перевизначення.'));

  const instances = el('div', { class: 'instance-grid' });
  $('domino').append(el('p', {}, 'Для кожного екземпляра визначте, які властивості зміняться після редагування головного компонента. Оберіть текст, Fill і Radius. Перегляньте власний прогноз; це не автоматична правильна відповідь.'), instances);
  ['A', 'B', 'C', 'D'].forEach((id, i) => {
    const box = el('section', { class: 'instance-card' });
    instances.append(box);
    box.append(el('h4', {}, `Instance ${id}: ${overrides[i] >= 0 ? 'локально змінено ' + ['текст', 'Fill', 'Radius'][overrides[i]] + ' на ' + over[overrides[i]] : 'без змін'}`));
    const initial = base.map((v, j) => overrides[i] === j ? over[j] : v);
    const pair = el('div', { class: 'sample-grid' });
    const prediction = el('div', { class: 'prediction' });
    pair.append(sample(initial, 'Початковий вигляд'), prediction);
    box.append(pair);
    function update() {
      const values = [0, 1, 2].map(j => r[id + j]);
      prediction.replaceChildren(values.every(Boolean) ? sample(values, 'Ваш прогноз') : el('p', {}, 'Оберіть усі три властивості, щоб побачити прогноз.'));
    }
    ['Текст після зміни', 'Fill після зміни', 'Radius після зміни (px)'].forEach((q, j) => {
      const k = id + j;
      const label = el('label', {}, q);
      const select = el('select');
      select.append(el('option', { value: '' }, 'Оберіть'));
      [...new Set([base[j], next[j], over[j]])].forEach(v => select.append(el('option', { value: v }, v)));
      select.value = r[k] || '';
      select.onchange = () => {
        r[k] = select.value;
        save();
        update();
        $('logicResult').textContent = '';
      };
      label.append(select);
      box.append(label);
      expected[k] = overrides[i] === j ? over[j] : next[j];
    });
    update();
  });
  field($('domino'), r, 'why', 'Чому окремі властивості не оновилися?');
  const w = a ? 400 : 440, p = a ? 20 : 24, cp = a ? 16 : 20, g = a ? 12 : 16, img = a ? 96 : 112, w2 = w + 80, img2 = img + 32, card = w - 2 * p, text = card - 2 * cp - g - img;
  $('chain').append(el('p', {}, `Зовнішній Auto Layout: ${w} px, Padding ${p} px з кожного боку. Картка Fill container: Padding ${cp}, Gap ${g}. Зображення Fixed ${img}; текст Fill container; кнопка Hug contents. Послідовно збільшуємо фрейм до ${w2}, потім зображення до ${img2}.`));
  $('chain').append(el('p', {}, 'Крок 1: визначте початкову ширину картки, враховуючи відступи зовнішнього фрейму з обох боків. Крок 2: визначте доступну ширину тексту, враховуючи внутрішні відступи картки, Gap та зображення. Крок 3: збільште лише ширину фрейму та повторіть розрахунок тексту. Крок 4: залиште нову ширину фрейму та збільште зображення. Розрахуйте текст ще раз. Крок 5: поясніть поведінку кнопки Hug contents, вкладеної в текстовий блок. Введіть чотири числа в пікселях без одиниць вимірювання.'));
  const diagram = el('div', {class:'layout-diagram'});
  diagram.innerHTML = `<strong>Фрейм ${w} px · Padding ${p}</strong><div class="diagram-card">Картка · Fill · Padding ${cp}<div class="diagram-row"><span>Image<br>Fixed ${img}</span><span>Gap ${g}</span><span>Текст · Fill<br>Кнопка · Hug</span></div></div>`;
  $('chain').append(diagram);
  ['Початкова ширина картки', 'Початкова ширина тексту', 'Ширина тексту після збільшення фрейму', 'Ширина тексту після збільшення зображення'].forEach((q, i) => {
    field($('chain'), r, 'num' + i, q, false);
    expected['num' + i] = String([card, text, text + 80, text + 48][i]);
  });
  field($('chain'), r, 'hug', 'Що станеться з кнопкою Hug contents, якщо напис не змінюється?');
  $('symptoms').append(el('p', {}, 'Для кожної ситуації окремо назвіть можливу причину та конкретне налаштування Figma, яке виправить її.'));
  (a ? ['Кнопка залишилася вузькою після розширення контейнера', 'Напис виходить за межі кнопки', 'Екземпляр не змінив колір після редагування оригіналу', 'Іконка втратила прив’язку до правого краю звичайного фрейму'] : ['Кнопка займає весь рядок замість ширини напису','Картки торкаються одна одної','Один Instance зберіг старий напис','Іконка не тримається нижнього краю звичайного фрейму']).forEach((q, i) => {
    $('symptoms').append(el('h4', {}, q));
    field($('symptoms'), r, 'cause' + i, 'Причина: яке налаштування могло спричинити проблему?');
    field($('symptoms'), r, 'solution' + i, 'Рішення: яку властивість потрібно змінити?');
    field($('symptoms'), r, 'outcome' + i, 'Результат: як має поводитися елемент після виправлення?');
  });
  $('tree').append(el('p', {}, `Каталог із 12 ${a ? 'товарів' : 'курсів'}. Кожна картка містить зображення, назву, ${a ? 'ціну' : 'тривалість'}, кнопку та іконку обраного.`));
  $('tree').append(el('p', {}, 'Побудуйте текстову схему: один рядок — один вузол, відступ — вкладеність. Покажіть, що повторюється 12 разів, а що змінюється в кожній картці.'));
  $('tree').append(el('p', {}, 'Приклад для іншого інтерфейсу: шапка сайту. Відступи показують вкладеність.'), el('pre', {}, 'Header — головний компонент\n  Logo — вкладений екземпляр\n  Navigation\n    NavItem — вкладений екземпляр\n  ProfileButton — вкладений екземпляр'));
  field($('tree'), r, 'tree', 'Запишіть дерево компонентів з відступами; позначте головні компоненти, вкладені екземпляри та змінні властивості.');
  $('logicCheck').onclick = () => {
    const n = Object.entries(expected).filter(([k, v]) => (k.startsWith('num') ? /^\d+(?:[.,]\d+)?(?:\s*(?:px|пкс))?$/i.test(String(r[k] ?? '').trim()) && Number(String(r[k]).trim().replace(/\s*(?:px|пкс)$/i, '').replace(',', '.')) === Number(v) : String(r[k] ?? '').trim().toLowerCase() === v.toLowerCase())).length;
    $('logicResult').textContent = `${n} із 16 однозначних полів. Пояснення та остаточні 12 балів перевіряє вчитель.`;
  };
}
const FACT = { A: [['Auto Layout автоматично робить будь-який макет повністю адаптивним.', 'Н'], ['Картки з однаковою структурою доцільно створювати на основі компонента.', 'П'], ['У мобільному каталозі завжди має бути одна колонка.', 'Н'], ['Зміна головного компонента може не вплинути на локально перевизначену властивість.', 'П'], ['Темну тему достатньо створити інвертуванням усіх кольорів.', 'Н'], ['Внутрішні сторінки можуть мати іншу структуру контенту, зберігаючи дизайн-систему.', 'П'], ['Усі тексти повинні мати однаковий розмір шрифту.', 'Н'], ['Fill container доцільний для кнопки, що має заповнювати доступну ширину Auto Layout.', 'П'], ['Різні кольори кнопок завжди є помилкою.', 'Н'], ['Desktop-макет можна використати як основу Mobile.', 'П'], ['Для читабельності достатньо збільшити шрифт.', 'Н'], ['Fixed width може бути частиною адаптивного інтерфейсу.', 'П']], B: [['Усі елементи необхідно створювати як компоненти.', 'Н'], ['Padding та Gap виконують різні функції.', 'П'], ['Mobile може мати іншу послідовність блоків.', 'П'], ['Instance не дозволяє змінювати текст.', 'Н'], ['Hug contents доцільний для кнопки, ширина якої залежить від напису.', 'П'], ['Однакові відступи гарантують правильну ієрархію.', 'Н'], ['На внутрішніх сторінках можна використовувати додатковий колір.', 'У'], ['У темній темі потрібно перевіряти контраст.', 'П'], ['Constraints замінює продумування адаптивності.', 'Н'], ['Усі картки обов’язково мають однакову висоту.', 'Н'], ['Екземпляри можуть містити різні зображення.', 'П'], ['Навігацію Desktop можна залишити без змін у Mobile.', 'У']] };
function fact() {
  const r = moduleData('fact'), qs = FACT[state.variant];
  work.innerHTML = `
    <article>
     <h2>
      06 / AI Fact Check
     </h2>
     <p>
      15 хв · 12 балів. Дизайнер-початківець отримав 12 рекомендацій ШІ. Ви — експерт, який перевіряє їх перед використанням. Правильне — коректне в заданому контексті; неправильне — містить помилку; умовно правильне — потребує уточнення умов. Звертайте увагу на узагальнення, але оцінюйте зміст, а не окремі слова. Спочатку класифікуйте всі 12 тверджень, потім перевірте себе.
     </p>
     <div id="facts">
     </div>
     <button class="primary" id="factCheck">
      Перевірити класифікацію
     </button>
     <p class="result" id="factResult" role="status">
     </p>
     <h3>
      Аргументація шести різних тверджень
     </h3>
     <p>Оберіть шість різних неправильних або умовно правильних рекомендацій. Для кожної запишіть номер, поясніть проблему, сформулюйте точніше правило та наведіть конкретний приклад. Якщо не погоджуєтеся з ключем, обґрунтуйте позицію.</p>
     <div id="factReasons">
     </div>
     <p>
      Класифікація — 6 балів; виправлення — 3; приклади — 3. Аргументовані альтернативи оцінює вчитель.
     </p>
    </article>
  `;
  qs.forEach(([q], i) => {
    const row = el('div', { class: 'fact-row' }), l = el('label', {}, `${i + 1}. ${q}`), s = el('select', { 'aria-label': `Твердження ${i + 1}` });
    for (const v of ['', 'П', 'Н', 'У'])
      s.append(el('option', { value: v }, ({ 'П': 'Правильне', 'Н': 'Неправильне', 'У': 'Умовно правильне' })[v] || 'Оберіть'));
    s.value = r['q' + i] ?? '';
    s.onchange = () => {
      r['q' + i] = s.value;
      save();
      $('factResult').textContent = '';
    };
    l.append(s);
    row.append(l);
    $('facts').append(row);
  });
  for (let i = 0; i < 6; i++) {
    const b = el('section', { class: 'reason-box' });
    $('factReasons').append(b);
    field(b, r, 'id' + i, 'Номер твердження (1–12)', false);
    field(b, r, 'fix' + i, 'Що не так або за яких умов це працює? Сформулюйте точніше правило');
    field(b, r, 'example' + i, 'Приклад застосування');
  }
  $('factCheck').onclick = () => {
    const n = qs.filter((q, i) => r['q' + i] === q[1]).length;
    $('factResult').textContent = `За ключем: ${n}/12 · ${n / 2}/6 балів. Альтернативні обґрунтування перевіряє вчитель.`;
  };
}
function extraReport(r, v) {
  let out = '';
  for (const [k, title] of [['puzzle', '04. Design Puzzle'], ['logic', '05. Figma Logic'], ['fact', '06. AI Fact Check']]) {
    out += '\n' + title + '\n';
    for (const [id, val] of Object.entries(r[k] || {}))
      out += id + ': ' + (Array.isArray(val) ? val.map(n => n + 1).join(', ') : val) + '\n';
  }
  return out;
}
