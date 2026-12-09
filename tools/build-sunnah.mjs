/* بناء بيانات السنة النبوية: تنزيل النصوص من hadith-api (مستندة إلى sunnah.com)
   وتوليد ملفات JSON مضغوطة + فهرس موضوعي.
   التشغيل: node tools/build-sunnah.mjs */
import fs from 'node:fs';
import path from 'node:path';

const API = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
const OUT_DIR = path.resolve('js/data/sunnah');
const RAW_DIR = path.join(process.env.TEMP || '/tmp', 'sunnah-raw');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RAW_DIR, { recursive: true });

const BOOKS = [
  { key: 'bukhari', name: 'صحيح البخاري', short: 'البخاري', slug: 'bukhari' },
  { key: 'muslim', name: 'صحيح مسلم', short: 'مسلم', slug: 'muslim' },
  { key: 'abudawud', name: 'سنن أبي داود', short: 'أبو داود', slug: 'abudawud' },
  { key: 'tirmidhi', name: 'جامع الترمذي', short: 'الترمذي', slug: 'tirmidhi' },
  { key: 'nasai', name: 'سنن النسائي', short: 'النسائي', slug: 'nasai' },
  { key: 'ibnmajah', name: 'سنن ابن ماجه', short: 'ابن ماجه', slug: 'ibnmajah' },
  { key: 'malik', name: 'موطأ الإمام مالك', short: 'الموطأ', slug: 'malik' },
  { key: 'nawawi', name: 'الأربعون النووية', short: 'النووية', slug: 'nawawi40' },
  { key: 'qudsi', name: 'الأحاديث القدسية الأربعون', short: 'القدسية', slug: 'qudsi40' },
  { key: 'dehlawi', name: 'أربعون حديثًا للشاه ولي الله الدهلوي', short: 'الدهلوي', slug: 'shahwaliullah40' }
];

const SCHOLARS = {
  'Al-Albani': 'الألباني',
  'Muhammad Muhyi Al-Din Abdul Hamid': 'محمد محيي الدين عبد الحميد',
  'Shuaib Al Arnaut': 'شعيب الأرنؤوط',
  'Zubair Ali Zai': 'زبير علي زئي',
  'Darussalam': 'دار السلام'
};
const GRADES = {
  'sahih': 'صحيح', 'hasan sahih': 'حسن صحيح', 'hasan': 'حسن',
  'sahih lighairihi': 'صحيح لغيره', 'hasan lighairihi': 'حسن لغيره',
  "da'if": 'ضعيف', 'daif': 'ضعيف', "da'if jiddan": 'ضعيف جدًا',
  'mawdu': 'موضوع', 'munkar': 'منكر', 'shadh': 'شاذ', 'maqbul': 'مقبول',
  'isnaad hasan': 'إسناده حسن', 'isnaad sahih': 'إسناده صحيح',
  'hasan gharib': 'حسن غريب', 'gharib': 'غريب', 'la asla lahu': 'لا أصل له'
};

