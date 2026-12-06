/* ORVENA — сторінка «Лікарі»: картки, фільтр за відділенням, пошук, «медкарта лікаря». Малює ДО core.js */
(function () {
  const D = window.ORV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');
  const uah = n => n.toLocaleString('uk-UA');
  const ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg>';
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yrs = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'рік' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'роки' : 'років'; };

  // лікарі в порядку відділень
  const docs = D.doctors.map(d => ({ ...d, dep: D.deptBy(d.dept), di: D.deptIndex(d.dept), info: D.docInfo[d.id] || {} }))
    .sort((a, b) => a.di - b.di);
  $('#docN').textContent = docs.length;
  $('#docAvg').textContent = Math.round(docs.reduce((s, d) => s + d.exp, 0) / docs.length);

  /* ---------- картки ---------- */
  const grid = $('#docGrid');
  grid.innerHTML = docs.map((d, k) => `
    <article class="dc" id="${d.id}" data-id="${d.id}" data-dept="${d.dept}">
      <button type="button" class="dc__open" data-open="${d.id}" aria-label="Медкарта: ${d.name}">
        <span class="pic" style="--d:${(k % 4) * .08}s"><img src="${d.img}" alt="${d.name}" loading="lazy" decoding="async"><span class="dcard__num">${pad(d.di + 1)} · ${d.dep.name}</span></span>
        <span class="dc__name">${d.name}</span>
        <span class="dc__role">${d.role}</span>
      </button>
      <div class="dc__foot">
        <span><b>${d.exp}</b> ${yrs(d.exp)} досвіду</span>
        <a class="prow__book" href="kontakty.html#zapys" data-book data-dept="${d.dept}" data-doctor="${d.id}" aria-label="Записатися до лікаря: ${d.name}">${PLUS}<span>Записатися</span></a>
      </div>
    </article>`).join('');
  const cards = $$('.dc', grid);
  cards.forEach(c => c.removeAttribute('id')); // id лише для старих посилань; відкриваємо медкарту самі

  /* ---------- вкладки відділень ---------- */
  const tabs = $('#docTabs');
  const deps = D.depts.filter(dp => docs.some(d => d.dept === dp.slug));
  tabs.innerHTML = `<button type="button" data-dept="" aria-pressed="true">Усі<small>${docs.length}</small></button>` +
    deps.map(dp => `<button type="button" data-dept="${dp.slug}" aria-pressed="false">${dp.name}</button>`).join('');

  /* ---------- пошук: за основою слова, як на «Послугах» ---------- */
  const STOP = new Set(['болить', 'біль', 'болі', 'болять', 'мене', 'мені', 'турбує', 'дуже', 'після', 'часто', 'постійно', 'лікар', 'лікаря', 'лікарі', 'як', 'що', 'та', 'або', 'при', 'для']);
  const hay = {};
  docs.forEach(d => {
    const i = D.info[d.dept] || {};
    hay[d.id] = [d.name, d.role, d.dep.name, ...(d.info.focus || []), i.keys || '', ...(i.when || []).map(w => w[0])]
      .join(' ').toLowerCase().replace(/[’']/g, '');
  });
  const input = $('#docQ'), found = $('#docFound'), clear = $('#docClear'), empty = $('#docEmpty');
  let dept = '';

  function apply(animate = true) {
    const words = input.value.toLowerCase().replace(/[’']/g, '').split(/[^a-zа-яіїєґ0-9]+/i).filter(w => w.length > 2 && !STOP.has(w));
    const stems = words.map(w => w.length > 6 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w);
    // FLIP: запам'ятовуємо, де картки були
    const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
    let shown = 0;
    cards.forEach(c => {
      const ok = (!dept || c.dataset.dept === dept) && (!stems.length || stems.some(s => hay[c.dataset.id].includes(s)));
      c.hidden = !ok; if (ok) shown++;
    });
    empty.hidden = shown > 0;
    clear.hidden = !input.value;
    found.textContent = (stems.length || dept) ? `${shown} з ${docs.length}` : '';
    $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dept === dept)));
    if (!animate || reduce) return;
    cards.forEach(c => {
      if (c.hidden) return;
      const a = before.get(c), b = c.getBoundingClientRect();
      if (a) {
        const dx = a.left - b.left, dy = a.top - b.top;
        if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.22,.8,.2,1)' });
      } else {
        c.animate([{ opacity: 0, transform: 'translateY(24px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'backwards' });
      }
    });
  }
  input.addEventListener('input', () => apply());
  clear.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    dept = b.dataset.dept; apply();
    b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  });
  $('#docReset').addEventListener('click', () => { input.value = ''; dept = ''; apply(); });
  apply(false);

  /* стрілки вкладок: мишею горизонтальну стрічку без смуги прокрутки інакше не прогорнути назад */
  const rail = $('#docRail');
  const edges = () => {
    const max = tabs.scrollWidth - tabs.clientWidth;
    rail.classList.toggle('can-l', tabs.scrollLeft > 4);
    rail.classList.toggle('can-r', tabs.scrollLeft < max - 4);
  };
  $$('.dbar__arr', rail).forEach(b => b.addEventListener('click', () => {
    tabs.scrollBy({ left: +b.dataset.dir * tabs.clientWidth * .7, behavior: reduce ? 'auto' : 'smooth' });
  }));
  tabs.addEventListener('scroll', edges, { passive: true });
  new ResizeObserver(edges).observe(tabs);
  edges();

  /* ---------- «медкарта лікаря» ---------- */
  const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
  const dk = document.createElement('div');
  dk.className = 'dk';
  dk.innerHTML = `
    <div class="dk__bg" data-close></div>
    <aside class="dk__panel" role="dialog" aria-modal="true" aria-labelledby="dkName" tabindex="-1">
      <div class="dk__top">
        <span class="dk__tab"><b>02</b>Медкарта лікаря</span>
        <div class="dk__nav">
          <button type="button" class="dk__btn" data-step="-1" aria-label="Попередній лікар"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12H5M11 6l-6 6 6 6"/></svg></button>
          <span class="dk__count" id="dkCount"></span>
          <button type="button" class="dk__btn" data-step="1" aria-label="Наступний лікар">${ARR}</button>
          <button type="button" class="dk__btn dk__x" data-close aria-label="Закрити">${X}</button>
        </div>
      </div>
      <div class="dk__scroll"><div class="dk__body" id="dkBody"></div></div>
      <div class="dk__foot" id="dkFoot"></div>
    </aside>`;
  document.body.append(dk);
  const panel = $('.dk__panel', dk), body = $('#dkBody'), foot = $('#dkFoot'), scroller = $('.dk__scroll', dk);
  let cur = -1, lastFocus = null;

  function fill(d) {
    const i = D.info[d.dept] || {}, inf = d.info;
    const price = (i.prices || []).find(p => /головного/.test(p[0]) && /головний/.test(d.role)) || (i.prices || [])[0];
    const rev = D.reviews.find(r => r.dept === d.dept);
    body.innerHTML = `
      <div class="dk__head">
        <div class="dk__pic"><img src="${d.img}" alt="${d.name}"></div>
        <div class="dk__who">
          <small>${pad(d.di + 1)} · ${d.dep.name}</small>
          <h2 id="dkName">${d.name}</h2>
          <p>${d.role}</p>
          <dl class="dk__stats">
            <div><dt>Досвід</dt><dd>${d.exp} ${yrs(d.exp)}</dd></div>
            ${price ? `<div><dt>Консультація</dt><dd>${uah(price[2])}&nbsp;грн</dd></div>` : ''}
          </dl>
        </div>
      </div>
      ${inf.about ? `<p class="dk__about">${inf.about}</p>` : ''}
      ${inf.focus ? `<section class="dk__sec"><h3>З чим приходять</h3><ul class="dk__focus">${inf.focus.map((f, k) => `<li><span>${pad(k + 1)}</span>${f}</li>`).join('')}</ul></section>` : ''}
      ${inf.edu ? `<section class="dk__sec"><h3>Освіта й навчання</h3><ul class="dk__edu">${inf.edu.map(e => `<li><b>${e[0]}</b><span>${e[1]}</span></li>`).join('')}</ul></section>` : ''}
      <section class="dk__sec"><h3>Прийом</h3>
        <ul class="dk__days" aria-label="Дні прийому">${DAYS.map((n, k) => `<li class="${(d.days || []).includes(k) ? 'on' : ''}"><span class="sr">${(d.days || []).includes(k) ? 'приймає' : 'не приймає'}: </span>${n}</li>`).join('')}</ul>
        <dl class="dk__rows">
          <div><dt>Години</dt><dd>${D.hours.text}</dd></div>
          ${price ? `<div><dt>${price[0]}</dt><dd>${price[1] ? price[1] + ' хв · ' : ''}${uah(price[2])}&nbsp;грн</dd></div>` : ''}
          ${inf.langs ? `<div><dt>Мови</dt><dd>${inf.langs}</dd></div>` : ''}
        </dl>
      </section>
      ${rev ? `<figure class="dk__rev"><blockquote>«${rev.text}»</blockquote><figcaption>${rev.name}, пацієнт відділення</figcaption></figure>` : ''}`;
    foot.innerHTML = `
      <a class="btn" href="kontakty.html#zapys" data-book data-dept="${d.dept}" data-doctor="${d.id}">Записатися до лікаря ${D.ARR}</a>
      <a class="dk__dept" href="${d.dept}.html">Відділення «${d.dep.name}»</a>`;
    $('#dkCount').textContent = `${pad(cur + 1)} / ${pad(docs.length)}`;
  }

  function show(idx, dir = 0) {
    idx = (idx + docs.length) % docs.length;
    const d = docs[idx];
    const swap = () => { cur = idx; fill(d); scroller.scrollTop = 0; };
    if (dir && !reduce && dk.classList.contains('is-open')) {
      // гортаємо: вміст ковзає вбік
      body.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 24}px)` }], { duration: 160, easing: 'ease-in' }).onfinish = () => {
        swap();
        body.animate([{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.22,.8,.2,1)' });
      };
    } else swap();
    history.replaceState(null, '', '#' + d.id);
  }

  function open(id) {
    const idx = docs.findIndex(d => d.id === id);
    if (idx < 0) return;
    if (!dk.classList.contains('is-open')) lastFocus = document.activeElement;
    show(idx);
    dk.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => panel.focus({ preventScroll: true }), 60);
  }
  function close() {
    if (!dk.classList.contains('is-open')) return;
    dk.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }

  grid.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); });
  dk.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) close();
    const s = e.target.closest('[data-step]'); if (s) show(cur + +s.dataset.step, +s.dataset.step);
  });
  addEventListener('keydown', e => {
    // поверх медкарти відкрите вікно запису — клавіші належать йому
    if (!dk.classList.contains('is-open') || document.querySelector('.bk.is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(cur + 1, 1);
    else if (e.key === 'ArrowLeft') show(cur - 1, -1);
    else if (e.key === 'Tab') { // фокус не виходить за межі медкарти
      const f = $$('button, a[href]', panel); if (!f.length) return;
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === panel)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  // перехід за посиланням likari.html#id (з головної, зі сторінок відділень)
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (docs.some(d => d.id === id)) open(id); };
  addEventListener('hashchange', fromHash);
  const kick = () => setTimeout(fromHash, 250);
  // якщо зараз грає заставка — відкриваємо медкарту після неї
  if (document.documentElement.classList.contains('is-intro')) {
    const mo = new MutationObserver(() => { if (!document.documentElement.classList.contains('is-intro')) { mo.disconnect(); kick(); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  } else kick();
})();
