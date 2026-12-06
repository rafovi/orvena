/* ORVENA — сторінка «Блог»: головна стаття, фільтр за темами, картки. Малює ДО core.js */
(function () {
  const D = window.ORV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ARR = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = id => D.doctors.find(d => d.id === id);
  const posts = D.posts; // вже від найсвіжішої
  const topics = D.depts.filter(dp => posts.some(p => p.dept === dp.slug));
  $('#blogN').textContent = posts.length;
  $('#blogT').textContent = topics.length;

  /* головна (найсвіжіша) стаття */
  const f = posts[0], fd = doc(f.author);
  const feat = $('#blogFeat');
  feat.href = `blog-${f.slug}.html`;
  feat.innerHTML = `
    <div class="pic bfeat__pic"><img src="${f.img}" alt="${f.title}" fetchpriority="high"></div>
    <div class="bfeat__txt">
      <div class="post__meta" data-reveal><b>${f.tag}</b><span>${f.date}</span><span>${f.read} хв читання</span></div>
      <h2 data-split>${f.title}</h2>
      <p data-reveal>${f.lead}</p>
      <div class="bfeat__foot" data-reveal>
        <span class="bcard__by"><img src="${fd.img}" alt=""><span><b>${fd.name}</b>${fd.role}</span></span>
        <span class="link">Читати ${ARR}</span>
      </div>
    </div>`;

  /* картки */
  const grid = $('#blogGrid');
  grid.innerHTML = posts.map((p, k) => {
    const d = doc(p.author);
    return `
    <a class="bcard" href="blog-${p.slug}.html" data-dept="${p.dept}"${k === 0 ? ' data-feat hidden' : ''}>
      <div class="pic" style="--d:${(k % 3) * .08}s"><img src="${p.img}" alt="" loading="lazy" decoding="async"></div>
      <div class="post__meta" data-reveal><b>${p.tag}</b><span>${p.date}</span><span>${p.read} хв</span></div>
      <h3 data-reveal>${p.title}</h3>
      <span class="bcard__by" data-reveal><img src="${d.img}" alt="" loading="lazy"><span><b>${d.name}</b>${d.role}</span></span>
    </a>`;
  }).join('');
  const cards = $$('.bcard', grid);

  /* вкладки тем */
  const tabs = $('#blogTabs');
  tabs.innerHTML = `<button type="button" data-dept="" aria-pressed="true">Усі<small>${posts.length}</small></button>` +
    topics.map(t => `<button type="button" data-dept="${t.slug}" aria-pressed="false">${t.name}</button>`).join('');
  let dept = '';
  function apply(animate = true) {
    const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
    let n = 0;
    cards.forEach(c => {
      // на «Усі» головна стаття стоїть окремо зверху, тож у сітці її не дублюємо
      const ok = dept ? c.dataset.dept === dept : !('feat' in c.dataset);
      c.hidden = !ok; if (ok) n++;
    });
    feat.hidden = !!dept;
    $('#blogFound').textContent = dept ? `${n} з ${posts.length}` : '';
    $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dept === dept)));
    if (!animate || reduce) return;
    cards.forEach(c => {
      if (c.hidden) return;
      const a = before.get(c), b = c.getBoundingClientRect();
      if (a) {
        const dx = a.left - b.left, dy = a.top - b.top;
        if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.22,.8,.2,1)' });
      } else c.animate([{ opacity: 0, transform: 'translateY(24px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'backwards' });
    });
  }
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    dept = b.dataset.dept; apply();
    // якщо стрічка вже під шапкою — повертаємо до початку списку
    const bar = $('.bbar');
    if (bar.getBoundingClientRect().top < 140) scrollTo({ top: grid.getBoundingClientRect().top + scrollY - 220, behavior: reduce ? 'auto' : 'smooth' });
    b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  });
  apply(false);

  /* стрілки стрічки тем (мишею без смуги прокрутки інакше не прогорнути) */
  const rail = $('#blogRail');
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
})();