export function normAr(s) {
  return String(s || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PREFIXES = ['وال', 'فال', 'بال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل'];
export function prefixVariants(word) {
  const out = new Set([word]);
  let changed = true, pass = 0;
  while (changed && pass++ < 3) {
    changed = false;
    for (const w of [...out]) {
      for (const p of PREFIXES) {
        if (w.length > p.length + 1 && w.startsWith(p)) {
          const v = w.slice(p.length);
          if (!out.has(v)) { out.add(v); changed = true; }
        }
      }
    }
  }
  return out;
}
export function kwVariants(kw) {
  const norm = normAr(kw);
  const parts = norm.split(' ');
  if (parts.length === 1) return [...prefixVariants(norm)];
  const rest = parts.slice(1).join(' ');
  return [...prefixVariants(parts[0])].map((v) => v + ' ' + rest);
}

const TOPICS = [
  {
    id: 'prayer', name: 'الصلاة', min: 2,
    intro: 'أحاديث وردت في الصلاة وفضلها ومواقيتها وأحكامها، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الصلاه', 'الصلوات', 'يصلي', 'صلي', 'مصلي', 'ركعه', 'ركوع', 'سجود', 'سجده', 'الاذان', 'الاقامه', 'فجر', 'الظهر', 'العصر', 'المغرب', 'العشاء', 'الوتر', 'الجمعه', 'مسجد', 'المساجد', 'القبله', 'التشهد', 'الامام', 'المؤذن'],
    subs: [
      { id: 'fajr', name: 'صلاة الفجر', kw: ['الفجر', 'صلاه الفجر', 'صلاة الفجر'] },
      { id: 'five', name: 'الصلوات الخمس', kw: ['الصلوات الخمس', 'صلاه الظهر', 'صلاه العصر', 'صلاه المغرب', 'صلاه العشاء', 'خمس صلوات'] },
      { id: 'jumuah', name: 'صلاة الجمعة', kw: ['الجمعه', 'يوم الجمعه', 'خطبه'] },
      { id: 'witr', name: 'صلاة الوتر', kw: ['الوتر', 'يوتر', 'شفع'] },
      { id: 'masjid', name: 'المساجد', kw: ['المسجد', 'المساجد', 'بناء المسجد'] },
      { id: 'adhan', name: 'الأذان والإقامة', kw: ['الاذان', 'الاقامه', 'المؤذن', 'النداء'] }
    ]
  },
  {
    id: 'fasting', name: 'الصيام', min: 1,
    intro: 'أحاديث وردت في الصيام وفضله وأحكامه ورمضان وليلة القدر، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الصيام', 'الصوم', 'صائم', 'صيام', 'رمضان', 'الافطار', 'السحور', 'ليله القدر', 'الاعتكاف', 'الفطر', 'يصوم'],
    subs: [
      { id: 'ramadan', name: 'رمضان', kw: ['رمضان', 'شهر رمضان'] },
      { id: 'qadr', name: 'ليلة القدر', kw: ['ليله القدر', 'القدر'] },
      { id: 'voluntary', name: 'صيام التطوع', kw: ['الاثنين', 'الخميس', 'عرفه', 'عاشوراء', 'ست من شوال', 'تطوع'] },
      { id: 'suhur', name: 'السحور والإفطار', kw: ['السحور', 'الفطور', 'الافطار', 'افطار'] }
    ]
  },
  {
    id: 'zakat', name: 'الزكاة والصدقة', min: 1,
    intro: 'أحاديث وردت في الزكاة والصدقة والإنفاق، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الزكاه', 'الصدقه', 'الصدقات', 'يتصدق', 'تصدق', 'الانفاق', 'ينفق', 'النفقه', 'الفقير', 'المسكين', 'المساكين', 'النصاب', 'زكاه الفطر'],
    subs: [
      { id: 'zakat', name: 'الزكاة', kw: ['الزكاه', 'النصاب', 'زكاه المال', 'زكاه الفطر'] },
      { id: 'sadaqah', name: 'الصدقة', kw: ['الصدقه', 'الصدقات', 'يتصدق', 'تصدق'] },
      { id: 'nafaqah', name: 'النفقة والإنفاق', kw: ['الانفاق', 'ينفق', 'النفقه'] }
    ]
  },
  {
    id: 'hajj', name: 'الحج والعمرة', min: 1,
    intro: 'أحاديث وردت في الحج والعمرة والمناسك، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الحج', 'العمره', 'الكعبه', 'عرفه', 'الطواف', 'الاحرام', 'مزدلفه', 'الميقات', 'يحج'],
    subs: [
      { id: 'hajj', name: 'الحج', kw: ['الحج', 'يحج', 'الحاج'] },
      { id: 'umrah', name: 'العمرة', kw: ['العمره', 'عتمر'] },
      { id: 'arafah', name: 'يوم عرفة', kw: ['عرفه', 'يوم عرفه'] },
      { id: 'tawaf', name: 'الطواف والسعي', kw: ['الطواف', 'السعي', 'يطوف', 'يسعي'] }
    ]
  },
  {
    id: 'purity', name: 'الطهارة والوضوء', min: 1,
    intro: 'أحاديث وردت في الطهارة والوضوء والغسل والتيمم، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الوضوء', 'يتوضا', 'توضا', 'الطهاره', 'الغسل', 'يغتسل', 'الجنب', 'التيمم', 'النجاسه', 'الاستنجاء', 'الحدث'],
    subs: [
      { id: 'wudu', name: 'الوضوء', kw: ['الوضوء', 'يتوضا', 'توضا', 'المضمضه', 'الاستنشاق'] },
      { id: 'ghusl', name: 'الغسل', kw: ['الغسل', 'يغتسل', 'الجنب', 'الجنابه'] },
      { id: 'tayammum', name: 'التيمم', kw: ['التيمم', 'يتيمم'] }
    ]
  },
  {
    id: 'dhikr', name: 'الأذكار والدعاء', min: 1,
    intro: 'أحاديث وردت في ذكر الله والدعاء والاستغفار، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الذكر', 'الاذكار', 'التسبيح', 'يسبح', 'التهليل', 'التكبير', 'الدعاء', 'يدعو', 'الاستعاذه', 'يستغفر'],
    subs: [
      { id: 'dhikr', name: 'فضل الذكر', kw: ['الذكر', 'الاذكار', 'يذكر', 'التسبيح', 'التهليل', 'التكبير'] },
      { id: 'dua', name: 'الدعاء', kw: ['الدعاء', 'يدعو', 'دعا', 'دعوه'] },
      { id: 'istighfar', name: 'الاستغفار', kw: ['الاستغفار', 'يستغفر', 'استغفر'] }
    ]
  },
  {
    id: 'ethics', name: 'الأخلاق والآداب', min: 1,
    intro: 'أحاديث وردت في مكارم الأخلاق والآداب، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الاخلاق', 'حسن الخلق', 'الصدق', 'يصدق', 'الكذب', 'يكذب', 'الامانه', 'الغيبه', 'النميمه', 'الرحمه', 'الحياء', 'الكرم', 'البخل', 'الغضب', 'الاحسان', 'العدل', 'الظلم', 'الجار', 'الضيف', 'البشاشه'],
    subs: [
      { id: 'character', name: 'حسن الخلق', kw: ['حسن الخلق', 'الاخلاق', 'الخلق', 'مكارم الاخلاق'] },
      { id: 'truth', name: 'الصدق', kw: ['الصدق', 'يصدق', 'الصادق'] },
      { id: 'trust', name: 'الأمانة', kw: ['الامانه', 'الامانات', 'يؤدي الامانه'] },
      { id: 'mercy', name: 'الرحمة', kw: ['الرحمه', 'يرحم', 'الراحمون'] },
      { id: 'manners', name: 'آداب الطعام والشراب', kw: ['الطعام', 'الشراب', 'يأكل', 'يشرب', 'اليمين', 'الشمال'] }
    ]
  },
  {
    id: 'parents', name: 'بر الوالدين', min: 1,
    intro: 'أحاديث وردت في بر الوالدين وصلة الرحم، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الوالدين', 'والدي', 'والديه', 'الوالده', 'الوالد', 'بر الوالدين', 'عقوق', 'صله الرحم', 'الارحام', 'القرابه'],
    subs: [
      { id: 'parents', name: 'بر الوالدين', kw: ['الوالدين', 'والدي', 'والديه', 'الوالده', 'الوالد', 'بر الوالدين', 'عقوق'] },
      { id: 'kinship', name: 'صلة الرحم', kw: ['صله الرحم', 'الارحام', 'القرابه', 'يصل رحمه'] }
    ]
  },
  {
    id: 'transactions', name: 'المعاملات', min: 1,
    intro: 'أحاديث وردت في البيع والشراء والربا والدين والمعاملات المالية، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['البيع', 'يبيع', 'الشراء', 'يشتري', 'الربا', 'القرض', 'الرهن', 'الاجاره', 'الشفعه', 'الغش', 'الرشوه', 'الكيل', 'التجاره'],
    subs: [
      { id: 'sale', name: 'البيع والشراء', kw: ['البيع', 'يبيع', 'الشراء', 'يشتري', 'التجاره'] },
      { id: 'riba', name: 'الربا', kw: ['الربا', 'الربوي'] },
      { id: 'debt', name: 'الدين والقرض', kw: ['القرض', 'الدين', 'الرهن', 'المداين'] }
    ]
  },
  {
    id: 'marriage', name: 'الزواج والأسرة', min: 1,
    intro: 'أحاديث وردت في الزواج والأسرة والنكاح والطلاق، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الزواج', 'النكاح', 'تزوج', 'يتزوج', 'الزوج', 'الزوجه', 'المهر', 'الطلاق', 'العده', 'الرضاع', 'الاولاد', 'الولد', 'الاسره', 'النسب'],
    subs: [
      { id: 'marriage', name: 'الزواج', kw: ['الزواج', 'النكاح', 'تزوج', 'يتزوج', 'المهر'] },
      { id: 'divorce', name: 'الطلاق', kw: ['الطلاق', 'الطلاقه', 'الخلع'] },
      { id: 'family', name: 'حقوق الأهل', kw: ['الاهل', 'الاولاد', 'الولد', 'الزوجه', 'النفقه'] }
    ]
  },
  {
    id: 'jannah', name: 'الجنة والنار', min: 1,
    intro: 'أحاديث وردت في الجنة والنار والبعث والحساب، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['الجنه', 'جنات', 'النار', 'جهنم', 'العذاب', 'الثواب', 'القيامه', 'البعث', 'الصراط', 'الحوض', 'الشفاعه'],
    subs: [
      { id: 'paradise', name: 'صفة الجنة', kw: ['الجنه', 'جنات', 'الحوض', 'الشفاعه'] },
      { id: 'hell', name: 'صفة النار', kw: ['النار', 'جهنم', 'العذاب'] },
      { id: 'resurrection', name: 'البعث والحساب', kw: ['القيامه', 'البعث', 'الحساب', 'الصراط', 'الميزان'] }
    ]
  },
  {
    id: 'tawbah', name: 'التوبة والاستغفار', min: 1,
    intro: 'أحاديث وردت في التوبة والاستغفار ومغفرة الذنوب، من كتب السنة المعتمدة، مع نص الحديث ورقمه وتخريجه.',
    kw: ['التوبه', 'يتوب', 'تاب', 'تائب', 'الاستغفار', 'يستغفر', 'استغفر', 'الذنب', 'الذنوب', 'الخطيئه', 'العفو', 'المغفره', 'يغفر', 'غفران'],
    subs: [
      { id: 'tawbah', name: 'التوبة', kw: ['التوبه', 'يتوب', 'تاب', 'تائب'] },
      { id: 'istighfar', name: 'الاستغفار', kw: ['الاستغفار', 'يستغفر', 'استغفر'] }
    ]
  }
];

