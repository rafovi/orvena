/* ORVENA — головна */
(function () {
  const D = window.ORV, $ = s => document.querySelector(s);
  const ARR = D.ARR;
  const pad = n => String(n).padStart(2, '0');

  /* стан «відчинено/зачинено» */
  const st = D.openState(), badge = $('#openBadge');
  badge.classList.toggle('is-closed', !st.open);
  badge.querySelector('strong').textContent = st.title;
  badge.querySelector('span').textContent = st.sub;

  /* бігучий рядок */
  const names = D.depts.map(d => `<span>${d.name}</span>`).join('');
  $('#ticker').innerHTML = names + names;

  /* відділення */
  const track = $('#hsTrack');
  track.innerHTML = D.depts.map((d, i) => `
    <a class="dcard" href="${d.slug}.html">
      <div class="dcard__img"><img src="${d.img}" alt="${d.name}" loading="lazy" decoding="async"><span class="dcard__num">${pad(i + 1)}</span></div>
      <h3>${d.name}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg></h3>
      <p>${d.short}</p>
    </a>`).join('');

  const hs = $('#hs'), num = $('#hsNum'), bar = $('#hsBar');
  const pinMQ = matchMedia('(hover: hover) and (min-width: 901px)');
  let dist = 0, top = 0, screenH = innerHeight, lastW = innerWidth, raf = 0;
  const setUI = p => {
    bar.style.transform = `scaleX(${p})`;
    num.textContent = pad(Math.min(D.depts.length, 1 + Math.round(p * (D.depts.length - 1))));
  };
  function measure() {
    if (innerWidth !== lastW || pinMQ.matches) { screenH = innerHeight; lastW = innerWidth; }
    if (pinMQ.matches) {
      const last = track.lastElementChild;
      dist = Math.max(0, last.offsetLeft + last.offsetWidth + parseFloat(getComputedStyle(track).paddingLeft) - document.documentElement.clientWidth);
      hs.style.height = (screenH + dist) + 'px';
      top = hs.getBoundingClientRect().top + scrollY;
    } else {
      hs.style.height = ''; track.style.transform = '';
    }
    update();
  }
  function update() {
    raf = 0;
    if (pinMQ.matches) {
      const p = dist ? Math.min(1, Math.max(0, (scrollY - top) / dist)) : 0;
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      setUI(p);
    } else {
      const max = track.scrollWidth - track.clientWidth;
      setUI(max > 0 ? track.scrollLeft / max : 0);
    }
  }
  addEventListener('scroll', () => { if (pinMQ.matches && !raf) raf = requestAnimationFrame(update); }, { passive: true });
  track.addEventListener('scroll', () => { if (!pinMQ.matches && !raf) raf = requestAnimationFrame(update); }, { passive: true });
  new ResizeObserver(measure).observe(document.body);
  pinMQ.addEventListener('change', measure);
  addEventListener('load', measure);
  measure();

  /* «липкий» блок: позначки прогресу */
  const bars = document.querySelectorAll('.about__prog i');
  document.querySelectorAll('.about__item').forEach((it, i) => {
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) bars.forEach((b, k) => b.classList.toggle('on', k <= i));
    }), { rootMargin: '-45% 0px -45% 0px' }).observe(it);
  });

  /* лікарі */
  const docs = $('#docs');
  docs.innerHTML = D.doctors.slice(0, 4).map((d, i) => `
    <a class="doc" href="likari.html#${d.id}">
      <div class="pic" style="--d:${i * .1}s"><img src="${d.img}" alt="${d.name}" loading="lazy" decoding="async"></div>
      <h3 data-reveal style="--d:${i * .1}s">${d.name}</h3>
      <p data-reveal style="--d:${i * .1 + .05}s">${d.role}<b>${d.exp} р. досвіду</b></p>
    </a>`).join('');
  docs.querySelectorAll('.pic, [data-reveal]').forEach(D.observe);

  /* відгуки */
  const stage = $('#revs');
  stage.innerHTML = D.reviews.slice(0, 4).map(r => `
    <figure class="rev" style="margin:0">
      <q>${r.text}</q>
      <footer><b>${r.name}</b><span>${D.deptBy(r.dept).name}</span></footer>
    </figure>`).join('');
  const revs = [...stage.children];
  revs.forEach(r => D.split(r.querySelector('q')));
  let cur = 0, timer;
  const show = k => {
    cur = (k + revs.length) % revs.length;
    revs.forEach((r, i) => r.classList.toggle('on', i === cur));
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), 8000); };
  $('#revPrev').addEventListener('click', () => { show(cur - 1); auto(); });
  $('#revNext').addEventListener('click', () => { show(cur + 1); auto(); });
  // запускаємо, коли блок на екрані
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { show(0); auto(); o.disconnect(); } }), { threshold: .4 }).observe(stage);

  /* блог */
  const posts = $('#posts');
  posts.innerHTML = D.posts.slice(0, 3).map((p, i) => `
    <a class="post" href="blog-${p.slug}.html">
      <div class="pic" style="--d:${i * .1}s"><img src="${p.img}" alt="" loading="lazy" decoding="async"></div>
      <div class="post__meta" data-reveal><b>${p.tag}</b><span>${p.read} хв читання</span></div>
      <h3 data-reveal>${p.title}</h3>
    </a>`).join('');
  posts.querySelectorAll('.pic, [data-reveal]').forEach(D.observe);
})();
