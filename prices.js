/* ============================================================================
 * أسعار الحاسبة — الملف الوحيد اللي محتاج تعدّله لما الأسعار تتغير
 * CALCULATOR PRICES — the only file to edit when prices change.
 *
 * All numbers are Egyptian pounds per square metre (جنيه للمتر).
 * To edit on GitHub: open prices.js → pencil icon → change numbers → Commit changes.
 * ========================================================================== */

/** Shown on the page under the result. Update it whenever you change the numbers. */
export const PRICES_DATE = 'ديسمبر 2026';

/** true  = these are MACAN's own prices.
 *  false = market averages; the page then says so to the client. */
export const PRICES_ARE_OURS = false;

/** Finishing levels. low/high = price range per m² for a half-finished (plastered) flat. */
export const LEVELS = [
  { id: 'economy', name: 'اقتصادي', low: 3500, high: 4500,
    includes: ['سيراميك محلي للأرضيات والحمامات', 'دهان بلاستيك سادة', 'أبواب MDF', 'كهربا وسباكة بخامات أساسية معروفة'] },
  { id: 'lux', name: 'لوكس', low: 5000, high: 6500,
    includes: ['سيراميك وبورسلين فرز أول', 'دهانات ألوان مع معجون كامل', 'جبس بورد بسيط وإضاءة سبوت', 'أبواب HDF وأدوات صحية كويسة'] },
  { id: 'super', name: 'سوبر لوكس', low: 7000, high: 8500,
    includes: ['بورسلين مقاسات كبيرة', 'أسقف جبس بورد بإضاءة مخفية', 'أبواب خشب طبيعي', 'أدوات صحية وخلاطات درجة أولى'] },
  { id: 'ultra', name: 'ألترا سوبر لوكس', low: 9500, high: 12750,
    includes: ['رخام أو بورسلين مستورد', 'ديكورات حوائط وأسقف بتصميم خاص', 'أدوات صحية مستوردة', 'نظام إضاءة متكامل'] },
];

/** Starting state of the flat. extra = added per m² on top of the level's price. */
export const STATES = [
  { id: 'half', name: 'نص تشطيب', hint: 'محارة وحلوق وتأسيس مبدئي', extra: 0 },
  { id: 'brick', name: 'طوب أحمر', hint: 'لسه من غير محارة ولا تأسيس', extra: 500, extraLabel: 'محارة وتأسيس من الصفر' },
  { id: 'old', name: 'شقة قديمة', hint: 'متشطبة قبل كده وهتتجدد', extra: 300, extraLabel: 'تكسير وإزالة وتجهيز' },
];

/** How the cost usually splits. Percentages must add up to 100. */
export const SPLIT = [
  { name: 'حمامات ومطبخ', pct: 23 },
  { name: 'أرضيات وحوائط', pct: 22 },
  { name: 'تأسيس كهربا وسباكة', pct: 18 },
  { name: 'دهانات وجبس وإضاءة', pct: 13 },
  { name: 'محارة وعزل', pct: 12 },
  { name: 'أبواب وشبابيك', pct: 12 },
];

/** Not part of the estimate — listed for the client so there are no surprises. */
export const NOT_INCLUDED = ['الفرش والستاير', 'الأجهزة الكهربائية', 'وحدات المطبخ', 'التكييف'];

/** Accepted flat size (m²). */
export const AREA = { min: 40, max: 600, start: 120 };
