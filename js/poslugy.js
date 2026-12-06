/* ORVENA — сторінка «Послуги»: картки відділень + пошук за симптомами. Малює ДО core.js */
(function () {
  const D = window.ORV;
  const pad = n => String(n).padStart(2, '0');
  const uah = n => n.toLocaleString('uk-UA');
  const ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const all = D.depts.map(d => ({ d, i: D.info[d.slug], min: Math.min(...D.info[d.slug].prices.map(p => p[2])) }));
  const total = all.reduce((s, x) => s + x.i.prices.length, 0);
  const cheapest = Math.min(...all.map(x => x.min));
  document.getElementById('svcCount').textContent = total;
  document.getElementById('svcMin').textContent = uah(cheapest) + ' грн';

  const grid = document.getElementById('svc');
  grid.innerHTML = all.map(({ d, i, min }, k) => `
    <a class="scard" href="${d.slug}.html" data-slug="${d.slug}">
      <div class="pic" style="--d:${(k % 3) * .08}s"><img src="${d.img}" alt="${d.name}" loading="lazy" decoding="async"><span class="dcard__num">${pad(k + 1)}</span></div>
      <h3 data-reveal>${d.name}${ARR}</h3>
      <p data-reveal>${d.short}</p>
      <div class="scard__meta" data-reveal><b>від ${uah(min)} грн</b><span>${i.prices.length} послуг</span></div>
    </a>`).join('');

  /* пошук: шукаємо за основою слова (без 1–2 останніх літер), щоб «коліно», «коліна», «колінах» збігалися */
  const STOP = new Set(['болить', 'біль', 'болі', 'болять', 'мене', 'мені', 'турбує', 'дуже', 'після', 'часто', 'постійно', 'як', 'що', 'та', 'або', 'при', 'для']);
  const hay = all.map(({ d, i }) => ({ slug: d.slug, text: [d.name, d.short, i.lead, i.keys, ...i.when.map(w => w[0])].join(' ').toLowerCase().replace(/[’']/g, '') }));
  const input = document.getElementById('svcQ'), empty = document.getElementById('svcEmpty'), clear = document.getElementById('svcClear');
  const cards = [...grid.children];
  function filter() {
    const words = input.value.toLowerCase().replace(/[’']/g, '').split(/[^a-zа-яіїєґ0-9]+/i).filter(w => w.length > 2 && !STOP.has(w));
    const stems = words.map(w => w.length > 6 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w);
    let shown = 0;
    cards.forEach(c => {
      const h = hay.find(x => x.slug === c.dataset.slug).text;
      const ok = !stems.length || stems.some(s => h.includes(s));
      c.hidden = !ok; if (ok) shown++;
    });
    empty.hidden = shown > 0;
    clear.hidden = !input.value;
    document.getElementById('svcFound').textContent = stems.length ? `Знайдено: ${shown}` : '';
  }
  input.addEventListener('input', filter);
  clear.addEventListener('click', () => { input.value = ''; filter(); input.focus(); });
  document.querySelectorAll('.chips button').forEach(b => b.addEventListener('click', () => {
    input.value = b.textContent; filter();
  }));
  filter();
})();