const COMPANIONS = [
  { name: 'أبو هريرة', alias: ['أبو هريرة', 'ابو هريره', 'أبي هريرة'] },
  { name: 'عائشة رضي الله عنها', alias: ['عائشة', 'عايشه'] },
  { name: 'عبد الله بن عمر', alias: ['عبد الله بن عمر', 'ابن عمر'] },
  { name: 'عبد الله بن عباس', alias: ['عبد الله بن عباس', 'ابن عباس'] },
  { name: 'أنس بن مالك', alias: ['أنس بن مالك'] },
  { name: 'جابر بن عبد الله', alias: ['جابر بن عبد الله'] },
  { name: 'عمر بن الخطاب', alias: ['عمر بن الخطاب'] },
  { name: 'علي بن أبي طالب', alias: ['علي بن أبي طالب'] },
  { name: 'أبو بكر الصديق', alias: ['أبو بكر الصديق', 'أبي بكر'] },
  { name: 'عثمان بن عفان', alias: ['عثمان بن عفان'] },
  { name: 'أبو سعيد الخدري', alias: ['أبو سعيد الخدري'] },
  { name: 'أبو موسى الأشعري', alias: ['أبو موسى الأشعري'] },
  { name: 'أبو ذر الغفاري', alias: ['أبو ذر الغفاري', 'أبي ذر'] },
  { name: 'معاذ بن جبل', alias: ['معاذ بن جبل'] },
  { name: 'حذيفة بن اليمان', alias: ['حذيفة بن اليمان'] },
  { name: 'سلمان الفارسي', alias: ['سلمان الفارسي'] },
  { name: 'زيد بن ثابت', alias: ['زيد بن ثابت'] },
  { name: 'عبد الله بن مسعود', alias: ['عبد الله بن مسعود', 'ابن مسعود'] },
  { name: 'عبد الله بن عمرو', alias: ['عبد الله بن عمرو'] },
  { name: 'أم سلمة', alias: ['أم سلمة'] },
  { name: 'أبو الدرداء', alias: ['أبو الدرداء'] },
  { name: 'البراء بن عازب', alias: ['البراء بن عازب'] },
  { name: 'سعد بن أبي وقاص', alias: ['سعد بن أبي وقاص'] },
  { name: 'بلال بن رباح', alias: ['بلال بن رباح'] }
];

