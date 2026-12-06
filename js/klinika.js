/* ORVENA — сторінка «Клініка» */
(function () {
  const D = window.ORV, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');

  /* ---------- історія: рік «прилипає» і гортається як лічильник ---------- */
  const items = $$('#hist li');
  const years = $('#histYears'), prog = $('#histProg');
  years.innerHTML = items.map(li => `<span>${li.dataset.year}</span>`).join('');
  prog.innerHTML = items.map(() => '<i></i>').join('');
  const bars = $$('i', prog);
  const setYear = i => {
    years.style.transform = `translateY(${-i * 100 / items.length}%)`;
    bars.forEach((b, k) => b.classList.toggle('on', k <= i));
    items.forEach((li, k) => li.classList.toggle('on', k === i));
  };
  items.forEach((li, i) => new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) setYear(i);
  }), { rootMargin: '-45% 0px -45% 0px' }).observe(li));
  setYear(0);

  /* ---------- обладнання ---------- */
  const EQ = [
    { name: 'УЗД експертного класу', dept: 'uzd', img: 'img/d-uzd.webp',
      text: 'Датчики для серця, судин, суглобів і вагітності, режими 3D/4D. Лікар розшифровує результат одразу на прийомі.' },
    { name: 'Цифровий дерматоскоп', dept: 'dermatologiya', img: 'img/d-derm.webp',
      text: 'Знімаємо кожну родимку з 20-кратним збільшенням і зберігаємо в карті, щоб через рік порівняти й помітити найменші зміни.' },
    { name: 'Відеотрихоскоп', dept: 'tryhologiya', img: 'img/d-trih.webp',
      text: 'Показує стан шкіри голови й волосся на екрані. Ви бачите те саме, що й лікар, і можете стежити за результатом курсу.' },
    { name: 'Процедурний кабінет', dept: 'endokrynologiya', img: 'img/d-endo.webp',
      text: 'Забір аналізів щодня з 8:00. Більшість результатів — наступного дня у вашій електронній карті.' },
    { name: 'Амбулаторна операційна', dept: 'hirurgiya', img: 'img/d-hir.webp',
      text: 'Моніторинг стану пацієнта під час втручання, місцева анестезія, палата відпочинку. Додому — того ж дня.' },
    { name: 'Ударно-хвильова терапія', dept: 'ortopediya', img: 'img/d-orto.webp',
      text: 'Для болю в п’яті, плечі, лікті й коліні після травм. Курс із 3–5 сеансів без уколів і таблеток.' }
  ];
  const list = $('#eqList'), frame = $('#eqFrame');
  list.innerHTML = EQ.map((e, i) => {
    const d = D.deptBy(e.dept);
    return `<li class="eq__row" data-reveal style="--d:${i * .05}s">
      <button type="button" aria-expanded="false" aria-controls="eq${i}">
        <span class="eq__n">${pad(i + 1)}</span><span class="eq__name">${e.name}</span>
        <span class="eq__plus" aria-hidden="true"></span>
      </button>
      <div class="eq__body" id="eq${i}"><div>
        <div class="eq__img"><img src="${e.img}" alt="" loading="lazy" decoding="async"></div>
        <p>${e.text}</p>
        <a class="link" href="${d.slug}.html">${d.name} ${D.ARR}</a>
      </div></div>
    </li>`;
  }).join('');
  frame.innerHTML = EQ.map(e => `<img src="${e.img}" alt="" loading="lazy" decoding="async">`).join('');
  $$('[data-reveal]', list).forEach(D.observe);

  const rows = $$('.eq__row', list), pics = $$('img', frame);
  const hoverMQ = matchMedia('(hover: hover) and (min-width: 901px)');
  let cur = -1;
  const setEq = i => {
    if (i === cur) return;
    cur = i;
    rows.forEach((r, k) => {
      r.classList.toggle('on', k === i);
      $('button', r).setAttribute('aria-expanded', String(k === i));
    });
    pics.forEach((p, k) => p.classList.toggle('on', k === i));
    $('#eqNum').textContent = pad(i + 1);
    $('#eqCap').textContent = EQ[i].name;
  };
  rows.forEach((r, i) => {
    const b = $('button', r);
    b.addEventListener('click', () => {
      // на телефоні повторне натискання згортає рядок
      if (!hoverMQ.matches && cur === i) {
        cur = -1; r.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); return;
      }
      setEq(i);
    });
    r.addEventListener('mouseenter', () => { if (hoverMQ.matches) setEq(i); });
  });
  // фото для правої рамки підвантажуємо, коли блок близько
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (e.isIntersecting) { pics.forEach(p => { p.loading = 'eager'; }); o.disconnect(); }
  }), { rootMargin: '1400px 0px' }).observe(frame);
  setEq(0);
})();
