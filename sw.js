/* عامل الخدمة — يخزّن ملفات الموقع للعمل دون إنترنت.
   البث المباشر ومواقيت الصلاة تحتاج إنترنت دائمًا. */

const CACHE = 'noor-quran-v102';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/vendor/supabase.js',
  './js/config.js',
  './js/app.js',
  './js/data/quran.js',
  './js/data/stations.js',
  './js/data/surahs.js',
  './js/data/reciters.js',
  './js/data/cities.js',
  './js/data/ayahs.js',
  './js/data/azkar.js',
  './js/data/duas.js',
  './js/data/ruqyah.js',
  './js/data/ruqyah-audio.js',
  './js/data/quran-pages.js',
  './js/data/tafsirs.js',
  './js/data/tadabbur.js',
  './js/data/languages.js',
  './js/data/sunnah/catalog.js',
  './js/data/library.js',
  './assets/favicon.svg',
  './assets/pattern.svg',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/fonts/cairo-arabic.woff2',
  './assets/fonts/amiri-quran-arabic.woff2',
  './assets/fonts/uthmanic-hafs.otf',
  './assets/fonts/noto-naskh-arabic.woff2'
];

self.addEventListener('message', (event) => {
  if (event && event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(CORE.map((url) => cache.add(url).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // نصوص التفسير: تخزين مؤقت عند أول تحميل لتعمل الزيارات المتكررة أسرع.
  if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.indexOf('/gh/spa5k/tafsir_api@') > -1) {
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const network = fetch(req)
            .then((res) => {
              if (res && res.ok) cache.put(req, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || network;
        })
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // صفحات الموقع المستقلة تُخزَّن برابطها، ولا تُكتب أبدًا فوق قشرة التطبيق.
    // قشرة التطبيق (index.html) تُحدَّث فقط عند فتح جذر الموقع.
    const isAppRoot = url.pathname === new URL('./', self.location.href).pathname
      || url.pathname === new URL('./index.html', self.location.href).pathname;
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(isAppRoot ? './index.html' : req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((hit) =>
            hit || caches.match('./index.html').then((res) => res || caches.match('./'))
          )
        )
    );
    return;
  }

  // ملفات الواجهة (app.js وstyle.css): من الشبكة أولًا كي لا تختلط نسخة HTML
  // جديدة بنسخة JS قديمة من الكاش؛ والكاش بديل عند انقطاع الإنترنت فقط.
  // بيانات الإذاعات كذلك: أي نسخة قديمة أو تالفة في الكاش لا تمنع تحديث القائمة.
  const isStationData = /\/js\/data\/stations\.js$/.test(url.pathname);
  const isShellAsset = /\.(?:js|css)$/.test(url.pathname) && url.pathname.indexOf('/js/data/') === -1;
  if (isShellAsset || isStationData) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((res) =>
            res || (isStationData ? caches.match('./js/data/stations.js') : caches.match(url.pathname, { ignoreSearch: true }))
          )
        )
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
