/* ORVENA — сторінка «Контакти»: контакти, «зараз відчинено», карта Leaflet. Малює ДО core.js */
(function () {
  const D = window.ORV;
  const $ = (s, r = document) => r.querySelector(s);
  const [lat, lng] = D.coords;
  const TG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 4.3 18.3 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.5 13 2 11.6c-1-.3-1-1 .2-1.5L20.1 3.2c.8-.3 1.6.2 1.3 1.1Z"/></svg>';
  const VB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3c5 0 8 2.6 8 7.4 0 4.6-3 7-8 7-.8 0-1.6 0-2.4-.2L6 20v-3.7C4.6 15 4 13 4 10.4 4 5.6 7 3 12 3Z"/><path d="M9.5 8.2c.3 2.6 2.3 4.6 4.8 5l.9-.9 1.5.8"/></svg>';
  const route = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  $('#kontInfo').innerHTML = `
    <div class="krow" data-reveal>
      <small>Телефон</small>
      <a class="krow__big" href="${D.phoneHref}">${D.phone}</a>
      <span>Адміністратор відповідає щодня з 8:00 до 21:00</span>
    </div>
    <div class="krow" data-reveal style="--d:.06s">
      <small>Адреса</small>
      <b class="krow__mid">${D.address}</b>
      <span>${D.district}</span>
    </div>
    <div class="krow" data-reveal style="--d:.12s">
      <small>Графік</small>
      <b class="krow__mid">${D.hours.text}</b>
      <span class="kopen" id="kOpen"><i></i><span></span></span>
    </div>
    <div class="krow" data-reveal style="--d:.18s">
      <small>Месенджери</small>
      <div class="kmsg">
        <a href="${D.telegram}" target="_blank" rel="noopener">${TG}<span>Telegram</span></a>
        <a href="${D.viber}">${VB}<span>Viber</span></a>
      </div>
    </div>`;

  /* «зараз відчинено» — та сама логіка, що на головній (core.js), оновлюємо щохвилини */
  const openNow = () => {
    const h = +new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv', hour: 'numeric', hour12: false }) % 24;
    const m = +new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv', minute: 'numeric' });
    const t = h + m / 60, { open, close } = D.hours;
    const on = t >= open && t < close;
    const el = $('#kOpen');
    el.classList.toggle('is-closed', !on);
    $('span', el).textContent = on ? `Зараз відчинено · до ${close}:00` : `Зараз зачинено · відкриємось ${t < open ? 'сьогодні' : 'завтра'} о ${open}:00`;
  };
  openNow(); setInterval(openNow, 60000);

  $('#mapRoute').href = route;
  $('#mapAddr').textContent = D.address;

  /* карта: Leaflet підвантажуємо, лише коли блок наближається до екрана */
  const box = $('#map');
  const fail = () => { box.hidden = true; $('#mapFallback').hidden = false; };
  const load = () => new Promise((ok, no) => {
    if (window.L) return ok();
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.append(css);
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    s.onload = ok; s.onerror = no;
    document.head.append(s);
  });
  const init = () => {
    const touch = matchMedia('(hover: none)').matches;
    const map = L.map(box, {
      center: [lat + .0012, lng], zoom: 16, scrollWheelZoom: false, zoomControl: false,
      dragging: !touch, tap: false, attributionControl: true
    });
    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Наблизити', zoomOutTitle: 'Віддалити' }).addTo(map);
    // плитки OpenStreetMap (без ключа; CARTO тепер вимагає API-ключ і малює «API KEY REQUIRED»)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).on('tileerror', () => { if (!box.querySelector('.leaflet-tile-loaded')) fail(); }).addTo(map);
    const icon = L.divIcon({
      className: 'kpin', iconSize: [58, 70], iconAnchor: [29, 68],
      html: '<span class="kpin__in"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26Z"/><path d="M16 9v14M9 16h14" stroke="#E9A98C" stroke-width="2.2"/></svg></span><b>ORVENA</b>'
    });
    L.marker([lat, lng], { icon, keyboard: false, title: 'ORVENA' }).addTo(map);
    // на телефоні карту двома пальцями; підказка, щоб прокрутка сторінки не «застрягала» в карті
    if (touch) {
      box.insertAdjacentHTML('beforeend', '<span class="kont__hint">Двома пальцями — рухати карту</span>');
      map.on('touchstart', e => { if (e.originalEvent && e.originalEvent.touches.length > 1) map.dragging.enable(); });
      box.addEventListener('touchstart', e => { if (e.touches.length > 1) map.dragging.enable(); else map.dragging.disable(); }, { passive: true });
    }
    new ResizeObserver(() => map.invalidateSize()).observe(box);
  };
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    load().then(init).catch(fail);
  }, { rootMargin: '600px 0px' }).observe(box);
})();
