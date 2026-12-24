/* MACAN — calculator maths and WhatsApp texts. Pure functions, no page access. Rates live in prices.js. */
import { LEVELS, STATES, SPLIT, AREA } from './prices.js';

export const PHONE = '201120010487';
const RATES = { levels: LEVELS, states: STATES, split: SPLIT, area: AREA };
const byId = (list, id) => list.find((x) => x.id === id) || null;

/** "١٢٠ م²" → 120. Accepts Arabic and Persian digits; NaN when there is no number. */
export function parseArea(text) {
  const latin = String(text ?? '')
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6F0)
    .replace(/٫/g, '.');
  const m = latin.match(/\d+(\.\d+)?/);
  return m ? Math.round(+m[0]) : NaN;
}

/** Rounded to the nearest thousand, because an estimate should not look exact. */
export const money = (n) => (Math.round(n / 1000) * 1000).toLocaleString('en-US');

export function estimate({ area, level, state }, r = RATES) {
  const l = byId(r.levels, level), s = byId(r.states, state);
  if (!l || !s || !(area >= r.area.min && area <= r.area.max)) return null;
  const mid = (area * (l.low + l.high)) / 2;
  const rows = r.split.map(({ name, pct }) => ({ name, amount: Math.round((mid * pct) / 100) }));
  rows[rows.length - 1].amount += mid - rows.reduce((sum, x) => sum + x.amount, 0); // absorb rounding
  if (s.extra) rows.push({ name: s.extraLabel, amount: area * s.extra });
  return {
    area, level: l, state: s, rows,
    perLow: l.low + s.extra, perHigh: l.high + s.extra,
    low: area * (l.low + s.extra), high: area * (l.high + s.extra),
  };
}

/** Reads ?area=120&level=lux&state=half; anything unusable falls back to a sensible default. */
export function readParams(search, r = RATES) {
  const q = new URLSearchParams(search);
  const a = parseArea(q.get('area'));
  return {
    area: Number.isNaN(a) ? r.area.start : Math.min(r.area.max, Math.max(r.area.min, a)),
    level: (byId(r.levels, q.get('level')) || r.levels[Math.min(1, r.levels.length - 1)]).id,
    state: (byId(r.states, q.get('state')) || r.states[0]).id,
  };
}

export function estimateMessage(choice, r = RATES) {
  const e = estimate(choice, r);
  if (!e) return 'أهلاً MACAN، عايز أعرف تكلفة تشطيب شقتي';
  return ['أهلاً MACAN', 'حسبت تكلفة تشطيب شقتي من الموقع:', `• المساحة: ${e.area} م²`, `• المستوى: ${e.level.name}`,
    `• الحالة: ${e.state.name}`, `• التقدير المبدئي: من ${money(e.low)} لـ ${money(e.high)} جنيه`, 'عايز معاينة وعرض سعر بالبند.'].join('\n');
}

const oneLine = (v, max) => Array.from(String(v ?? '').replace(/\s+/g, ' ').trim()).slice(0, max).join('');

export function contactMessage({ service, place, name, note }) {
  const row = (label, v, max) => { const t = oneLine(v, max); return t && `• ${label}: ${t}`; };
  return ['أهلاً MACAN', row('محتاج', service, 60), row('المنطقة', place, 60), row('ملاحظات', note, 300), row('الاسم', name, 40)]
    .filter(Boolean).join('\n');
}

/** encodeURIComponent keeps spaces as %20; some WhatsApp clients print a literal "+". */
export const whatsappUrl = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
