// مولّد الصفحات المستقلة للمكتبة الإسلامية (v89):
//   site/library/index.html            فهرس المكتبة
//   site/library/<bookId>/index.html   صفحة مستقلة لكل كتاب
// ويضيف روابط المكتبة إلى sitemap.xml. يقرأ بياناته من ملفات الموقع نفسها،
// والمحتوى المنشور من لوحة الإدارة يُجلب عبر المفتاح العام (publishable/anon) فقط.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASE = 'https://abdulrahmanelbrahim.github.io/noor-quran/';
const LAST_MOD = '2026-12-16';
const ICON = BASE + 'assets/icons/icon-512.png';

function loadWindow(rel) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx);
  return ctx.window;
}
const W = Object.assign(
  {},
  loadWindow('js/data/tafsirs.js'),
  loadWindow('js/data/sunnah/catalog.js'),
  loadWindow('js/data/surahs.js'),
  loadWindow('js/data/library.js')
);

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const jsonld = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

function readPublicConfig() {
  const txt = fs.readFileSync(path.join(ROOT, 'js/config.js'), 'utf8');
  const url = (txt.match(/supabaseUrl:\s*'([^']+)'/) || [])[1] || '';
  const key = (txt.match(/supabasePublishableKey:\s*'([^']+)'/) || [])[1] || '';
  return { url, key };
}
async function fetchPublishedContent() {
  const cfg = readPublicConfig();
  if (!cfg.url || !cfg.key) return [];
  try {
    const res = await fetch(cfg.url + '/rest/v1/admin_content?select=id,section,title,body,source,sort_order&published=eq.true&order=section.asc,sort_order.asc,id.asc', {
      headers: { apikey: cfg.key, Accept: 'application/json' }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

const HADITH_AUTHORS = {
  bukhari: 'الإمام محمد بن إسماعيل البخاري',
  muslim: 'الإمام مسلم بن الحجاج النيسابوري',
  abudawud: 'الإمام أبو داود السجستاني',
  tirmidhi: 'الإمام محمد بن عيسى الترمذي',
  nasai: 'الإمام أحمد بن شعيب النسائي',
  ibnmajah: 'الإمام محمد بن يزيد ابن ماجه القزويني',
  malik: 'الإمام مالك بن أنس',
  nawawi: 'الإمام يحيى بن شرف النووي',
  dehlawi: 'الشاه ولي الله الدهلوي'
};
const HADITH_OLD_PAGE = {
  bukhari: 'sahih-al-bukhari',
  muslim: 'sahih-muslim',
  abudawud: 'sunan-abi-dawud',
  tirmidhi: 'sunan-tirmidhi',
  nasai: 'sunan-an-nasai',
  ibnmajah: 'sunan-ibn-majah',
  malik: 'muwatta-malik',
  nawawi: 'al-arbaeen-an-nawawiyya',
  qudsi: 'ahadith-qudsiyya',
  dehlawi: 'arbaeen-shah-waliullah'
};
const SECTION_NAMES = { tafsir: 'التفسير', hadith: 'الحديث', fiqh: 'الفقه', seerah: 'السيرة', aqeedah: 'العقيدة', library: 'مختارات' };

async function buildCatalog() {
  const books = [];
  (W.TAFSIRS || []).forEach((t) => {
    books.push({
      id: 'tafsir-' + t.slug, section: 'tafsir', type: 'tafsir', edition: t.slug,
      title: t.name, author: t.author || '',
      desc: 'تفسير ' + t.name + ' كاملًا على مدار سور القرآن الكريم، يُعرض داخل المكتبة آيةً آية مع نص الآية، ويمكن البحث داخل كل سورة.',
      source: 'tafsir_api (spa5k) — ' + t.name + (t.author ? ' — ' + t.author : ''),
      countLabel: '١١٤ سورة'
    });
  });
  const cat = W.SUNNAH_CATALOG;
  if (cat && Array.isArray(cat.books)) {
    cat.books.forEach((b) => {
      books.push({
        id: 'hadith-' + b.key, section: 'hadith', type: 'hadith', bookKey: b.key,
        title: b.name, author: HADITH_AUTHORS[b.key] || '',
        desc: 'نصوص ' + b.name + ' كاملة مع أرقام الأحاديث ودرجاتها كما وردت في المصدر، مع فهرس موضوعي للأبواب وبحث داخلي والانتقال إلى أي حديث برقمه.',
        source: 'hadith-api (fawazahmed0) عن sunnah.com — ' + b.name,
        countLabel: Number(b.count || 0).toLocaleString('ar-EG') + ' حديثًا',
        count: Number(b.count || 0),
        oldPage: HADITH_OLD_PAGE[b.key] || ''
      });
    });
  }
  const seerah = W.LIBRARY_EXTRA && W.LIBRARY_EXTRA.seerah;
  if (seerah && Array.isArray(seerah.chapters)) {
    const total = seerah.chapters.reduce((a, c) => a + ((c.items && c.items.length) || 0), 0);
    books.push({
      id: seerah.id || 'seerah-sahihayn', section: 'seerah', type: 'seerah',
      title: seerah.title, author: seerah.author || '', desc: seerah.desc || '', source: seerah.source || '',
      countLabel: total.toLocaleString('ar-EG') + ' حديثًا في ' + seerah.chapters.length + ' أبواب',
      chapters: seerah.chapters
    });
  }
  const content = await fetchPublishedContent();
  const dbDefs = [
    { id: 'db-fiqh', section: 'fiqh', dbSection: 'fiqh', title: 'الفقه وأحكام العبادات', desc: 'مواد منشورة بعد التحقق من مصادرها في الطهارة والصلاة والصيام والزكاة والحج وأركان الإسلام.' },
    { id: 'db-aqeedah', section: 'aqeedah', dbSection: 'aqeedah', title: 'العقيدة — مواد محررة', desc: 'مواد منشورة في العقيدة بعد التحقق من مصادرها.' },
    { id: 'db-names', section: 'aqeedah', dbSection: 'names', title: 'أسماء الله الحسنى', desc: 'أسماء الله الحسنى الواردة في القرآن الكريم بأدلتها من آياتها، منشورة بمصادرها.' },
    { id: 'db-seerah', section: 'seerah', dbSection: 'seerah', title: 'السيرة النبوية — مواد محررة', desc: 'مواد منشورة في السيرة النبوية بعد التحقق من مصادرها.' },
    { id: 'db-library', section: 'library', dbSection: 'library', title: 'مختارات إيمانية من الكتاب والسنة', desc: 'مختارات من الآيات والأحاديث في التلاوة والإخلاص والذكر وحسن الخلق وبر الوالدين، بمصادرها.' }
  ];
  dbDefs.forEach((d) => {
    const items = content.filter((c) => c.section === d.dbSection);
    if (!items.length) return;
    books.push({
      id: d.id, section: d.section, type: 'db', dbSection: d.dbSection,
      title: d.title, author: 'فريق تحرير نور الإسلام', desc: d.desc,
      source: 'مواد منشورة من لوحة الإدارة بمصادرها — مجموعة «' + (SECTION_NAMES[d.dbSection] || d.dbSection) + '»',
      countLabel: items.length.toLocaleString('ar-EG') + ' مادة',
      items: items
    });
  });
  return books;
}

function themeScript() {
  return `<script>
    (function () {
      var btn = document.getElementById('themeToggle');
      var meta = document.querySelector('meta[name="theme-color"]');
      function apply(t) {
        document.documentElement.dataset.theme = t;
        if (meta) meta.setAttribute('content', t === 'light' ? '#f6f1e4' : '#06110e');
      }
      try {
        var t = JSON.parse(localStorage.getItem('noor.theme') || 'null');
        if (!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
        apply(t);
      } catch (e) {}
      if (!btn) return;
      btn.addEventListener('click', function () {
        var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        apply(next);
        try { localStorage.setItem('noor.theme', JSON.stringify(next)); } catch (e) {}
      });
    })();
  </script>`;
}

function headerHtml(root, navRoot) {
  return `<header class="site-header">
    <div class="header-inner">
      <a class="brand" href="${root}"><span class="brand-badge" aria-hidden="true">ن</span><span>نور الإسلام</span></a>
      <nav class="header-nav" aria-label="أقسام الموقع">
        <a href="${root}">الرئيسية</a>
        <a href="${navRoot}">فهرس المكتبة</a>
        <a href="${root}quran/">المصحف</a>
        <a href="${root}quran-tafsir/">التفسير</a>
        <a href="${root}hadith-books/">كتب الحديث</a>
        <a href="${root}#content">المحتوى الإسلامي</a>
      </nav>
      <button class="theme-toggle" id="themeToggle" type="button" aria-label="تبديل المظهر">
        <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.4" fill="currentColor"/><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M18.8 5.2l-1.7 1.7M6.9 17.1l-1.7 1.7"/></g></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.1 14.6A8.4 8.4 0 0 1 9.4 3.9 8.6 8.6 0 1 0 20.1 14.6Z" fill="currentColor"/></svg>
      </button>
    </div>
  </header>`;
}

function footerHtml(root) {
  return `<footer class="site-footer">
    <div class="footer-inner">
      <p style="margin:0">نور الإسلام — منصة إسلامية مجانية: القرآن والتفسير والحديث والأذكار ومواقيت الصلاة. الحساب اختياري، والوظائف العامة متاحة للجميع.</p>
      <nav class="footer-links" aria-label="روابط الموقع">
        <a href="${root}">الرئيسية</a>
        <a href="${root}library/">فهرس المكتبة</a>
        <a href="${root}#library">المكتبة التفاعلية</a>
        <a href="${root}quran/">المصحف</a>
        <a href="${root}quran-tafsir/">التفسير</a>
        <a href="${root}hadith-books/">كتب الحديث</a>
        <a href="${root}azkar/">الأذكار</a>
        <a href="${root}islamic-library/">المكتبة الإسلامية</a>
        <a href="${root}sitemap.xml">خريطة الموقع</a>
      </nav>
    </div>
  </footer>`;
}

function headHtml({ title, desc, url, root, lds }) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="description" content="${esc(desc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#06110e" />
  <meta property="og:type" content="book" />
  <meta property="og:site_name" content="نور الإسلام" />
  <meta property="og:locale" content="ar_AR" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:image" content="${ICON}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${ICON}" />
  <title>${esc(title)}</title>
  <link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" sizes="180x180" href="${root}assets/icons/apple-touch-icon.png" />
  <link rel="stylesheet" href="${root}css/landing.css" />
${lds.map((o) => `  <script type="application/ld+json">${jsonld(o)}</script>`).join('\n')}
</head>
<body>
  <a class="skip-link" href="#main">انتقل إلى المحتوى</a>`;
}

function tocChips(items, hrefFor) {
  return `<div class="related">${items.map((x) => `<a href="${hrefFor(x)}">${esc(x.label)}</a>`).join('')}</div>`;
}

function bookBodyHtml(b) {
  const root = '../../';
  const reader = root + '#library/' + b.id;
  if (b.type === 'tafsir') {
    const surahs = (W.SURAH_META || []).map((s, i) => ({ label: (i + 1) + '. ' + s.name, href: reader }));
    return `<div class="section"><h2>فهرس السور</h2><p>تفسير السور كاملًا داخل القارئ التفاعلي آيةً آية مع نص كل آية، ويمكن البحث داخل السورة.</p>${tocChips(surahs, (x) => x.href)}</div>`;
  }
  if (b.type === 'hadith') {
    const topics = (W.SUNNAH_CATALOG && W.SUNNAH_CATALOG.topics) || [];
    return `<div class="section"><h2>الأبواب الموضوعية</h2>
      <div class="grid">${topics.map((t) => `<article class="card"><h3>${esc(t.name)}</h3><p>${esc(t.intro || '')}</p></article>`).join('')}</div>
      <p class="note"><strong>ملاحظة المصدر:</strong> نصوص الأحاديث ودرجاتها كما وردت في ${esc(b.title)} عبر hadith-api عن sunnah.com، والترقيم وفق ترقيم sunnah.com. الأبواب الموضوعية ترتيب تعليمي للقراءة داخل المكتبة وليست من أصل الكتاب.</p>
    </div>`;
  }
  if (b.type === 'seerah') {
    return `<div class="section"><h2>أبواب الكتاب</h2><ol class="steps">${b.chapters.map((c) => `<li>${esc(c.title)} — ${c.items.length.toLocaleString('ar-EG')} حديثًا</li>`).join('')}</ol>
      <p class="note"><strong>ملاحظة المصدر:</strong> ${esc(b.source || '')}</p></div>`;
  }
  return `<div class="section"><h2>فهرس مواد الكتاب</h2><ol class="steps">${b.items.map((it) => `<li><a href="#art-${esc(String(it.id))}">${esc(it.title || '')}</a></li>`).join('')}</ol></div>
  <div class="section"><h2>مواد الكتاب</h2>${b.items.map((it) =>
    `<article class="card" id="art-${esc(String(it.id))}" style="margin-bottom:14px"><h3>${esc(it.title || '')}</h3>${String(it.body || '').split(/\n+/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim())}</p>`).join('')}${it.source ? `<p class="note"><strong>المصدر:</strong> ${esc(it.source)}</p>` : ''}</article>`
  ).join('')}
  <p class="note"><strong>ملاحظة:</strong> هذه المواد تُنشر من لوحة الإدارة بعد التحقق من مصادرها، وتظهر هنا بنصها ومصدرها كما نُشرت.</p></div>`;
}

function renderBookPage(b, allBooks) {
  const root = '../../';
  const url = BASE + 'library/' + b.id + '/';
  const title = b.title + ' — ' + SECTION_NAMES[b.section] + ' | المكتبة الإسلامية — نور الإسلام';
  const desc = (b.desc || '').slice(0, 158);
  const lds = [
    {
      '@context': 'https://schema.org', '@type': 'WebPage', name: title, url, description: desc, inLanguage: 'ar',
      isPartOf: { '@type': 'WebSite', name: 'نور الإسلام', url: BASE },
      dateModified: LAST_MOD, author: { '@type': 'Person', name: 'عبدالرحمن إبراهيم', url: 'https://github.com/AbdulrahmanElbrahim' }
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'نور الإسلام', item: BASE },
        { '@type': 'ListItem', position: 2, name: 'المكتبة الإسلامية', item: BASE + 'library/' },
        { '@type': 'ListItem', position: 3, name: b.title, item: url }
      ]
    },
    {
      '@context': 'https://schema.org', '@type': 'Book', name: b.title, url, inLanguage: 'ar', description: b.desc || '',
      author: b.author ? { '@type': 'Person', name: b.author } : { '@type': 'Organization', name: 'نور الإسلام' },
      publisher: { '@type': 'Organization', name: 'نور الإسلام', url: BASE },
      isAccessibleForFree: true,
      bookEdition: SECTION_NAMES[b.section] || ''
    }
  ];
  const related = allBooks.filter((x) => x.section === b.section && x.id !== b.id).slice(0, 6);
  const guideLink = b.type === 'hadith' && b.oldPage ? `<a class="btn btn-ghost" href="${root}${b.oldPage}/">دليل الكتاب المفصل</a>` : '';
  const details = `<div class="table-wrap"><table><thead><tr><th scope="col">البيان</th><th scope="col">التفصيل</th></tr></thead><tbody>
    <tr><td>القسم</td><td>${esc(SECTION_NAMES[b.section] || '')}</td></tr>
    ${b.author ? `<tr><td>المؤلف / الإعداد</td><td>${esc(b.author)}</td></tr>` : ''}
    <tr><td>المحتوى</td><td>${esc(b.countLabel || '')}</td></tr>
    <tr><td>المصدر</td><td>${esc(b.source || '')}</td></tr>
  </tbody></table></div>`;
  return `${headHtml({ title, desc, url, root, lds })}
  ${headerHtml(root, '../')}
  <main id="main">
    <nav class="breadcrumb" aria-label="مسار الصفحة"><a href="${root}">الرئيسية</a> ← <a href="../">المكتبة الإسلامية</a> ← <span aria-current="page">${esc(b.title)}</span></nav>
    <section class="hero">
      <p class="kicker">المكتبة الإسلامية — ${esc(SECTION_NAMES[b.section] || '')}</p>
      <h1>${esc(b.title)}</h1>
      <p class="lead">${esc(b.desc || '')}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="${root}#library/${esc(b.id)}">اقرأ الكتاب تفاعليًا</a>
        <a class="btn btn-ghost" href="../">فهرس المكتبة</a>
        ${guideLink}
      </div>
    </section>
    <div class="section"><h2>بيانات الكتاب ومصدره</h2>${details}<p class="note"><strong>المصدر:</strong> ${esc(b.source || '')}</p></div>
    ${bookBodyHtml(b)}
    <div class="section"><h2>كتب من القسم نفسه</h2><div class="related">${related.map((r) => `<a href="../${esc(r.id)}/">${esc(r.title)}</a>`).join('')}<a href="../">كل كتب المكتبة</a></div></div>
  </main>
  ${footerHtml(root)}
  ${themeScript()}
</body>
</html>
`;
}

function renderCatalogPage(books) {
  const root = '../';
  const url = BASE + 'library/';
  const title = 'فهرس مكتبة الكتب الإسلامية — تفسير وحديث وفقه وسيرة وعقيدة | نور الإسلام';
  const desc = 'فهرس المكتبة الإسلامية في نور الإسلام: عشرة كتب تفسير بمؤلفيها، وعشرة كتب حديث بترقيمها ودرجاتها، وكتاب السيرة النبوية من الصحيحين، ومواد الفقه والعقيدة والمختارات المنشورة بمصادرها، مع صفحة مستقلة لكل كتاب.';
  const lds = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url, description: desc, inLanguage: 'ar',
      isPartOf: { '@type': 'WebSite', name: 'نور الإسلام', url: BASE }, dateModified: LAST_MOD,
      author: { '@type': 'Person', name: 'عبدالرحمن إبراهيم', url: 'https://github.com/AbdulrahmanElbrahim' }
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'نور الإسلام', item: BASE },
        { '@type': 'ListItem', position: 2, name: 'المكتبة الإسلامية', item: url }
      ]
    },
    {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'كتب المكتبة الإسلامية', numberOfItems: books.length,
      itemListElement: books.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.title, url: BASE + 'library/' + b.id + '/' }))
    }
  ];
  const groups = ['tafsir', 'hadith', 'fiqh', 'seerah', 'aqeedah', 'library'].map((sec) => {
    const list = books.filter((b) => b.section === sec);
    if (!list.length) return '';
    return `<div class="section" id="sec-${sec}"><h2>${esc(SECTION_NAMES[sec])} <span class="count">(${list.length.toLocaleString('ar-EG')})</span></h2>
      <div class="grid">${list.map((b) => `<article class="card">
        <h3><a href="./${esc(b.id)}/">${esc(b.title)}</a></h3>
        ${b.author ? `<p><strong>${esc(b.author)}</strong></p>` : ''}
        <p>${esc(b.desc || '')}</p>
        <p class="note">${esc(b.countLabel || '')} — ${esc(b.source || '')}</p>
        <p><a href="./${esc(b.id)}/">صفحة الكتاب المستقلة</a> • <a href="${root}#library/${esc(b.id)}">اقرأ تفاعليًا</a></p>
      </article>`).join('')}</div></div>`;
  }).join('\n');
  return `${headHtml({ title, desc, url, root, lds })}
  ${headerHtml(root, './')}
  <main id="main">
    <nav class="breadcrumb" aria-label="مسار الصفحة"><a href="${root}">الرئيسية</a> ← <span aria-current="page">المكتبة الإسلامية</span></nav>
    <section class="hero">
      <p class="kicker">المكتبة الإسلامية</p>
      <h1>فهرس مكتبة الكتب — ${books.length.toLocaleString('ar-EG')} كتابًا ومادة بمصادرها</h1>
      <p class="lead">كتب التفسير والحديث والفقه والسيرة والعقيدة في مكان واحد. لكل كتاب صفحة مستقلة ببياناته ومصدره وفهرسه، ونسخة تفاعلية داخل التطبيق فيها البحث والأبواب والانتقال بين الصفحات.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="${root}#library">افتح المكتبة التفاعلية</a>
        <a class="btn btn-ghost" href="${root}#search">البحث الموحد</a>
      </div>
    </section>
    <div class="section">
      <p class="note"><strong>منهج المكتبة:</strong> لا يُعرض نص أو حكم بلا مصدر يمكن الرجوع إليه؛ كتب التفسير من tafsir_api بأسماء مؤلفيها، وكتب الحديث من hadith-api عن sunnah.com بترقيمها ودرجاتها، والسيرة النبوية مقتطفة من صحيحي البخاري ومسلم، ومواد الفقه والعقيدة والمختارات منشورة من لوحة الإدارة بمصادرها بعد التحقق.</p>
      <div class="related">${['tafsir', 'hadith', 'fiqh', 'seerah', 'aqeedah', 'library'].map((s) => `<a href="#sec-${s}">${esc(SECTION_NAMES[s])}</a>`).join('')}</div>
    </div>
    ${groups}
  </main>
  ${footerHtml(root)}
  ${themeScript()}
</body>
</html>
`;
}

const books = await buildCatalog();
const libRoot = path.join(ROOT, 'library');
fs.mkdirSync(libRoot, { recursive: true });
fs.writeFileSync(path.join(libRoot, 'index.html'), renderCatalogPage(books), 'utf8');
for (const b of books) {
  const dir = path.join(libRoot, b.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderBookPage(b, books), 'utf8');
}

// تحديث خريطة الموقع: إزالة روابط المكتبة القديمة ثم إضافتها من جديد
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
sm = sm.replace(/\s*<url>\s*<loc>[^<]*\/library\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
const urls = [BASE + 'library/'].concat(books.map((b) => BASE + 'library/' + b.id + '/'));
const entries = urls.map((u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${LAST_MOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u === BASE + 'library/' ? '0.8' : '0.6'}</priority>\n  </url>`).join('\n');
sm = sm.replace('</urlset>', entries + '\n</urlset>');
fs.writeFileSync(smPath, sm, 'utf8');

const total = (sm.match(/<loc>/g) || []).length;
console.log('library_index=1 books=' + books.length + ' pages=' + (books.length + 1) + ' sitemap_urls=' + total);
console.log('books: ' + books.map((b) => b.id).join(', '));
