/* ORVENA — шаблон сторінки відділення. Малює сторінку ДО core.js, щоб спрацювали анімації появи */
(function () {
  const D = window.ORV, slug = document.body.dataset.dept;
  const d = D.deptBy(slug), info = D.info[slug], idx = D.deptIndex(slug);
  const doc = D.doctors.find(x => x.dept === slug);
  const pad = n => String(n).padStart(2, '0');
  const uah = n => n.toLocaleString('uk-UA');
  const ARR = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg>';
  const minPrice = Math.min(...info.prices.map(p => p[2]));
  const next = D.depts[(idx + 1) % D.depts.length];

  document.getElementById('dept').innerHTML = `
  <section class="phead wrap">
    <div class="phead__top" data-reveal>
      <span class="tab"><b>${pad(idx + 1)}</b>Відділення</span>
      <nav class="crumbs" aria-label="Ви тут"><a href="index.html">Головна</a><span>/</span><a href="poslugy.html">Послуги</a><span>/</span>${d.name}</nav>
    </div>
    <h1 class="h1-fit" style="--len:${d.name.length}" data-split>${d.name}</h1>
    <div class="phead__row">
      <p class="phead__lead" data-reveal style="--d:.3s">${info.lead}</p>
      <div class="phead__facts" data-reveal style="--d:.4s">
        <div><strong>від ${uah(minPrice)} грн</strong>вартість послуг</div>
        <div><strong>${info.prices.length}</strong>послуг у прайсі</div>
        <div><strong>${doc.exp} р.</strong>досвід лікаря</div>
      </div>
    </div>
    <div class="phead__media"><div class="pic"><img src="${d.img}" alt="${d.name} у клініці ORVENA" fetchpriority="high" style="object-position:50% 35%"></div></div>
  </section>

  <section class="sec wrap">
    <div class="when">
      <div class="when__side">
        <span class="tab"><b>→</b>З чим приходять</span>
        <h2 data-split>Коли варто записатися</h2>
        <p data-reveal>Не впевнені, що вам сюди? Опишіть симптоми адміністратору — підкажемо, до якого лікаря йти.</p>
        <a class="btn" href="kontakty.html#zapys" data-book data-dept="${slug}" data-reveal>Записатися ${ARR}</a>
      </div>
      <ol class="when__list">
        ${info.when.map((w, i) => `<li data-reveal><span>${pad(i + 1)}</span><div><h3>${w[0]}</h3><p>${w[1]}</p></div></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="prices">
    <div class="wrap">
      <div class="sec-head">
        <div><span class="tab"><b>→</b>Ціни</span><h2 data-split>Вартість послуг</h2></div>
        <p data-reveal>Ціни в гривнях. Точну вартість обстежень лікар назве до їх початку — без сюрпризів на касі.</p>
      </div>
      <ul class="plist">
        ${info.prices.map(p => `<li class="prow" data-reveal>
          <span class="prow__name">${p[0]}</span>
          <span class="prow__dur">${p[1] ? p[1] + ' хв' : ''}</span>
          <span class="prow__price">${p[3] ? '<small>від</small> ' : ''}${uah(p[2])} грн</span>
          <a class="prow__book" href="kontakty.html#zapys" data-book data-dept="${slug}" aria-label="Записатися: ${p[0]}">${PLUS}<span>Записатися</span></a>
        </li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="sec wrap">
    <div class="ddoc">
      <a class="pic ddoc__pic" href="likari.html#${doc.id}"><img src="${doc.img}" alt="${doc.name}" loading="lazy" decoding="async"></a>
      <div class="ddoc__txt">
        <span class="tab"><b>02</b>Лікар відділення</span>
        <h2 data-split>${doc.name}</h2>
        <p class="ddoc__role" data-reveal>${doc.role} · ${doc.exp} років досвіду</p>
        <p class="ddoc__note" data-reveal>${info.doc}</p>
        <div class="ddoc__btns" data-reveal>
          <a class="btn" href="kontakty.html#zapys" data-book data-dept="${slug}" data-doctor="${doc.id}">Записатися до лікаря ${ARR}</a>
          <a class="btn btn--ghost" href="likari.html#${doc.id}">Медкарта лікаря</a>
        </div>
      </div>
    </div>
  </section>

  <section class="sec wrap" style="padding-top:0">
    <div class="faq">
      <div class="faq__side">
        <span class="tab"><b>?</b>Питання</span>
        <h2 data-split>Часті питання</h2>
        <p data-reveal>Не знайшли відповіді? Напишіть нам у Telegram або зателефонуйте — <a href="${D.phoneHref}">${D.phone}</a>.</p>
      </div>
      <div class="faq__list">
        ${info.faq.map((f, i) => `<div class="faq__row" data-reveal>
          <button type="button" aria-expanded="false" aria-controls="faq${i}"><span>${f[0]}</span><i aria-hidden="true"></i></button>
          <div class="faq__body" id="faq${i}"><div><p>${f[1]}</p></div></div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="wrap">
    <div class="others">
      <h2 class="others__h" data-split>Інші відділення</h2>
      <ul>
        ${D.depts.map((x, i) => x.slug === slug ? '' : `<li><a href="${x.slug}.html"><small>${pad(i + 1)}</small>${x.name}${ARR}</a></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="wrap">
    <a class="next" href="${next.slug}.html">
      <span class="next__lbl">Наступне відділення</span>
      <span class="next__t" style="--len:${next.name.length}"><b>${pad(D.deptIndex(next.slug) + 1)}</b><span>${next.name}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
    </a>
  </section>`;

  /* FAQ: акордеон (відкрите питання — одне) */
  const rows = [...document.querySelectorAll('.faq__row')];
  rows.forEach(r => r.querySelector('button').addEventListener('click', () => {
    const open = !r.classList.contains('on');
    rows.forEach(x => { x.classList.remove('on'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
    if (open) { r.classList.add('on'); r.querySelector('button').setAttribute('aria-expanded', 'true'); }
  }));
})();
