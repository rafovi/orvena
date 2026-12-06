/* ORVENA — сторінка «Сертифікат»: конструктор + живий попередній перегляд. Без оплати (концепт). Малює ДО core.js */
(function () {
  const D = window.ORV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const uah = n => n.toLocaleString('uk-UA') + ' грн';
  const SUMS = [1000, 2000, 3000, 5000];
  // послуги беремо з прайсу відділень (ціни ті самі, що на сторінках відділень)
  const SVC = [['ginekologiya', 'Профогляд із цитологією'], ['dermatologiya', 'Дерматоскопія (до 10 утворень)'], ['uzd', 'УЗД черевної порожнини'],
    ['tryhologiya', 'Трихоскопія'], ['flebologiya', 'УЗД вен нижніх кінцівок'], ['gastroenterologiya', 'Консультація головного лікаря']]
    .map(([dept, name]) => { const p = ((D.info[dept] || {}).prices || []).find(x => x[0] === name); return p && { dept, name, price: p[2], dep: D.deptBy(dept).name }; })
    .filter(Boolean);

  const st = { kind: 'sum', sum: 2000, own: false, svc: 0, fmt: 'e' };
  const form = $('#gftForm');

  /* номінали */
  $('#gftSums').innerHTML = SUMS.map(s => `<button type="button" role="radio" aria-checked="${s === st.sum}" data-sum="${s}">${uah(s)}</button>`).join('') +
    '<button type="button" role="radio" aria-checked="false" data-sum="own">Своя сума</button>';
  $('#gftSums').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    st.own = b.dataset.sum === 'own';
    if (!st.own) st.sum = +b.dataset.sum;
    $$('button', $('#gftSums')).forEach(x => x.setAttribute('aria-checked', String(x === b)));
    $('#gftOwnBox').hidden = !st.own;
    if (st.own) $('#gftOwn').focus();
    render();
  });
  const own = $('#gftOwn');
  const ownVal = () => parseInt(own.value.replace(/\D/g, ''), 10) || 0;
  own.addEventListener('input', () => {
    const v = ownVal();
    own.value = v ? v.toLocaleString('uk-UA') : '';
    $('#gftOwnErr').textContent = '';
    render();
  });

  /* сума / послуга */
  $$('.seg button', form).forEach(b => b.addEventListener('click', () => {
    st.kind = b.dataset.kind;
    $$('.seg button', form).forEach(x => x.setAttribute('aria-checked', String(x === b)));
    $$('.gft__kind', form).forEach(k => { k.hidden = k.dataset.for !== st.kind; });
    render();
  }));

  /* власний випадний список послуг (у стилі сайту, не системний) */
  const sel = $('#gftSel'), sbtn = $('#gftSelBtn'), list = $('#gftSelList');
  list.innerHTML = SVC.map((s, i) => `<li role="option" id="gso${i}" data-i="${i}" aria-selected="${i === st.svc}"><span>${s.name}<small>${s.dep}</small></span><b>${uah(s.price)}</b></li>`).join('');
  const opts = $$('li', list);
  let hi = st.svc;
  const light = i => { hi = (i + opts.length) % opts.length; opts.forEach((o, k) => o.classList.toggle('hi', k === hi)); list.setAttribute('aria-activedescendant', 'gso' + hi); opts[hi].scrollIntoView({ block: 'nearest' }); };
  const openSel = () => { sel.classList.add('open'); sbtn.setAttribute('aria-expanded', 'true'); light(st.svc); list.focus({ preventScroll: true }); };
  const closeSel = (focus = true) => { sel.classList.remove('open'); sbtn.setAttribute('aria-expanded', 'false'); if (focus) sbtn.focus({ preventScroll: true }); };
  const pick = i => { st.svc = i; opts.forEach((o, k) => o.setAttribute('aria-selected', String(k === i))); closeSel(); render(); };
  sbtn.addEventListener('click', () => sel.classList.contains('open') ? closeSel() : openSel());
  list.addEventListener('click', e => { const o = e.target.closest('li'); if (o) pick(+o.dataset.i); });
  list.addEventListener('mousemove', e => { const o = e.target.closest('li'); if (o && +o.dataset.i !== hi) light(+o.dataset.i); });
  list.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); light(hi + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); light(hi - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(hi); }
    else if (e.key === 'Escape' || e.key === 'Tab') closeSel(e.key === 'Escape');
  });
  sbtn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openSel(); } });
  document.addEventListener('pointerdown', e => { if (sel.classList.contains('open') && !sel.contains(e.target)) closeSel(false); });

  /* формат */
  $$('.opt', form).forEach(b => b.addEventListener('click', () => {
    st.fmt = b.dataset.fmt;
    $$('.opt', form).forEach(x => x.setAttribute('aria-checked', String(x === b)));
    render();
  }));
  // стрілки в групах-«радіо» (як у справжніх радіокнопках)
  $$('[role="radiogroup"]', form).forEach(g => g.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const bs = $$('[role="radio"]', g), i = bs.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault();
    const n = bs[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length];
    n.focus(); n.click();
  }));

  /* підпис */
  const msg = $('#gftMsg');
  ['gftTo', 'gftFrom'].forEach(id => $('#' + id).addEventListener('input', render));
  msg.addEventListener('input', () => { $('#gftMsgN').textContent = `${msg.value.length} / 120`; render(); });

  /* телефон: +380 XX XXX XX XX */
  const tel = $('#gftTel');
  // 9 цифр після +380; «0» на початку (067…) відкидаємо — люди часто набирають номер із нуля
  const telDigits = () => {
    let d = tel.value.replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(3);                    // наш префікс +380
    if (d.startsWith('380') && d.length > 9) d = d.slice(3);    // людина ще раз набрала/вставила +380…
    if (d.startsWith('0')) d = d.slice(1);
    return d.slice(0, 9);
  };
  tel.addEventListener('input', () => {
    const d = telDigits();
    const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
    tel.value = d ? '+380 ' + parts.join(' ') : '';
    err(tel, '');
  });
  tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+380 '; });
  tel.addEventListener('blur', () => { if (tel.value.trim() === '+380') tel.value = ''; });
  $('#gftName').addEventListener('input', e => err(e.target, ''));
  function err(input, text) {
    const box = input.closest('.fld'); box.classList.toggle('bad', !!text);
    $('.fld__err', box).textContent = text;
    input.setAttribute('aria-invalid', String(!!text));
  }

  /* попередній перегляд */
  const till = new Date(); till.setFullYear(till.getFullYear() + 1);
  $('#gcTill').textContent = till.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' р.', '');
  const card = $('#gcard');
  let lastVal = '';
  function render() {
    const s = SVC[st.svc];
    $('#gftSelTxt').innerHTML = `${s.name}<small>${s.dep} · ${uah(s.price)}</small>`;
    let kind, val;
    if (st.kind === 'svc') { kind = s.dep; val = s.name; }
    else { kind = 'Номінал'; const v = st.own ? ownVal() : st.sum; val = v ? uah(v) : '— грн'; }
    $('#gcKind').textContent = kind;
    const vEl = $('#gcVal');
    vEl.textContent = val;
    vEl.classList.toggle('long', st.kind === 'svc');
    if (val !== lastVal && lastVal && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      vEl.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,.8,.2,1)' });
    }
    lastVal = val;
    $('#gcTo').textContent = $('#gftTo').value.trim() || '—';
    $('#gcFrom').textContent = $('#gftFrom').value.trim() || '—';
    $('#gcMsg').textContent = msg.value.trim() ? `«${msg.value.trim()}»` : '';
    $('#gcEnv').hidden = st.fmt !== 'p';
    card.classList.toggle('is-svc', st.kind === 'svc');
  }
  render();

  /* «Замовити»: перевірка й повідомлення (нічого не надсилаємо — концепт) */
  form.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    const name = $('#gftName');
    if (st.kind === 'sum' && st.own) {
      const v = ownVal();
      if (v < 500 || v > 20000) { $('#gftOwnErr').textContent = 'Сума — від 500 до 20 000 грн'; first = first || own; }
    }
    if (name.value.trim().length < 2) { err(name, 'Вкажіть ім’я'); first = first || name; }
    if (telDigits().length !== 9) { err(tel, 'Номер має бути у форматі +380 XX XXX XX XX'); first = first || tel; }
    if (first) { first.focus(); return; }
    const what = st.kind === 'svc' ? `«${SVC[st.svc].name}»` : `на ${uah(st.own ? ownVal() : st.sum)}`;
    $('#gftOkTxt').textContent = `Сертифікат ${what}${st.fmt === 'p' ? ' у подарунковому конверті' : ''}. Адміністратор зателефонує на ${tel.value} протягом 15 хвилин, щоб підтвердити й надіслати посилання на оплату.`;
    form.hidden = true;
    const ok = $('#gftOk'); ok.hidden = false;
    ok.focus({ preventScroll: true });
    const top = ok.getBoundingClientRect().top;
    if (top < 80 || top > innerHeight * .6) scrollTo({ top: scrollY + top - 140, behavior: 'smooth' });
  });
  $('#gftAgain').addEventListener('click', () => { form.reset(); form.hidden = false; $('#gftOk').hidden = true; $('#gftMsgN').textContent = '0 / 120'; render(); $('#gftTo').focus(); });

  /* питання */
  const FAQ = [
    ['На які послуги діє сертифікат?', 'На будь-які послуги всіх 10 відділень: консультації, обстеження, процедури й аналізи. Сертифікат на послугу можна обміняти на іншу з доплатою чи без.'],
    ['Скільки він діє?', '12 місяців від дня оплати. Якщо не встигаєте — напишіть нам, продовжимо ще на 3 місяці безкоштовно.'],
    ['Чи можна використати частинами?', 'Так. Залишок зберігається на сертифікаті до кінця терміну дії.'],
    ['Чи можна оформити анонімно?', 'Так. Поле «Від кого» можна залишити порожнім, а дані отримувача потрібні лише під час запису на прийом.']
  ];
  $('#gftFaq').innerHTML = FAQ.map((f, i) => `<div class="faq__row" data-reveal>
    <button type="button" aria-expanded="false" aria-controls="gfaq${i}"><span>${f[0]}</span><i aria-hidden="true"></i></button>
    <div class="faq__body" id="gfaq${i}"><div><p>${f[1]}</p></div></div>
  </div>`).join('');
  const rows = $$('.faq__row');
  rows.forEach(r => $('button', r).addEventListener('click', () => {
    const open = !r.classList.contains('on');
    rows.forEach(x => { x.classList.remove('on'); $('button', x).setAttribute('aria-expanded', 'false'); });
    if (open) { r.classList.add('on'); $('button', r).setAttribute('aria-expanded', 'true'); }
  }));
})();
