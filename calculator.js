/* MACAN — calculator page. Maths is in calc.js, rates are in prices.js. */
import { LEVELS, STATES, NOT_INCLUDED, AREA } from './prices.js';
import { estimate, estimateMessage, money, parseArea, readParams, whatsappUrl } from './calc.js';

const $ = (s) => document.querySelector(s);
const form = $('[data-calc]'), areaBox = form.elements.area, slider = form.elements.slider;
const choice = readParams(location.search);

const pick = (group, x, on, body) => `<label class="pick"><input type="radio" name="${group}" value="${x.id}"${on ? ' checked' : ''}><span class="box">${body}</span></label>`;
$('[data-levels]').innerHTML = LEVELS.map((l) => pick('level', l, l.id === choice.level,
  `<b>${l.name}</b><span class="price" data-total="${l.id}"></span><p>${l.includes.join('، ')}</p>`)).join('');
$('[data-states]').innerHTML = STATES.map((s) => pick('state', s, s.id === choice.state, `<b>${s.name}</b><p>${s.hint}</p>`)).join('');
$('[data-out]').textContent = `مش شامل: ${NOT_INCLUDED.join('، ')}.`;
$('[data-min]').textContent = `${AREA.min} م²`; $('[data-max]').textContent = `${AREA.max} م²`;
Object.assign(slider, { min: AREA.min, max: AREA.max });
slider.value = choice.area; areaBox.value = choice.area;

const span = (a, b) => `من <span class="num">${a}</span> لـ <span class="num">${b}</span>`;
let speak;
function render() {
  const e = estimate(choice);
  $('[data-err]').hidden = Boolean(e);
  areaBox.setAttribute('aria-invalid', String(!e));
  $('[data-result]').inert = !e; $('.dock').inert = !e; // never leave a stale number usable
  if (!e) return;
  $('[data-sum]').innerHTML = `<span><small>من</small><span class="num">${money(e.low)}</span></span><span><small>إلى</small><span class="num">${money(e.high)}</span></span>`;
  slider.style.setProperty('--p', `${((e.area - AREA.min) / (AREA.max - AREA.min)) * 100}%`);
  $('[data-dock-sum]').innerHTML = `${span(money(e.low), money(e.high))} جنيه`;
  $('[data-rate]').innerHTML = `شقة ${e.area} م²، ${e.level.name}، بسعر ${span(e.perLow.toLocaleString('en-US'), e.perHigh.toLocaleString('en-US'))} للمتر`;
  const top = Math.max(...e.rows.map((r) => r.amount));
  $('[data-rows]').innerHTML = e.rows.map((r) => `<li><div><span>${r.name}</span><span class="num">${money(r.amount)}</span></div><i style="--w:${Math.round((r.amount / top) * 100)}%"></i></li>`).join('');
  LEVELS.forEach((l) => { const x = estimate({ ...choice, level: l.id }); $(`[data-total="${l.id}"]`).innerHTML = `${span(money(x.low), money(x.high))} جنيه`; });
  $('[data-send]').href = whatsappUrl(estimateMessage(choice));
  history.replaceState(null, '', `?area=${choice.area}&level=${choice.level}&state=${choice.state}`);
  clearTimeout(speak);
  speak = setTimeout(() => { $('[data-live]').textContent = `التقدير من ${money(e.low)} لـ ${money(e.high)} جنيه`; }, 700);
}
areaBox.addEventListener('input', () => { choice.area = parseArea(areaBox.value); if (choice.area >= AREA.min && choice.area <= AREA.max) slider.value = choice.area; render(); });
slider.addEventListener('input', () => { choice.area = +slider.value; areaBox.value = slider.value; render(); });
form.addEventListener('change', (e) => { if (e.target.type === 'radio') { choice[e.target.name] = e.target.value; render(); } });
form.addEventListener('submit', (e) => { e.preventDefault(); $('[data-result]').scrollIntoView({ block: 'start' }); });
$('[data-copy]').addEventListener('click', async (e) => {
  try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'اللينك اتنسخ'; } catch { prompt('انسخ اللينك:', location.href); }
});
render();
/* the phone bar repeats the total only while the full result is off screen */
new IntersectionObserver(([x]) => { $('.dock').hidden = x.isIntersecting; }, { rootMargin: '0px 0px -120px' }).observe($('[data-result]'));
