/* ORVENA — шаблон статті блогу (сторінки blog-*.html збирає gen_pages.py). Малює ДО core.js */
(function () {
  const D = window.ORV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');
  const ARR = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const ARR2 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const slug = document.body.dataset.post;
  const pi = D.posts.findIndex(p => p.slug === slug);
  const p = D.posts[pi], a = D.art[slug];
  const doc = D.doctors.find(d => d.id === p.author);
  const di = (D.docInfo || {})[doc.id] || {};
  const next = D.posts[(pi + 1) % D.posts.length];
  // «Читайте також»: спершу з тієї ж теми, далі найсвіжіші
  const rel = D.posts.filter(x => x.slug !== slug).sort((x, y) => (y.dept === p.dept) - (x.dept === p.dept)).slice(0, 3);
  const card = (x, k) => `
    <a class="post" href="blog-${x.slug}.html">
      <div class="pic" style="--d:${k * .1}s"><img src="${x.img}" alt="" loading="lazy" decoding="async"></div>
      <div class="post__meta" data-reveal><b>${x.tag}</b><span>${x.read} хв читання</span></div>
      <h3 data-reveal>${x.title}</h3>
    </a>`;

  const body = a.sections.map(([id, h, html], k) => `
      <section class="art__sec" id="${id}">
        <h2>${h}</h2>
        ${html}
      </section>
      ${k === a.quoteAt ? `<figure class="art__quote"><blockquote>«${a.quote}»</blockquote><figcaption><img src="${doc.img}" alt="" loading="lazy"><span><b>${doc.name}</b>${doc.role}</span></figcaption></figure>` : ''}
      ${k === a.alarmAt ? `<aside class="art__alarm"><h3><i aria-hidden="true">!</i>Коли час до лікаря</h3><ul>${a.alarm.map(t => `<li>${t}</li>`).join('')}</ul><a class="prow__book" href="kontakty.html#zapys" data-book data-dept="${p.dept}" data-doctor="${doc.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg><span>Записатися</span></a></aside>` : ''}`).join('');

  $('#post').innerHTML = `
  <div class="art-prog" aria-hidden="true"><i id="artProg"></i></div>

  <section class="phead art-head wrap">
    <div class="phead__top" data-reveal>
      <span class="tab"><b>04</b>Блог</span>
      <nav class="crumbs" aria-label="Ви тут"><a href="index.html">Головна</a><span>/</span><a href="blog.html">Блог</a><span>/</span>${p.tag}</nav>
    </div>
    <div class="art-head__meta" data-reveal><b>${p.tag}</b><span>${p.date}</span><span>${p.read} хв читання</span></div>
    <h1 data-split>${p.title}</h1>
    <div class="phead__row">
      <p class="phead__lead" data-reveal style="--d:.3s">${p.lead}</p>
      <a class="art-author" href="likari.html#${doc.id}" data-reveal style="--d:.4s">
        <img src="${doc.img}" alt="">
        <span><small>Автор статті</small><b>${doc.name}</b>${doc.role}</span>
      </a>
    </div>
    <div class="phead__media"><div class="pic"><img src="${p.img}" alt="${p.title}" fetchpriority="high"></div></div>
  </section>

  <section class="wrap art">
    <details class="art__toc" id="artToc">
      <summary>Зміст статті <i aria-hidden="true"></i></summary>
      <ol>${a.sections.map(([id, h], k) => `<li><a href="#${id}"><span>${pad(k + 1)}</span>${h}</a></li>`).join('')}</ol>
    </details>
    <article class="art__body">
      ${body}
      <p class="art__note">Стаття має ознайомчий характер і не замінює консультацію лікаря.</p>
    </article>
  </section>

  <section class="sec wrap">
    <div class="ddoc">
      <a class="pic ddoc__pic" href="likari.html#${doc.id}"><img src="${doc.img}" alt="${doc.name}" loading="lazy" decoding="async"></a>
      <div class="ddoc__txt">
        <span class="tab"><b>02</b>Автор статті</span>
        <h2 data-split>${doc.name}</h2>
        <p class="ddoc__role" data-reveal>${doc.role} · ${doc.exp} років досвіду</p>
        ${di.about ? `<p class="ddoc__note" data-reveal>${di.about}</p>` : ''}
        <div class="ddoc__btns" data-reveal>
          <a class="btn" href="kontakty.html#zapys" data-book data-dept="${p.dept}" data-doctor="${doc.id}">Записатися до лікаря ${ARR}</a>
          <a class="btn btn--ghost" href="likari.html#${doc.id}">Медкарта лікаря</a>
        </div>
      </div>
    </div>
  </section>

  <section class="wrap">
    <div class="sec-head">
      <div><span class="tab"><b>→</b>Блог</span><h2 data-split>Читайте також</h2></div>
      <a class="link" href="blog.html" data-reveal>Усі статті ${ARR}</a>
    </div>
    <div class="posts">${rel.map(card).join('')}</div>
  </section>

  <section class="wrap">
    <a class="next next--art" href="blog-${next.slug}.html">
      <span class="next__lbl">Наступна стаття · ${next.tag}</span>
      <span class="next__t"><span>${next.title}</span>${ARR2}</span>
    </a>
  </section>`;

  /* прогрес читання */
  const prog = $('#artProg'), art = $('.art__body');
  let ticking = false;
  const upd = () => {
    const r = art.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (innerHeight * .4 - r.top) / (r.height - innerHeight * .3)));
    prog.style.transform = `scaleX(${k.toFixed(4)})`; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  new ResizeObserver(upd).observe(art);

  /* зміст: на ПК — відкритий і «прилипає», на телефоні — розкривашка; підсвічуємо поточний розділ */
  const toc = $('#artToc'), mq = matchMedia('(min-width: 901px)');
  const syncToc = () => { toc.open = mq.matches; };
  syncToc(); mq.addEventListener('change', syncToc);
  const links = $$('a', toc);
  const secs = a.sections.map(([id]) => document.getElementById(id));
  const mark = () => {
    let cur = 0;
    secs.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * .35) cur = k; });
    links.forEach((l, k) => l.classList.toggle('on', k === cur));
  };
  addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
  mark();
  toc.addEventListener('click', e => {
    const l = e.target.closest('a'); if (!l) return;
    e.preventDefault();
    if (!mq.matches) toc.open = false; // спершу згортаємо зміст: інакше позиція розділу зсунеться
    const t = document.getElementById(l.hash.slice(1));
    const y = t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 76) - 24;
    scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
})();
