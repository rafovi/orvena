/* ORVENA — спільне для всіх сторінок: шапка, меню-«медкарта», підвал, шторка переходів, анімації */
(function () {
  const D = window.ORV;
  const page = document.body.dataset.page || 'home';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ARR = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  window.ORV.ARR = ARR;
  const LOGO = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26Z"/><path d="M16 9v14M9 16h14" stroke="#B4603F" stroke-width="2"/></svg>';
  const ICO = {
    tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 4.3 18.3 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.5 13 2 11.6c-1-.3-1-1 .2-1.5L20.1 3.2c.8-.3 1.6.2 1.3 1.1Z"/></svg>',
    vb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3c5 0 8 2.6 8 7.4 0 4.6-3 7-8 7-.8 0-1.6 0-2.4-.2L6 20v-3.7C4.6 15 4 13 4 10.4 4 5.6 7 3 12 3Z"/><path d="M9.5 8.2c.3 2.6 2.3 4.6 4.8 5l.9-.9 1.5.8"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/></svg>'
  };
  window.ORV.ICO = ICO;
  const PLUS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg>';

  /* ---------- шапка ---------- */
  const navLinks = D.sections.map(s => `<a href="${s.href}"${s.key === page ? ' aria-current="page"' : ''}><small>${s.num}</small>${s.title}</a>`).join('');
  const hdr = document.createElement('header');
  hdr.className = 'hdr';
  hdr.innerHTML = `
    <a class="logo" href="index.html" aria-label="ORVENA — на головну">${LOGO}<span>ORVENA</span></a>
    <nav aria-label="Розділи">${navLinks}</nav>
    <div class="hdr__right">
      <a class="hdr__tel" href="${D.phoneHref}">${D.phone}</a>
      <a class="btn btn--book" href="kontakty.html#zapys" data-book>${PLUS}<span>Записатися</span></a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="menu"><i></i><b>Меню</b></button>
    </div>`;
  document.body.prepend(hdr);

  /* ---------- меню-«медкарта» ---------- */
  const menu = document.createElement('div');
  menu.className = 'menu'; menu.id = 'menu';
  menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Меню');
  menu.innerHTML = `
    <div class="menu__bg"></div>
    <div class="menu__top">
      <a class="logo" href="index.html">${LOGO}<span>ORVENA</span></a>
      <button class="burger menu__close" type="button"><i></i><b>Закрити</b></button>
    </div>
    <ul class="menu__list">
      <li><a href="index.html"${page === 'home' ? ' aria-current="page"' : ''} data-img="img/hero.webp" style="transition-delay:.25s"><b>00</b><span>Головна</span><small>Про ORVENA коротко</small></a></li>
      ${D.sections.map((s, i) => `<li><a href="${s.href}"${s.key === page ? ' aria-current="page"' : ''} data-img="${s.img}" style="transition-delay:${.3 + i * .05}s"><b>${s.num}</b><span>${s.title}</span><small>${s.note}</small></a></li>`).join('')}
    </ul>
    <div class="menu__side">
      <div class="menu__pics">${['img/hero.webp', ...D.sections.map(s => s.img)].map(src => `<img src="${src}" alt="" loading="lazy" decoding="async" data-src="${src}">`).join('')}</div>
      <div class="menu__info">
        <div>Телефон<a href="${D.phoneHref}">${D.phone}</a></div>
        <div>Графік<strong>${D.hours.text}</strong></div>
        <div>Адреса<strong>${D.address}</strong></div>
        <div>Месенджери<div class="soc" style="margin-top:6px"><a href="${D.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${ICO.tg}</a><a href="${D.viber}" aria-label="Viber">${ICO.vb}</a></div></div>
      </div>
    </div>`;
  document.body.append(menu);
  const burger = $('.hdr .burger');
  const pics = $$('.menu__pics img', menu);
  const showPic = src => pics.forEach(p => p.classList.toggle('on', p.dataset.src === src));
  showPic((D.sections.find(s => s.key === page) || { img: 'img/hero.webp' }).img);
  $$('.menu__list a', menu).forEach(a => {
    a.addEventListener('mouseenter', () => showPic(a.dataset.img));
    a.addEventListener('focus', () => showPic(a.dataset.img));
  });
  let lastFocus = null;
  function openMenu() {
    lastFocus = document.activeElement;
    menu.classList.add('is-open'); burger.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => $('.menu__close', menu).focus({ preventScroll: true }), 50);
  }
  function closeMenu() {
    // посилання ховаються одразу, фон їде вгору
    $$('.menu__list a', menu).forEach(a => { a.style.transitionDelay = '0s'; });
    menu.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
    setTimeout(() => $$('.menu__list a', menu).forEach((a, i) => { a.style.transitionDelay = (.25 + i * .05) + 's'; }), 800);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  window.ORV.closeMenu = closeMenu;
  burger.addEventListener('click', openMenu);
  $('.menu__close', menu).addEventListener('click', closeMenu);
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu(); });

  /* шапка: фон після прокрутки, ховається при русі вниз */
  let lastY = scrollY, ticking = false;
  function onScroll() {
    const y = scrollY;
    hdr.classList.toggle('is-solid', y > 30);
    if (!menu.classList.contains('is-open')) hdr.classList.toggle('is-hidden', y > 400 && y > lastY + 2);
    if (y < lastY - 2) hdr.classList.remove('is-hidden');
    lastY = y; ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- підвал ---------- */
  const ftr = document.createElement('footer');
  ftr.className = 'ftr';
  ftr.innerHTML = `
    <div class="wrap">
      <div class="ftr__cta">
        <h2>Здоров’я, на яке <em>є час</em></h2>
        <a class="btn btn--light" href="kontakty.html#zapys" data-book>Записатися на прийом ${ARR}</a>
      </div>
      <div class="ftr__grid">
        <div>
          <h4>Клініка ORVENA</h4>
          <a class="big" href="${D.phoneHref}">${D.phone}</a>
          <p>${D.address}<br>${D.district}<br>${D.hours.text}</p>
          <div class="soc">
            <a href="${D.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${ICO.tg}</a>
            <a href="${D.viber}" aria-label="Viber">${ICO.vb}</a>
            <a href="${D.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ICO.ig}</a>
          </div>
        </div>
        <div><h4>Розділи</h4><ul>${D.sections.map(s => `<li><a href="${s.href}">${s.title}</a></li>`).join('')}</ul></div>
        <div><h4>Відділення</h4><ul>${D.depts.slice(0, 5).map(d => `<li><a href="${d.slug}.html">${d.name}</a></li>`).join('')}</ul></div>
        <div><h4>&nbsp;</h4><ul>${D.depts.slice(5).map(d => `<li><a href="${d.slug}.html">${d.name}</a></li>`).join('')}</ul></div>
      </div>
      <div class="ftr__mark" aria-hidden="true">ORVENA</div>
      <div class="ftr__bot">
        <span>© 2026 ORVENA. Концепт-сайт для портфоліо: лікарі, ціни й відгуки вигадані.</span>
        <span>Фото: Unsplash</span>
      </div>
    </div>`;
  document.body.append(ftr);

  /* ---------- шторка переходів між сторінками ---------- */
  const curtain = document.createElement('div');
  curtain.className = 'curtain'; curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<div class="curtain__in"><b></b><div></div></div>';
  document.body.append(curtain);
  const labelFor = href => {
    const file = (href.split('/').pop() || 'index.html').split('#')[0].split('?')[0] || 'index.html';
    const s = D.sections.find(x => x.href === file);
    if (s) return [s.num, s.title];
    const d = D.depts.find(x => x.slug + '.html' === file);
    if (d) return ['03', d.name];
    if (/^blog-/.test(file)) return ['04', 'Блог'];
    return ['00', 'ORVENA'];
  };
  const setLabel = ([n, t]) => { $('.curtain__in b', curtain).textContent = n; $('.curtain__in div', curtain).textContent = t; };
  // вхід: шторка вже закриває сторінку (клас is-entering додано в <head>), прибираємо її
  const root = document.documentElement;
  if (root.classList.contains('is-entering')) {
    setLabel(labelFor(location.pathname));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      curtain.classList.add('is-leave');
      root.classList.remove('is-entering');
      setTimeout(() => curtain.classList.remove('is-leave'), 950);
    }));
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    const norm = p => p.replace(/index\.html$/, '');
    if (norm(url.pathname) === norm(location.pathname)) {
      if (url.hash) return; // якорі на тій самій сторінці
      e.preventDefault(); // та сама сторінка (напр. логотип на головній) — просто вгору
      if (menu.classList.contains('is-open')) closeMenu();
      scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    e.preventDefault();
    setLabel(labelFor(url.pathname));
    sessionStorage.setItem('orv-nav', '1');
    curtain.classList.remove('is-leave');
    void curtain.offsetWidth;
    curtain.classList.add('is-cover');
    setTimeout(() => { location.href = a.href; }, 820);
  });
  // повернення кнопкою «назад» зі збереженої сторінки
  addEventListener('pageshow', e => {
    if (e.persisted) { curtain.classList.remove('is-cover', 'is-leave'); root.classList.remove('is-entering'); }
  });

  /* ---------- заставка «Коридор арок»: лише при першому заході на сайт ---------- */
  let introDone = Promise.resolve();
  if (root.classList.contains('is-intro')) {
    const seen = () => { try { sessionStorage.setItem('orv-seen', '1'); } catch (e) {} };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.remove('is-intro'); seen();
    } else {
      introDone = new Promise(done => runIntro(done, seen));
    }
  }
  function runIntro(done, seen) {
    const SLUGS = ['uzd', 'dermatologiya', 'ortopediya', 'ginekologiya', 'endokrynologiya', 'hirurgiya'];
    const heroPic = $('.hero__arch'), heroImg = heroPic && $('img', heroPic);
    const items = SLUGS.map((s, i) => ({
      src: `img/intro/a${i + 1}.webp`, num: String(i + 1).padStart(2, '0'),
      name: (D.depts.find(d => d.slug === s) || {}).name || ''
    }));
    items.push({ src: heroImg ? heroImg.getAttribute('src') : 'img/intro/a7.webp', last: true });
    const N = items.length - 1; // остання арка — ORVENA
    const intro = document.createElement('div');
    intro.className = 'intro'; intro.setAttribute('aria-hidden', 'true');
    intro.innerHTML = `
      <div class="intro__bg"></div>
      <div class="intro__hall">${items.map((it, i) => `
        <div class="ia${it.last ? ' ia--last' : ''}" style="z-index:${N - i}"><div class="ia__in">
          <div class="ia__pic"><img src="${it.src}" alt="">${it.last ? '<i class="ia__dim"></i>' : ''}</div>
          ${it.last ? '' : `<span class="ia__cap"><b>${it.num}</b>${it.name}</span>`}
        </div></div>`).join('')}
      </div>
      <div class="intro__word"></div>`;
    document.body.append(intro);
    root.classList.add('intro-ready');
    const hall = $('.intro__hall', intro), els = $$('.ia', intro), last = els[N];
    const word = $('.intro__word', intro), bg = $('.intro__bg', intro), dim = $('.ia__dim', intro);
    const E = 'cubic-bezier(.22,.8,.2,1)', EIO = 'cubic-bezier(.7,0,.2,1)';
    let finished = false, outStarted = false, letters = [], toHero = false, geo = null;
    const anims = [];
    const A = (el, kf, o) => { const a = el.animate(kf, Object.assign({ fill: 'both', easing: E }, o)); anims.push(a); return a; };
    window.ORV._intro = { anims, out: () => out() }; // для перевірки по кадрах

    // позиції літер логотипа в шапці (з кернінгом): кожна літера окремо через Range
    const logoSpan = $('.hdr .logo span');
    const measure = () => {
      const tn = logoSpan.firstChild, r = document.createRange();
      return [...tn.textContent].map((ch, k) => {
        r.setStart(tn, k); r.setEnd(tn, k + 1);
        const b = r.getBoundingClientRect();
        return { ch, x: b.left, y: b.top, w: b.width, h: b.height };
      });
    };
    // cubic-bezier як функція (для руху «камери»)
    const bez = (x1, y1, x2, y2) => u => {
      let t = u;
      for (let i = 0; i < 8; i++) {
        const x = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - u;
        const dx = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
        if (Math.abs(dx) < 1e-6) break;
        t = Math.min(1, Math.max(0, t - x / dx));
      }
      return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
    };
    const clamp = v => Math.min(1, Math.max(0, v));
    const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };

    // фото й шрифт — заздалегідь (decode), щоб під час польоту нічого не підвантажувалось
    const imgs = $$('img', intro);
    Promise.race([
      Promise.all([
        document.fonts ? document.fonts.load('23px Prata', 'ORVENA').catch(() => {}) : 0,
        ...imgs.map(i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}))
      ]),
      new Promise(r => setTimeout(r, 1600))
    ]).then(() => requestAnimationFrame(start));

    let outTimer = 0;
    function start() {
      const vw = innerWidth, vh = innerHeight;
      // арка в повному розмірі: на головній — рівно арка-фото першого екрана
      let R = null, rad = '999px 999px 22px 22px';
      if (heroPic) {
        const r = heroPic.getBoundingClientRect();
        if (r.width > 60 && r.top > -40 && r.top < vh * .6) {
          R = { x: r.left, y: r.top, w: r.width, h: r.height }; toHero = true;
          rad = getComputedStyle(heroPic).borderRadius;
          heroPic.style.visibility = 'hidden';
        }
      }
      if (!R) { const w = Math.min(520, vw * .8), h = w / .78; R = { x: (vw - w) / 2, y: (vh - h) / 2, w, h }; }
      const b = Math.min(vh * .56 / R.h, vw * .68 / R.w); // масштаб арки «на відстані кроку»
      const CX = vw / 2, CY = vh * .46, HZ = CY - R.h * b * .16; // горизонт трохи вище центру
      const ox = R.x + R.w / 2, oy = R.y + R.h / 2;
      hall.style.cssText = `--k:${(1 / b).toFixed(4)};--bw:${(1.2 / b).toFixed(3)}px`;
      els.forEach(el => { el.style.left = R.x + 'px'; el.style.top = R.y + 'px'; el.style.width = R.w + 'px'; el.style.height = R.h + 'px'; el.style.borderRadius = rad; });

      const P = 1.8; // відстань «камери» (у кроках між арками)
      const tf = x => {
        const k = P / (P + Math.max(x, -1.5)), y = HZ + (CY - HZ) * k;
        return `translate(${(CX - ox).toFixed(2)}px,${(y - oy).toFixed(2)}px) scale(${(b * k).toFixed(4)})`;
      };
      // фото дальньої арки проявляється, поки його ще закриває ближча, — без «подвійної експозиції»
      const photoOp = x => x > 1.15 ? smooth((1.6 - x) / .45) : x > .06 ? 1 : smooth((x + .2) / .26);
      const frameOp = x => x > -.4 ? 1 : smooth((x + .95) / .55);
      geo = { tf, b, CX, CY, ox, oy, R, vw, vh };

      // 1–2. контури арок проступають, «камера» летить коридором і гальмує біля останньої
      const T = 2500, T1 = 230, M = 80, C0 = -.6, ease = bez(.55, 0, .16, 1);
      els.forEach((el, i) => {
        const outer = [], inner = [];
        for (let f = 0; f <= M; f++) {
          const t = T * f / M, c = C0 + (N - C0) * ease(clamp((t - T1) / (T - T1)));
          const x = i - c, draw = smooth((t - i * 75) / 420);
          outer.push({ offset: f / M, transform: tf(x), opacity: +(draw * (i === N ? 1 : frameOp(x))).toFixed(3) });
          inner.push({ offset: f / M, opacity: +(i === N ? smooth((1.6 - x) / .45) : photoOp(x)).toFixed(3) });
        }
        A(el, outer, { duration: T, easing: 'linear' });
        A($('.ia__in', el), inner, { duration: T, easing: 'linear' });
      });

      // 3. ORVENA в останній арці
      const L = measure();
      const x0 = L[0].x, x1 = L[L.length - 1].x + L[L.length - 1].w;
      const cx = (x0 + x1) / 2, cy = L[0].y + L[0].h / 2;
      const S = (R.w * b * .74) / (x1 - x0);
      const fs = parseFloat(getComputedStyle(logoSpan).fontSize);
      letters = L.map(l => {
        const el = document.createElement('span');
        el.textContent = l.ch;
        el.style.cssText = `left:${l.x}px;top:${l.y}px;font-size:${fs * S}px`;
        word.append(el);
        return { el, dx: CX + S * (l.x - cx) - l.x, dy: CY + S * (l.y - cy) - l.y };
      });
      geo.S = S;
      const t3 = 2050;
      letters.forEach((l, k) => A(l.el, [
        { transform: `translate(${l.dx}px,${l.dy + fs * S * .45}px)`, opacity: 0 },
        { transform: `translate(${l.dx}px,${l.dy}px)`, opacity: 1 }
      ], { duration: 640, delay: t3 + k * 55 }));
      outTimer = setTimeout(out, t3 + letters.length * 55 + 620);
      // пропуск: клік / дотик / клавіша
      intro.addEventListener('pointerdown', out, { once: true });
      addEventListener('keydown', out, { once: true });
      setTimeout(() => { if (!outStarted) finish(); }, 9000); // страховка (від старту: у фоновій вкладці чекаємо, поки її відкриють)
    }

    function out() {
      if (outStarted || !letters.length) return;
      outStarted = true; clearTimeout(outTimer);
      anims.forEach(a => { try { a.finish(); } catch (e) {} });
      root.classList.add('intro-out');
      const { tf, b, CX, CY, ox, oy, R, vw, vh, S } = geo;
      const dur = 1000;
      last.classList.add('is-bare'); // тонка рамка зникає
      if (toHero) {
        // арка лягає рівно на арку-фото першого екрана
        A(last, [{ transform: tf(0) }, { transform: 'translate(0px,0px) scale(1)' }], { duration: 1050, easing: EIO, fill: 'forwards' });
        A(dim, [{ opacity: 1 }, { opacity: 0 }], { duration: 800, delay: 150, easing: 'ease', fill: 'forwards' });
      } else {
        // арка розкривається на весь екран і розчиняється
        const big = Math.max(vw / R.w, vh / R.h) * 1.5;
        A(last, [
          { transform: tf(0), opacity: 1 },
          { transform: `translate(${(CX - ox).toFixed(2)}px,${(CY - oy).toFixed(2)}px) scale(${big.toFixed(3)})`, opacity: 0 }
        ], { duration: 1000, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
      }
      A(bg, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 300, easing: 'ease', fill: 'forwards' });
      letters.forEach((l, k) => A(l.el, [
        { transform: `translate(${l.dx}px,${l.dy}px)`, opacity: 1, color: '#F6F1EA' },
        { offset: .32, color: '#2A1E17' }, // темніють рано: літери швидко виходять за межі арки на світлий фон
        { transform: `translate(0px,0px) scale(${1 / S})`, opacity: 1, color: '#2A1E17' }
      ], { duration: dur, delay: 120 + k * 22, easing: EIO, fill: 'forwards' }));
      setTimeout(done, 650); // перший екран з'являється, поки літери летять
      setTimeout(finish, Math.max(1050, dur + 120 + letters.length * 22) + 40);
    }

    function finish() {
      if (finished) return; finished = true;
      if (toHero) {
        // справжня арка вже у фінальному стані — без власної анімації появи
        heroPic.classList.add('pic--now', 'in');
        heroPic.style.visibility = '';
        setTimeout(() => heroPic.classList.remove('pic--now'), 100);
      }
      root.classList.remove('is-intro', 'intro-ready', 'intro-out');
      seen(); intro.remove(); done();
    }
  }

  /* ---------- текст по словах ---------- */
  function split(el) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.append(s); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el); el.classList.add('split');
  }
  window.ORV.split = split;
  $$('[data-split]').forEach(split);

  /* ---------- поява при прокрутці; фото — лише після завантаження ---------- */
  const ready = el => {
    const imgs = $$('img', el).concat(el.tagName === 'IMG' ? [el] : []);
    const waits = imgs.map(img => {
      img.loading = 'eager';
      if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      return new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
    });
    return Promise.race([Promise.all(waits), new Promise(r => setTimeout(r, 2500))]);
  };
  // підвантажуємо фото заздалегідь (за ~1400px до екрану)
  const pre = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { $$('img[loading="lazy"]', e.target).forEach(i => { i.loading = 'eager'; }); pre.unobserve(e.target); }
  }), { rootMargin: '1400px 0px' });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    ready(e.target).then(() => e.target.classList.add('in'));
  }), { rootMargin: '0px 0px -8% 0px' });
  window.ORV.observe = el => { pre.observe(el); introDone.then(() => io.observe(el)); };
  $$('[data-reveal], .split, .pic').forEach(window.ORV.observe);

  /* ---------- лічильники ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    const t0 = performance.now(), dur = 1800;
    const fmt = v => dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('uk-UA');
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - k, 4));
      el.textContent = fmt(v);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- чи відчинено зараз (реальний час Києва) ---------- */
  window.ORV.openState = () => {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' }));
    const h = now.getHours() + now.getMinutes() / 60;
    const { open, close } = D.hours;
    if (h >= open && h < close) return { open: true, title: 'Зараз відчинено', sub: `Працюємо до ${close}:00` };
    return { open: false, title: 'Зараз зачинено', sub: `Відкриємось ${h < open ? 'сьогодні' : 'завтра'} о ${open}:00` };
  };
})();
