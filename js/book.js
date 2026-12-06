/* ORVENA — вікно запису до лікаря: відділення → лікар → дата й час → контакти.
   Підключається на всіх сторінках ПІСЛЯ core.js. Відкривається кнопками [data-book] (data-dept, data-doctor)
   і посиланням kontakty.html#zapys. Без JS ці кнопки просто ведуть на «Контакти». Концепт: нічого не надсилаємо. */
(function () {
  const D = window.ORV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');
  const uah = n => n.toLocaleString('uk-UA');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ARR = D.ARR;
  const BACK = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>';
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const ANYIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="9" cy="8.5" r="3.2"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M14.5 14.4c.6-.3 1.3-.4 2-.4 2.2 0 3.8 1.4 4.3 4"/></svg>';
  const PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6.6 3.5h2.6l1.5 4-1.9 1.2a11 11 0 0 0 5.5 5.5l1.2-1.9 4 1.5v2.6c0 1-.8 1.8-1.8 1.8C10.3 18.2 5 12.9 4.8 5.3c0-1 .8-1.8 1.8-1.8Z"/></svg>';
  const yrs = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'рік' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'роки' : 'років'; };
  const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
  const DAYS_IN = ['у понеділок', 'у вівторок', 'у середу', 'у четвер', 'у п’ятницю', 'у суботу', 'у неділю'];
  const STEPS = ['Відділення', 'Лікар', 'Дата й час', 'Контакти'];
  const WAYS = [['call', 'Дзвінок', PHONE], ['tg', 'Telegram', D.ICO.tg], ['vb', 'Viber', D.ICO.vb]];
  const ANY = 'any', RANGE = 21; // запис на 3 тижні вперед
  const docBy = id => D.doctors.find(d => d.id === id);
  const docName = id => id === ANY ? 'Будь-який лікар' : docBy(id).name;

  /* ---------- дати (за київським часом) ---------- */
  const kyiv = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    return { key: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
  };
  const toDate = key => { const [y, m, d] = key.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
  const addDays = (key, n) => { const t = toDate(key); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const dow = key => (toDate(key).getUTCDay() + 6) % 7; // 0 — пн
  const fmt = (key, o = { weekday: 'short', day: 'numeric', month: 'long' }) => toDate(key).toLocaleDateString('uk-UA', { ...o, timeZone: 'UTC' });
  const tm = m => `${Math.floor(m / 60)}:${pad(m % 60)}`;
  const SLOTS = Array.from({ length: (D.hours.close - D.hours.open) * 2 }, (_, i) => D.hours.open * 60 + i * 30);
  // «зайнятість» — не випадкова: однаковий результат для того самого лікаря, дня й часу
  const rnd = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };
  const works = (doc, key) => doc === ANY || docBy(doc).days.includes(dow(key));
  function slots(doc, key) {
    const now = kyiv();
    const full = doc !== ANY && rnd(doc + key) < .1;
    // сьогоднішній час, що вже минув (або менш ніж за годину), не показуємо зовсім
    return SLOTS.filter(m => !(key === now.key && m < now.min + 60))
      .map(m => ({ m, free: !full && rnd(doc + key + m) >= (doc === ANY ? .15 : .38) }));
  }
  function dayState(doc, key) {
    const today = kyiv().key;
    if (key < today || key > addDays(today, RANGE - 1)) return 'past';
    if (!works(doc, key)) return 'off';
    return slots(doc, key).some(s => s.free) ? 'ok' : 'full';
  }
  const firstFree = (doc, from) => {
    const today = kyiv().key;
    for (let i = 0; i < RANGE; i++) { const k = addDays(today, i); if (k >= from && dayState(doc, k) === 'ok') return k; }
    return null;
  };

  /* ---------- стан: вибір пам’ятаємо в межах візиту, контакти — лише поки відкрита сторінка ---------- */
  const KEY = 'orv-book';
  const fresh = () => ({ step: 0, dept: null, doc: null, date: null, time: null });
  let st = fresh();
  try { Object.assign(st, JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch (e) { /* зіпсований запис — починаємо спочатку */ }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* приватний режим */ } };
  const ct = { name: '', tel: '', note: '', way: 'call' };
  let done = null; // дані підтвердженого запису
  const check = () => { // застарілий вибір (минулий день, зайнятий час) — прибираємо
    if (st.doc && st.doc !== ANY && !docBy(st.doc)) Object.assign(st, fresh());
    if (st.date && dayState(st.doc, st.date) !== 'ok') { st.date = null; st.time = null; }
    if (st.date && st.time != null && !slots(st.doc, st.date).some(s => s.m === st.time && s.free)) st.time = null;
    if (st.step > reach()) st.step = reach();
  };
  const reach = () => !st.dept ? 0 : !st.doc ? 1 : st.date && st.time != null ? 3 : 2;

  /* ---------- розмітка ---------- */
  const bk = document.createElement('div');
  bk.className = 'dk bk';
  bk.innerHTML = `
    <div class="dk__bg" data-close></div>
    <aside class="dk__panel" role="dialog" aria-modal="true" aria-labelledby="bkTitle" tabindex="-1">
      <div class="dk__top">
        <span class="dk__tab"><b>+</b>Запис на прийом</span>
        <button type="button" class="dk__btn dk__x" data-close aria-label="Закрити">${X}</button>
      </div>
      <ol class="bk__steps" id="bkSteps">${STEPS.map((s, i) => `<li><button type="button" data-go="${i}"><b>${pad(i + 1)}</b><span>${s}</span></button></li>`).join('')}</ol>
      <div class="dk__scroll"><div class="bk__body" id="bkBody"></div></div>
      <div class="bk__foot">
        <p class="bk__sum" id="bkSum"></p>
        <div class="bk__acts">
          <button type="button" class="bk__back" id="bkBack">${BACK}<span>Назад</span></button>
          <button type="button" class="btn" id="bkNext"><span>Далі</span>${ARR}</button>
        </div>
      </div>
    </aside>`;
  document.body.append(bk);
  const panel = $('.dk__panel', bk), body = $('#bkBody'), scroller = $('.dk__scroll', bk);
  const next = $('#bkNext'), back = $('#bkBack');
  let lastFocus = null;

  /* ---------- кроки ---------- */
  function stepDept() {
    return `
      <header class="bk__h"><h2 id="bkTitle" tabindex="-1">Оберіть відділення</h2>
        <p>Не знаєте, до кого йти? Зателефонуйте — адміністратор підкаже: <a href="${D.phoneHref}">${D.phone}</a></p></header>
      <div class="bk__deps" role="radiogroup" aria-label="Відділення" data-nav>
        ${D.depts.map(d => `<button type="button" role="radio" class="bk__dep" aria-checked="${st.dept === d.slug}" data-dept="${d.slug}">
          <img src="${d.img}" alt="" loading="lazy" decoding="async"><span><b>${d.name}</b><small>консультація від ${uah(d.from)} грн</small></span></button>`).join('')}
      </div>`;
  }
  function stepDoc() {
    const dep = D.deptBy(st.dept);
    const docs = D.doctors.filter(d => d.dept === st.dept);
    return `
      <header class="bk__h"><h2 id="bkTitle" tabindex="-1">Оберіть лікаря</h2><p>Відділення «${dep.name}» · консультація від ${uah(dep.from)} грн</p></header>
      <div class="bk__docs" role="radiogroup" aria-label="Лікар" data-nav>
        ${docs.map(d => `<button type="button" role="radio" class="bk__doc" aria-checked="${st.doc === d.id}" data-doc="${d.id}">
          <span class="bk__docpic"><img src="${d.img}" alt="" decoding="async"></span>
          <span><b>${d.name}</b><small>${d.role} · досвід ${d.exp} ${yrs(d.exp)}</small>
            <span class="bk__wk" aria-label="Приймає: ${d.days.map(k => DAYS[k]).join(', ')}">${DAYS.map((n, k) => `<i class="${d.days.includes(k) ? 'on' : ''}" aria-hidden="true">${n}</i>`).join('')}</span></span></button>`).join('')}
        <button type="button" role="radio" class="bk__doc bk__doc--any" aria-checked="${st.doc === ANY}" data-doc="${ANY}">
          <span class="bk__docpic">${ANYIC}</span>
          <span><b>Будь-який лікар</b><small>Адміністратор підбере вільного спеціаліста відділення на зручний вам час</small></span></button>
      </div>`;
  }
  function calendar() {
    const today = kyiv().key, last = addDays(today, RANGE - 1);
    const start = addDays(today, -dow(today)), end = addDays(last, 6 - dow(last));
    const cells = [];
    const months = new Set();
    for (let k = start; k <= end; k = addDays(k, 1)) {
      const n = +k.slice(8), s = dayState(st.doc, k);
      if (s === 'past') { cells.push(`<span class="bk__d is-past">${n}</span>`); continue; }
      months.add(fmt(k, { month: 'long', year: 'numeric' }).replace(' р.', ''));
      const note = s === 'off' ? ', лікар не приймає' : s === 'full' ? ', вільного часу немає' : '';
      cells.push(`<button type="button" class="bk__d ${s}${k === today ? ' is-today' : ''}" data-day="${k}" aria-pressed="${k === st.date}"${s === 'ok' ? '' : ' aria-disabled="true"'} aria-label="${fmt(k, { weekday: 'long', day: 'numeric', month: 'long' })}${k === today ? ', сьогодні' : ''}${note}">${n === 1 || k === start ? `<small>${fmt(k, { month: 'short' }).replace('.', '')}</small>` : ''}${n}</button>`);
    }
    return `
      <div class="bk__cal">
        <div class="bk__month"><span>${[...months].join(' — ')}</span>
          <span class="bk__legend" aria-hidden="true"><i class="ok">є час</i><i class="full">зайнято</i>${st.doc === ANY ? '' : '<i class="off">не приймає</i>'}</span></div>
        <div class="bk__wd" aria-hidden="true">${DAYS.map(n => `<span>${n}</span>`).join('')}</div>
        <div class="bk__grid" role="group" aria-label="Дата прийому" data-nav="7">${cells.join('')}</div>
        <p class="bk__hint" id="bkHint" aria-live="polite" hidden></p>
      </div>
      <div class="bk__slots" id="bkSlots">${slotsHtml()}</div>`;
  }
  function slotsHtml() {
    if (!st.date) return '<p class="bk__empty">Оберіть день у календарі — тут з’явиться вільний час.</p>';
    // показуємо лише вільний час — зайняті слоти не виводимо зовсім
    const all = slots(st.doc, st.date).filter(s => s.free);
    const groups = [['Ранок', 0, 720], ['День', 720, 1020], ['Вечір', 1020, 1440]];
    return `<h3>${fmt(st.date, { weekday: 'long', day: 'numeric', month: 'long' })}<small>вільних місць: ${all.length}</small></h3>
      ${groups.map(([n, a, b]) => { const g = all.filter(s => s.m >= a && s.m < b); return g.length ? `<div class="bk__grp"><small>${n}</small>
        <div class="bk__times" role="group" aria-label="${n}" data-nav>${g.map(s => `<button type="button" class="bk__t" data-time="${s.m}" aria-pressed="${st.time === s.m}">${tm(s.m)}</button>`).join('')}</div></div>` : ''; }).join('')}`;
  }
  function stepTime() {
    const dep = D.deptBy(st.dept);
    if (!st.date) st.date = firstFree(st.doc, kyiv().key);
    return `
      <header class="bk__h"><h2 id="bkTitle" tabindex="-1">Оберіть дату й час</h2><p>${docName(st.doc)} · ${dep.name}${st.doc === ANY ? '' : ' · приймає ' + docBy(st.doc).days.map(k => DAYS[k].toLowerCase()).join(', ')}</p></header>
      <div class="bk__calwrap" id="bkCal">${calendar()}</div>`;
  }
  function stepContacts() {
    return `
      <header class="bk__h"><h2 id="bkTitle" tabindex="-1">Ваші контакти</h2><p>Адміністратор зв’яжеться з вами протягом 15 хвилин, щоб підтвердити запис.</p></header>
      <form class="bk__form" id="bkForm" novalidate>
        <div class="bk__two">
          <div class="fld"><label for="bkName">Ваше ім’я</label><input id="bkName" type="text" autocomplete="name" placeholder="Ім’я" maxlength="60"><small class="fld__err"></small></div>
          <div class="fld"><label for="bkTel">Телефон</label><input id="bkTel" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 __ ___ __ __"><small class="fld__err"></small></div>
        </div>
        <div class="bk__way"><span class="bk__lbl" id="bkWayL">Як з вами зв’язатися</span>
          <div class="seg" role="radiogroup" aria-labelledby="bkWayL" data-nav>${WAYS.map(([k, n, ic]) => `<button type="button" role="radio" aria-checked="${ct.way === k}" data-way="${k}">${ic}<span>${n}</span></button>`).join('')}</div></div>
        <div class="fld"><label for="bkNote">Коментар <small>необов’язково</small></label><textarea id="bkNote" maxlength="200" placeholder="Що турбує, чи були вже обстеження"></textarea></div>
        <p class="bk__small">Ми використаємо ці дані лише для запису. <span class="gft__concept">Концепт-сайт: заявка нікуди не надсилається.</span></p>
        <button type="submit" hidden></button>
      </form>`;
  }
  function stepDone() {
    const d = done;
    const via = d.way === 'call' ? 'зателефонує на' : `напише в ${d.way === 'tg' ? 'Telegram' : 'Viber'} на`;
    return `
      <div class="bk__done">
        <span class="gft__okic" aria-hidden="true">${CHECK}</span>
        <header class="bk__h"><h2 id="bkTitle" tabindex="-1">Ви записані</h2>
          <p>Адміністратор ${via} ${d.tel} протягом 15 хвилин, щоб підтвердити запис.</p></header>
        <dl class="dk__rows">
          <div><dt>Лікар</dt><dd>${docName(d.doc)}</dd></div>
          <div><dt>Відділення</dt><dd>${D.deptBy(d.dept).name}</dd></div>
          <div><dt>Дата</dt><dd class="bk__cap">${fmt(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}</dd></div>
          <div><dt>Час</dt><dd>${tm(d.time)}</dd></div>
          <div><dt>Адреса</dt><dd>${D.address}</dd></div>
        </dl>
        <div class="bk__doneacts">
          <button type="button" class="btn" id="bkIcs">Додати в календар</button>
          <a class="btn btn--ghost" href="https://www.google.com/maps/dir/?api=1&amp;destination=${D.coords.join(',')}" target="_blank" rel="noopener">Прокласти маршрут</a>
        </div>
        <p class="gft__concept">Це концепт-сайт для портфоліо: заявка нікуди не надсилається.</p>
      </div>`;
  }

  /* ---------- малювання ---------- */
  function paint() {
    body.innerHTML = [stepDept, stepDoc, stepTime, stepContacts, stepDone][st.step]();
    if (st.step === 3) { // поля пам’ятають введене, поки сторінка відкрита
      $('#bkName').value = ct.name; $('#bkTel').value = ct.tel; $('#bkNote').value = ct.note;
      $('#bkName').addEventListener('input', e => { ct.name = e.target.value; err(e.target, ''); });
      $('#bkNote').addEventListener('input', e => { ct.note = e.target.value; });
      const tel = $('#bkTel');
      tel.addEventListener('input', () => { const d = telDigits(tel.value); tel.value = telFmt(d); ct.tel = tel.value; err(tel, ''); });
      tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+380 '; });
      tel.addEventListener('blur', () => { if (tel.value.trim() === '+380') tel.value = ''; });
      $('#bkForm').addEventListener('submit', e => { e.preventDefault(); submit(); });
    }
    chrome();
  }
  // «блукаючий» tabindex: у кожній групі [data-nav] Tab зупиняється лише на одній кнопці, далі — стрілки
  function rove() {
    $$('[data-nav]', body).forEach(g => {
      const bs = [...g.children].filter(b => b.tagName === 'BUTTON' && !b.disabled); if (!bs.length) return;
      const on = bs.find(b => b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-pressed') === 'true')
        || bs.find(b => !b.hasAttribute('aria-disabled')) || bs[0];
      bs.forEach(b => { b.tabIndex = b === on ? 0 : -1; });
    });
  }
  function chrome() { // кроки зверху, підсумок і кнопки знизу
    rove();
    const r = reach();
    $$('#bkSteps li').forEach((li, i) => {
      li.className = st.step === 4 || i < st.step ? 'is-done' : i === st.step ? 'is-cur' : '';
      const b = $('button', li);
      b.disabled = st.step === 4 || i > r || i === st.step;
      if (i === st.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    const sum = [st.dept && D.deptBy(st.dept).name, st.doc && docName(st.doc), st.date && fmt(st.date) + (st.time != null ? ', ' + tm(st.time) : '')].filter(Boolean);
    $('#bkSum').innerHTML = st.step === 4 ? '' : sum.length ? sum.map(s => `<b>${s}</b>`).join(' · ') : 'Чотири кроки — і ви записані';
    back.hidden = st.step === 0 || st.step === 4;
    $('span', next).textContent = st.step === 3 ? 'Записатися' : st.step === 4 ? 'Готово' : 'Далі';
    next.disabled = st.step < 3 && reach() <= st.step;
  }
  function go(n, dir = 0) {
    st.step = n; save();
    const swap = () => { paint(); scroller.scrollTop = 0; const h = $('#bkTitle'); h && h.focus({ preventScroll: true }); };
    if (dir && !reduce && bk.classList.contains('is-open')) {
      body.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 24}px)` }], { duration: 160, easing: 'ease-in' }).onfinish = () => {
        swap();
        body.animate([{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.22,.8,.2,1)' });
      };
    } else swap();
  }
  // календар і час перемальовуємо на місці (без анімації кроку), фокус лишаємо на тому ж дні
  function repaintCal(focusDay) {
    $('#bkCal').innerHTML = calendar();
    if (focusDay) { const b = $(`[data-day="${focusDay}"]`, body); b && b.focus({ preventScroll: true }); }
    chrome();
  }

  /* ---------- телефон: +380 XX XXX XX XX (як у сертифікаті) ---------- */
  const telDigits = v => {
    let d = v.replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(3);
    if (d.startsWith('380') && d.length > 9) d = d.slice(3);
    if (d.startsWith('0')) d = d.slice(1);
    return d.slice(0, 9);
  };
  const telFmt = d => d ? '+380 ' + [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ') : '';
  function err(input, text) {
    const box = input.closest('.fld'); box.classList.toggle('bad', !!text);
    $('.fld__err', box).textContent = text;
    input.setAttribute('aria-invalid', String(!!text));
  }
  function submit() {
    const name = $('#bkName'), tel = $('#bkTel');
    let first = null;
    if (name.value.trim().length < 2) { err(name, 'Вкажіть ім’я'); first = name; }
    if (telDigits(tel.value).length !== 9) { err(tel, 'Номер має бути у форматі +380 XX XXX XX XX'); first = first || tel; }
    if (first) { first.focus(); return; }
    done = { ...st, tel: tel.value, way: ct.way };
    go(4, 1);
    st = fresh(); st.step = 4; // наступного разу — з початку
    try { sessionStorage.removeItem(KEY); } catch (e) { /* */ }
  }
  function ics() {
    const d = done, ymd = d.date.replace(/-/g, '');
    const t = m => `${ymd}T${pad(Math.floor(m / 60))}${pad(m % 60)}00`;
    const esc = s => s.replace(/[,;\\]/g, m => '\\' + m);
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ORVENA//Zapys//UK', 'BEGIN:VEVENT',
      `UID:${Date.now()}@orvena`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;TZID=Europe/Kyiv:${t(d.time)}`, `DTEND;TZID=Europe/Kyiv:${t(d.time + 30)}`,
      `SUMMARY:${esc(`ORVENA: ${D.deptBy(d.dept).name}, ${docName(d.doc)}`)}`,
      `LOCATION:${esc(D.address)}`, `DESCRIPTION:${esc(`Клініка ORVENA, ${D.phone}`)}`,
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); // не додаємо в сторінку — інакше перехід перехопить шторка
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'orvena-zapys.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ---------- дії ---------- */
  bk.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-close]')) return close();
    const g = t.closest('[data-go]'); if (g && !g.disabled) return go(+g.dataset.go, +g.dataset.go < st.step ? -1 : 1);
    const dp = t.closest('[data-dept]');
    if (dp) {
      if (st.dept !== dp.dataset.dept) Object.assign(st, { dept: dp.dataset.dept, doc: null, date: null, time: null });
      $$('[data-dept]', body).forEach(b => b.setAttribute('aria-checked', String(b === dp)));
      save(); chrome();
      return setTimeout(() => st.step === 0 && go(1, 1), reduce ? 0 : 260);
    }
    const dc = t.closest('[data-doc]');
    if (dc) {
      if (st.doc !== dc.dataset.doc) Object.assign(st, { doc: dc.dataset.doc, date: null, time: null });
      $$('[data-doc]', body).forEach(b => b.setAttribute('aria-checked', String(b === dc)));
      save(); chrome();
      return setTimeout(() => st.step === 1 && go(2, 1), reduce ? 0 : 260);
    }
    const day = t.closest('[data-day]');
    if (day) {
      const k = day.dataset.day, s = dayState(st.doc, k), inHint = !!day.closest('#bkHint');
      if (s === 'ok') {
        if (st.date !== k) { st.date = k; st.time = null; save(); }
        repaintCal(k);
        if (inHint || matchMedia('(max-width: 700px)').matches) $('#bkSlots').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
        return;
      }
      // недоступний день — підказуємо найближчий вільний
      const near = firstFree(st.doc, k) || firstFree(st.doc, kyiv().key);
      const why = s === 'off' ? `${docName(st.doc)} не приймає ${DAYS_IN[dow(k)]}.` : `На ${fmt(k, { day: 'numeric', month: 'long' })} вільного часу вже немає.`;
      const h = $('#bkHint');
      h.innerHTML = why + (near ? ` Найближчий вільний день — <button type="button" data-day="${near}">${fmt(near)}</button>` : ' Зателефонуйте — підберемо час.');
      h.hidden = false;
      return;
    }
    const tb = t.closest('[data-time]');
    if (tb && !tb.disabled) {
      st.time = +tb.dataset.time; save();
      $$('[data-time]', body).forEach(b => b.setAttribute('aria-pressed', String(b === tb)));
      chrome();
      if (matchMedia('(max-width: 700px)').matches) next.focus({ preventScroll: true });
      return;
    }
    const w = t.closest('[data-way]');
    if (w) { ct.way = w.dataset.way; $$('[data-way]', body).forEach(b => b.setAttribute('aria-checked', String(b === w))); return; }
    if (t.closest('#bkIcs')) return ics();
  });
  next.addEventListener('click', () => {
    if (st.step === 4) return close();
    if (st.step === 3) return submit();
    if (reach() > st.step) go(st.step + 1, 1);
  });
  back.addEventListener('click', () => go(st.step - 1, -1));

  // клавіатура: Esc закриває, Tab не виходить з вікна, стрілки — по картках, днях і часу
  addEventListener('keydown', e => {
    if (!bk.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); return close(); }
    if (e.key === 'Tab') {
      const f = $$('button:not([disabled]), a[href], input, textarea', panel).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === panel)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      return;
    }
    const nav = document.activeElement && document.activeElement.closest('[data-nav]');
    if (!nav || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const cells = [...nav.children], i = cells.indexOf(document.activeElement); if (i < 0) return;
    const cols = +nav.dataset.nav || cells.filter(c => c.offsetTop === cells[0].offsetTop).length || 1;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    for (let j = i + step; j >= 0 && j < cells.length; j += step) {
      if (cells[j].tagName === 'BUTTON' && !cells[j].disabled) {
        e.preventDefault(); document.activeElement.tabIndex = -1; cells[j].tabIndex = 0; cells[j].focus(); break;
      }
    }
  });

  /* ---------- відкрити / закрити ---------- */
  function open(o = {}) {
    if (D.closeMenu && $('.menu.is-open')) D.closeMenu();
    if (st.step === 4) st = fresh();
    if (o.doctor && docBy(o.doctor)) {
      if (st.doc !== o.doctor) Object.assign(st, { dept: docBy(o.doctor).dept, doc: o.doctor, date: null, time: null, step: 2 });
      else st.step = Math.max(st.step, 2);
    } else if (o.dept && D.deptBy(o.dept)) {
      if (st.dept !== o.dept) Object.assign(st, { dept: o.dept, doc: null, date: null, time: null, step: 1 });
      else st.step = Math.max(st.step, 1);
    }
    check(); save();
    if (!bk.classList.contains('is-open')) lastFocus = document.activeElement;
    paint(); scroller.scrollTop = 0;
    bk.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => panel.focus({ preventScroll: true }), 60);
  }
  function close() {
    if (!bk.classList.contains('is-open')) return;
    bk.classList.remove('is-open');
    // під вікном може бути відкрита медкарта лікаря — тоді сторінка лишається заблокованою
    if (!$$('.dk.is-open').length) document.documentElement.style.overflow = '';
    if (location.hash === '#zapys') history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  window.ORV.book = open;

  // кнопки «Записатися» на всіх сторінках: перехоплюємо раніше, ніж core.js запустить шторку переходу
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-book]');
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    open({ dept: a.dataset.dept, doctor: a.dataset.doctor });
  }, true);

  // kontakty.html#zapys — відкриваємо вікно (після заставки, якщо вона зараз грає)
  const fromHash = () => { if (location.hash === '#zapys') open(); };
  addEventListener('hashchange', fromHash);
  if (location.hash === '#zapys') {
    const kick = () => setTimeout(fromHash, 300);
    if (document.documentElement.classList.contains('is-intro')) {
      const mo = new MutationObserver(() => { if (!document.documentElement.classList.contains('is-intro')) { mo.disconnect(); kick(); } });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    } else kick();
  }
})();