function gradeLabel(en) {
  const k = String(en || '').toLowerCase().trim();
  return GRADES[k] || String(en || '');
}

async function download(key) {
  const file = path.join(RAW_DIR, key + '.json');
  if (fs.existsSync(file) && fs.statSync(file).size > 500) return file;
  const res = await fetch(`${API}/ara-${key}.min.json`);
  if (!res.ok) throw new Error(`download ${key} ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(file, buf);
  return file;
}

const RULES = {
  prayer: (s) => /prayer|prayers|salat|salah|adhaan|adhan|witr|jumu|friday|two eids|qiblah|qibla|masjid|mosque|prostration|tahajjud|istisq|eclipse|night prayer|voluntary prayer|shortening the prayer/i.test(s) && !/funeral|jana/i.test(s),
  fasting: (s) => /fasting|siyam|ramadan|qadr|i'tikaf|itikaf|taraweeh/i.test(s) && !/prayer|praying|taraweeh/i.test(s),
  zakat: (s) => /zakat|zakah|charity|sadaqa/i.test(s),
  hajj: (s) => /hajj|pilgrimage|umrah/i.test(s),
  purity: (s) => /purification|ablution|wudu|bathing|ghusl|menstrua|tayammum|water|istihadah/i.test(s),
  dhikr: (s) => /invocation|supplication|remembrance of allah|dhikr/i.test(s) && !/i'tikaf|itikaf/i.test(s),
  ethics: (s) => /good manners|manners and etiquette|general behavior|good character|righteousness|adab|etiquette|model behavior/i.test(s),
  transactions: (s) => /sales|trade|business|buyu|transaction|hiring|wages|shuf|kafalah|hawala|partnership|mortgag|pawning|loans|agriculture|endowment|wills|inheritance|fara'|gifts|judgement|judgments|rulings|qirad|sharecropping|renting/i.test(s),
  marriage: (s) => /marriage|nikaah|nikah|wedlock|divorce|talaq|suckling|kind treatment of women|supporting the family|li'an|invoking curses/i.test(s),
  jannah: (s) => /paradise|hell|jahannam|day of judgment|resurrection|description of the day of judgement/i.test(s),
  tawbah: null
};

const SUB_RULES = {
  'prayer.fajr': { kw: ['الفجر'] },
  'prayer.five': { kw: ['الظهر', 'العصر', 'المغرب', 'العشاء', 'الصلوات الخمس'] },
  'prayer.jumuah': { sec: /jumu|friday/i },
  'prayer.witr': { sec: /witr/i },
  'prayer.masjid': { sec: /masjid|mosque|qiblah|qibla/i },
  'prayer.adhan': { sec: /adhaan|adhan|call to prayer/i },
  'fasting.ramadan': { sec: /ramadan|fasting|siyam/i },
  'fasting.qadr': { sec: /qadr/i, kw: ['ليله القدر'] },
  'fasting.voluntary': { kw: ['الاثنين', 'الخميس', 'عرفه', 'عاشوراء', 'ست من شوال'] },
  'fasting.suhur': { kw: ['السحور', 'الافطار'] },
  'zakat.zakat': { sec: /zakat|zakah/i },
  'zakat.sadaqah': { sec: /charity|sadaqa/i },
  'zakat.nafaqah': { kw: ['الانفاق', 'ينفق', 'النفقه'] },
  'hajj.hajj': { sec: /hajj|pilgrimage/i },
  'hajj.umrah': { sec: /umrah/i },
  'hajj.arafah': { kw: ['عرفه'] },
  'hajj.tawaf': { kw: ['الطواف', 'السعي'] },
  'purity.wudu': { sec: /ablution|wudu/i },
  'purity.ghusl': { sec: /bathing|ghusl|menstrua|istihadah/i },
  'purity.tayammum': { sec: /tayammum/i },
  'dhikr.dhikr': { sec: /remembrance|invocation/i, kw: ['الذكر', 'التسبيح', 'التهليل', 'التكبير'] },
  'dhikr.dua': { sec: /supplication|invocation/i },
  'dhikr.istighfar': { kw: ['الاستغفار', 'يستغفر', 'استغفر'] },
  'ethics.character': { sec: /good manners|good character|model behavior|manners|adab/i },
  'ethics.truth': { kw: ['الصدق', 'يصدق', 'الكذب', 'يكذب'] },
  'ethics.trust': { kw: ['الامانه', 'الامانات'] },
  'ethics.mercy': { kw: ['الرحمه', 'يرحم'] },
  'ethics.manners': { sec: /food|drinks|dress|clothing/i },
  'parents.parents': { kw: ['الوالدين', 'الوالد', 'الوالده', 'عقوق', 'بر الوالدين'] },
  'parents.kinship': { sec: /ties of kinship/i, kw: ['صله الرحم', 'الارحام', 'القرابه'] },
  'transactions.sale': { sec: /sales|trade|business|buyu/i },
  'transactions.riba': { kw: ['الربا'] },
  'transactions.debt': { sec: /loans|mortgag|pawning|debt/i },
  'marriage.marriage': { sec: /marriage|nikaah|nikah|wedlock/i, kw: ['الزواج', 'النكاح', 'تزوج'] },
  'marriage.divorce': { sec: /divorce|talaq/i },
  'marriage.family': { sec: /kind treatment of women|supporting the family/i },
  'jannah.paradise': { sec: /paradise/i },
  'jannah.hell': { sec: /hell|jahannam/i },
  'jannah.resurrection': { sec: /judgment|resurrection/i },
  'tawbah.tawbah': { sec: /repentance/i },
  'tawbah.istighfar': { kw: ['الاستغفار', 'يستغفر', 'استغفر'] }
};

for (const r of Object.values(SUB_RULES)) if (r.kw) r._kw = r.kw.map(kwVariants);
const PARENTS_KW = ['الوالدين', 'الوالد', 'الوالده', 'عقوق', 'بر الوالدين', 'صله الرحم', 'الارحام'].map(kwVariants);
const PARENTS_RE = / (?:ال?والد(?:ه|ته|ها|هم|هن|ين|تي|تك|ك)?|امك|ابوك|امه|ابوه|امها|ابوها|عقوق|صله الرحم|الارحام) /;
const TAWBAH_KW = ['التوبه', 'يتوب', 'الاستغفار', 'يستغفر', 'الذنوب', 'يغفر'].map(kwVariants);

const topicCounts = {};
for (const t of TOPICS) {
  t._kw = t.kw.map(kwVariants);
  t._min = t.min || 2;
  for (const s of t.subs) s._kw = s.kw.map(kwVariants);
}
const books = [];
for (const book of BOOKS) {
  const file = await download(book.key);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const out = [];
  const topicHits = Object.fromEntries(TOPICS.map((t) => [t.id, []]));
  const subHits = Object.fromEntries(TOPICS.flatMap((t) => t.subs.map((s) => [s.id, []])));
  const ranges = Object.entries(data.metadata.section_details || {})
    .map(([id, r]) => [Number(r.hadithnumber_first) || 0, Number(r.hadithnumber_last) || 0, String((data.metadata.sections || {})[id] || '')])
    .filter((r) => r[2])
    .sort((a, b) => a[0] - b[0]);
  function sectionOf(n) {
    let lo = 0, hi = ranges.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const r = ranges[mid];
      if (n < r[0]) hi = mid - 1;
      else if (n > r[1]) lo = mid + 1;
      else return r[2];
    }
    return '';
  }

  data.hadiths.forEach((h, idx) => {
    const n = Number(h.hadithnumber || 0);
    const text = String(h.text || '').replace(/\s+/g, ' ').trim();
    const grades = (h.grades || []).map((g) => [SCHOLARS[g.name] || String(g.name || ''), gradeLabel(g.grade)]);
    out.push([n, text, grades.length ? grades : 0]);

    const sec = sectionOf(n);
    const textN = normAr(text);
    const padded = ' ' + textN + ' ';
    const vset = new Set();
    for (const tok of textN.split(' ')) {
      if (!tok) continue;
      for (const v of prefixVariants(tok)) vset.add(v);
    }
    const hit = (vars) => vars.some((v) => (v.includes(' ') ? padded.includes(' ' + v + ' ') : vset.has(v)));
    const hitKw = (variants) => variants.some(hit);

    for (const t of TOPICS) {
      let matched;
      if (t.id === 'parents') matched = /ties of kinship/i.test(sec) || (/good manners|good character|adab|righteousness|general behavior|manners|etiquette/i.test(sec) && PARENTS_RE.test(padded));
      else if (t.id === 'tawbah') matched = /repentance/i.test(sec) || (/remembrance|supplication|invocation|heart|riqaq/i.test(sec) && hitKw(TAWBAH_KW));
      else matched = RULES[t.id] ? RULES[t.id](sec) : false;
      if (!matched) continue;
      topicHits[t.id].push(idx);
      for (const s of t.subs) {
        const r = SUB_RULES[t.id + '.' + s.id];
        if (!r) continue;
        const okSec = r.sec && r.sec.test(sec);
        const okKw = r._kw && hitKw(r._kw);
        if (okSec || okKw) subHits[s.id].push(idx);
      }
    }
  });

  const outFile = path.join(OUT_DIR, book.key + '.json');
  fs.writeFileSync(outFile, JSON.stringify({ key: book.key, name: book.name, h: out }));
  books.push({ ...book, count: out.length });

  for (const t of TOPICS) {
    if (!topicCounts[t.id]) topicCounts[t.id] = { c: 0, b: {}, s: {} };
    topicCounts[t.id].c += topicHits[t.id].length;
    if (topicHits[t.id].length) topicCounts[t.id].b[book.key] = topicHits[t.id];
    for (const s of t.subs) {
      const topSet = new Set(topicHits[t.id]);
      const ids = subHits[s.id].filter((i) => topSet.has(i));
      if (ids.length) {
        if (!topicCounts[t.id].s[s.id]) topicCounts[t.id].s[s.id] = { c: 0, b: {} };
        topicCounts[t.id].s[s.id].c += ids.length;
        topicCounts[t.id].s[s.id].b[book.key] = ids;
      }
    }
  }
  console.log(`built ${book.key}: ${out.length} / ${(fs.statSync(outFile).size / 1048576).toFixed(1)}MB`);
}

const topicsOut = {};
for (const t of TOPICS) {
  topicsOut[t.id] = topicCounts[t.id];
  console.log(`topic ${t.id}: ${topicCounts[t.id].c}`);
}
fs.writeFileSync(path.join(OUT_DIR, 'topics.json'), JSON.stringify(topicsOut));

const catalog = {
  books,
  topics: TOPICS.map((t) => ({
    id: t.id, name: t.name, intro: t.intro,
    kw: t.kw.map(normAr),
    subs: t.subs.map((s) => ({ id: s.id, name: s.name, kw: s.kw.map(normAr) }))
  })),
  companions: COMPANIONS.map((c) => ({ name: c.name, alias: c.alias.map(normAr) }))
};
fs.writeFileSync(path.join(OUT_DIR, 'catalog.js'), 'window.SUNNAH_CATALOG = ' + JSON.stringify(catalog) + ';\n');
console.log('catalog + topics written');
