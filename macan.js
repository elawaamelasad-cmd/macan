/* MACAN — page behaviour shared by every page. Each part runs only if its markup is on the page. */
import { LEVELS, PRICES_ARE_OURS, PRICES_DATE } from './prices.js';
import { PROJECTS } from './projects.js';
import { contactMessage, whatsappUrl } from './calc.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

/* phone menu closes after choosing a link or tapping outside */
const menu = $('.menu');
if (menu) document.addEventListener('click', (e) => { if (menu.open && (e.target.closest('.menu a') || !menu.contains(e.target))) menu.open = false; });

/* price per metre list */
const rates = $('[data-rates]');
if (rates) {
  rates.replaceChildren(...LEVELS.map((l) => el('li', {}, el('b', { textContent: l.name }), el('p', { textContent: l.includes.join('، ') }),
    el('span', { className: 'price' }, 'من ', el('span', { className: 'num', textContent: l.low.toLocaleString('en-US') }), ' لـ ', el('span', { className: 'num', textContent: l.high.toLocaleString('en-US') }), ' جنيه'))));
}
$$('[data-price-note]').forEach((n) => {
  n.textContent = PRICES_ARE_OURS ? `أسعار استرشادية لـ ${PRICES_DATE}. السعر النهائي بيتحدد بعد المعاينة.`
    : `متوسط أسعار السوق في ${PRICES_DATE}، للاسترشاد. السعر النهائي بيتحدد بعد المعاينة.`;
});

/* projects gallery: hidden until projects.js has entries */
const gallery = $('[data-projects]');
if (gallery && PROJECTS.length) {
  gallery.append(...PROJECTS.map((p) => el('article', {},
    el('div', { className: 'project-info' }, el('h3', { textContent: p.name }), el('p', { className: 'small', textContent: p.info })),
    el('ul', { className: 'shots' }, ...p.photos.map((src, i) => el('li', {}, el('img', { src, alt: `${p.name}، صورة ${i + 1}`, loading: 'lazy' })))))));
  gallery.closest('section').hidden = false;
}

/* before / after */
const ba = $('.ba');
if (ba) {
  const range = $('input', ba);
  const set = (v) => { v = Math.min(100, Math.max(0, v)); ba.style.setProperty('--pos', `${v}%`); range.value = v; };
  const at = (x) => { const r = ba.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
  let drag = false, start = null;
  ba.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') { start = e; return; } // wait: could be a page scroll
    drag = true; ba.setPointerCapture(e.pointerId); at(e.clientX);
  });
  ba.addEventListener('pointermove', (e) => {
    if (start) {
      const dx = Math.abs(e.clientX - start.clientX), dy = Math.abs(e.clientY - start.clientY);
      if (Math.max(dx, dy) < 6) return;
      if (dx > dy) { drag = true; ba.setPointerCapture(e.pointerId); }
      start = null;
    }
    if (drag) at(e.clientX);
  });
  const end = () => { drag = false; start = null; };
  ba.addEventListener('pointerup', end); ba.addEventListener('pointercancel', end);
  range.addEventListener('input', () => set(+range.value));

  const pairs = { wood: ['roof-before', 'roof-wood', 'السطح بعد البرجولة الخشب'], shade: ['roof-before-orig', 'roof-shade', 'السطح بعد مظلة القماش'] };
  const swap = (pic, base) => {
    const list = (ext) => [480, 640, 820, 933].map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
    $('source', pic).srcset = list('avif'); $('img', pic).srcset = list('webp'); $('img', pic).src = `${base}-820.webp`;
  };
  $$('[data-roof]').forEach((b) => b.addEventListener('click', () => {
    const [before, after, alt] = pairs[b.dataset.roof];
    swap($('.before picture', ba), before); swap($('.after', ba), after); $('.after img', ba).alt = alt;
    $$('[data-roof]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
}

/* videos load only when someone presses play */
const clips = $$('.clip');
clips.forEach((clip) => {
  const video = $('video', clip), btn = $('button', clip);
  btn.addEventListener('click', () => { video.controls = true; video.play().catch(() => {}); video.focus(); });
  video.addEventListener('play', () => { btn.hidden = true; clips.forEach((c) => { if (c !== clip) $('video', c).pause(); }); });
  video.addEventListener('ended', () => { btn.hidden = false; video.controls = false; });
});

/* contact form → WhatsApp */
const form = $('[data-contact]');
if (form) {
  const wanted = new URLSearchParams(location.search).get('service');
  const option = $$('option', form.elements.service).find((o) => o.dataset.id === wanted);
  if (option) option.selected = true;
  $$('[data-service]').forEach((a) => a.addEventListener('click', () => { $$('option', form.elements.service).find((o) => o.dataset.id === a.dataset.service).selected = true; }));
  form.addEventListener('submit', (e) => { e.preventDefault(); window.open(whatsappUrl(contactMessage(Object.fromEntries(new FormData(form)))), '_blank', 'noopener'); });
}
