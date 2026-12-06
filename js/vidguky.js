/* ORVENA — сторінка «Відгуки»: відгук-цитата, фільтр за відділенням, картки. Малює ДО core.js */
(function () {
  const D = window.ORV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>';
  const stars = n => `<span class="stars" role="img" aria-label="Оцінка ${n} з 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;
  const docOf = dept => D.doctors.find(d => d.dept === dept);
  const revs = D.reviews.map(r => ({ ...r, rate: r.rate || 5, dep: D.deptBy(r.dept), doc: docOf(r.dept) }));
  const deps = D.depts.filter(dp => revs.some(r => r.dept === dp.slug));
  const avg = revs.reduce((s, r) => s + r.rate, 0) / revs.length;
  $('#revAvg').textContent = avg.toFixed(1).replace('.', ',');
  $('#revN').textContent = revs.length;
  $('#revD').textContent = deps.length;

  /* відгук-цитата */
  const t = revs.find(r => r.name.startsWith('Тетяна')) || revs[0];
  $('#revTop').innerHTML = `
    <figure class="rtop__in">
      <div class="pic rtop__pic"><img src="${t.doc.img}" alt="${t.doc.name}" loading="lazy" decoding="async"></div>
      <div class="rtop__txt">
        ${stars(t.rate)}
        <blockquote data-split>«${t.text}»</blockquote>
        <figcaption data-reveal><b>${t.name}</b><span>пацієнтка відділення «${t.dep.name}» · лікар — <a href="likari.html#${t.doc.id}">${t.doc.name}</a></span></figcaption>
      </div>
    </figure>`;

  /* картки */
  const grid = $('#revGrid');
  grid.innerHTML = revs.map((r, k) => `
    <article class="rcard" data-dept="${r.dept}" data-reveal style="--d:${(k % 3) * .06}s">
      <div class="rcard__top">${stars(r.rate)}<span>${r.date || ''}</span></div>
      <p class="rcard__txt">${r.text}</p>
      <button type="button" class="rcard__more" hidden aria-expanded="false">Читати повністю</button>
      <footer class="rcard__foot">
        <b>${r.name}</b>
        <a href="likari.html#${r.doc.id}"><img src="${r.doc.img}" alt="" loading="lazy"><span>${r.dep.name}<small>${r.doc.name}</small></span></a>
      </footer>
    </article>`).join('');
  const cards = $$('.rcard', grid);

  /* «Читати повністю» — лише якщо текст справді обрізаний */
  const checkMore = () => cards.forEach(c => {
    const p = $('.rcard__txt', c), b = $('.rcard__more', c);
    if (c.classList.contains('open')) return;
    b.hidden = p.scrollHeight <= p.clientHeight + 2;
  });
  grid.addEventListener('click', e => {
    const b = e.target.closest('.rcard__more'); if (!b) return;
    const c = b.closest('.rcard'), open = !c.classList.contains('open');
    c.classList.toggle('open', open);
    b.textContent = open ? 'Згорнути' : 'Читати повністю';
    b.setAttribute('aria-expanded', String(open));
  });
  new ResizeObserver(checkMore).observe(grid);
  document.fonts && document.fonts.ready.then(checkMore);

  /* вкладки відділень */
  const tabs = $('#revTabs');
  tabs.innerHTML = `<button type="button" data-dept="" aria-pressed="true">Усі<small>${revs.length}</small></button>` +
    deps.map(dp => `<button type="button" data-dept="${dp.slug}" aria-pressed="false">${dp.name}<small>${revs.filter(r => r.dept === dp.slug).length}</small></button>`).join('');
  let dept = '';
  function apply(animate = true) {
    const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
    let n = 0;
    cards.forEach(c => { const ok = !dept || c.dataset.dept === dept; c.hidden = !ok; if (ok) n++; });
    $('#revFound').textContent = dept ? `${n} з ${revs.length}` : '';
    $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dept === dept)));
    checkMore();
    if (!animate || reduce) return;
    cards.forEach(c => {
      if (c.hidden) return;
      const a = before.get(c), b = c.getBoundingClientRect();
      if (a) {
        const dx = a.left - b.left, dy = a.top - b.top;
        if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.22,.8,.2,1)' });
      } else c.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'backwards' });
    });
  }
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    dept = b.dataset.dept; apply();
    const bar = $('.bbar');
    if (bar.getBoundingClientRect().top < 140) scrollTo({ top: grid.getBoundingClientRect().top + scrollY - 220, behavior: reduce ? 'auto' : 'smooth' });
    b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  });
  apply(false);

  /* стрілки стрічки вкладок */
  const rail = $('#revRail');
  const edges = () => {
    const max = tabs.scrollWidth - tabs.clientWidth;
    rail.classList.toggle('can-l', tabs.scrollLeft > 4);
    rail.classList.toggle('can-r', tabs.scrollLeft < max - 4);
  };
  $$('.dbar__arr', rail).forEach(b => b.addEventListener('click', () => tabs.scrollBy({ left: +b.dataset.dir * tabs.clientWidth * .7, behavior: reduce ? 'auto' : 'smooth' })));
  tabs.addEventListener('scroll', edges, { passive: true });
  new ResizeObserver(edges).observe(tabs);
  edges();

  /* месенджери */
  $('#revShare').innerHTML = `
    <a class="btn" href="${D.telegram}" target="_blank" rel="noopener">Написати в Telegram</a>
    <a class="btn btn--ghost" href="${D.viber}">Написати у Viber</a>`;
})();
