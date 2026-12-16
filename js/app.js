/* ============================================================
   نور الإسلام — منطق الموقع
   الأقسام: التنقل، الإذاعات، المشغل، المصحف، الصلاة، الأذكار، السبحة
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------- أدوات عامة ------------------------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let STATIONS = [];
  let CAIRO = null;
  const SURAH_META = window.SURAH_META || [];
  const RECITERS = window.SURAH_RECITERS || [];
  const CITIES = window.PRAYER_CITIES || [];
  const AZKAR = window.AZKAR || [];
  const AYAHS = window.DAILY_AYAHS || [];
  const DUAS = window.DAILY_DUAS || [];
  const TASBIH_PRESETS = window.TASBIH_PRESETS || [];
  const TAFSIRS = window.TAFSIRS || [];
  const TAFSIR_URL = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/';
  const TAFSIR_RAW = 'https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/';
  const KAABA = { lat: 21.4225, lng: 39.8262 };

  /* استماع الآية الواحدة: مجلد القارئ في mp3quran ← معرّف نسخة الآية-بآية.
     هذه النسخ فقط متاحة فعليًا على cdn.islamic.network؛ غير المذكور
     يُستمع له بصوت مشاري العفاسي مع تنبيه مرة واحدة. */
  const AYAH_AUDIO_CDN = 'https://cdn.islamic.network/quran/audio/';
  const DEFAULT_AYAH_EDITION = 'ar.alafasy';
  const AYAH_EDITIONS = {
    'mishary-alafasy': 'ar.alafasy',
    'mahmoud-husary': 'ar.husary',
    'maher-muaiqly': 'ar.mahermuaiqly',
    'ahmad-ajmi': 'ar.ahmedajamy',
    'ali-hudhaifi': 'ar.hudhaify',
    'abubakr-shatri': 'ar.shaatree',
    'muhammad-minshawi': 'ar.minshawi',
    'muhammad-ayyub': 'ar.muhammadayyoub',
    'muhammad-jibreel': 'ar.muhammadjibreel',
    'abdulbasit-abdulsamad': 'ar.abdulbasitmurattal',
    'abdullah-basfar': 'ar.abdullahbasfar',
    'abdulrahman-sudais': 'ar.abdurrahmaansudais',
    'hani-rifai': 'ar.hanirifai',
    'saud-shuraim': 'ar.saoodshuraym'
  };
  /* هذه النسخ متاحة بجودة 64 فقط (قطع 128 يعيد 403). */
  const AYAH_LOW_EDITIONS = new Set([
    'ar.abdulbasitmurattal',
    'ar.abdullahbasfar',
    'ar.abdurrahmaansudais',
    'ar.hanirifai',
    'ar.saoodshuraym'
  ]);
  /* مصدر إضافي لتلاوة الآية بصوت الشيخ المختار: مجلدات everyayah.com
     بصيغة SSSAAA.mp3، تغطي شيوخًا ليسوا على cdn.islamic.network. */
  const AYAH_EVERYAYAH_CDN = 'https://everyayah.com/data/';
  const AYAH_EVERYAYAH = {
    'ibrahim-akhdar': 'Ibrahim_Akhdar_32kbps',
    'abdulbasit-abdulsamad': 'Abdul_Basit_Murattal_64kbps',
    'abdulrahman-sudais': 'Abdurrahmaan_As-Sudais_64kbps',
    'saud-shuraim': 'Saood_ash-Shuraym_64kbps',
    'maher-muaiqly': 'MaherAlMuaiqly128kbps',
    'ahmad-ajmi': 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
    'ali-hudhaifi': 'Hudhaify_128kbps',
    'mahmoud-husary': 'Husary_128kbps',
    'muhammad-minshawi': 'Minshawy_Murattal_128kbps',
    'muhammad-ayyub': 'Muhammad_Ayyoub_128kbps',
    'muhammad-jibreel': 'Muhammad_Jibreel_128kbps',
    'abubakr-shatri': 'Abu_Bakr_Ash-Shaatree_128kbps',
    'abdullah-basfar': 'Abdullah_Basfar_64kbps',
    'hani-rifai': 'Hani_Rifai_64kbps',
    'saad-ghamdi': 'Ghamadi_40kbps',
    'fares-abbad': 'Fares_Abbad_64kbps',
    'mustafa-ismail': 'Mustafa_Ismail_48kbps',
    'muhammad-tablawi': 'Mohammad_al_Tablaway_128kbps',
    'muhammad-abdulkareem': 'Muhammad_AbdulKareem_128kbps',
    'nasser-qatami': 'Nasser_Alqatami_128kbps',
    'yasser-dosari': 'Yasser_Ad-Dussary_128kbps',
    'yasser-salama': 'Yaser_Salamah_128kbps',
    'khalid-qahtani': 'Khaalid_Abdullaah_al-Qahtaanee_192kbps',
    'ahmad-naina': 'Ahmed_Neana_128kbps',
    'akram-alaqmi': 'Akram_AlAlaqimy_128kbps',
    'ali-souissi': 'Ali_Hajjaj_AlSuesy_128kbps',
    'ali-jaber': 'Ali_Jaber_64kbps',
    'sahl-yassin': 'Sahl_Yassin_128kbps',
    'khalifa-tunaiji': 'khalefa_al_tunaiji_64kbps',
    'mahmoud-banna': 'mahmoud_ali_al_banna_32kbps',
    'abdullah-matrood': 'Abdullah_Matroud_128kbps',
    'abdullah-juhani': 'Abdullaah_3awwaad_Al-Juhaynee_128kbps',
    'salah-budair': 'Salah_Al_Budair_128kbps',
    'nabil-rifai': 'Nabil_Rifa3i_48kbps',
    'abdulmohsen-qasim': 'Muhsin_Al_Qasim_192kbps',
    'a-rushdi': 'Ayman_Sowaid_64kbps'
  };

  const THEMES = ['dark', 'light', 'midnight', 'sepia', 'blue', 'violet', 'rose', 'emerald', 'ramadan', 'eid'];
  const LIGHT_THEMES = ['light', 'sepia', 'eid'];
  const THEME_COLORS = {
    dark: '#06110e',
    light: '#f6f1e4',
    midnight: '#070b18',
    sepia: '#f3e6cf',
    blue: '#0a1822',
    violet: '#140c24',
    rose: '#1b0a12',
    emerald: '#041712',
    ramadan: '#0a0a20',
    eid: '#fdf6e6'
  };
  const DEFAULT_ACCENT = '#e6c67c';
  const UNLOCK_KEY = 'noor.unlocked';

  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
  const pad2 = (n) => String(n).padStart(2, '0');
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const rad = (d) => (d * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;

  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const norm = (s) =>
    String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLowerCase()
      .trim();

  const Store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('noor.' + key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem('noor.' + key, JSON.stringify(value));
      } catch (e) {
        /* التخزين غير متاح */
      }
    }
  };

  const todayKey = () => {
    const d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  };
  const TZ_FALLBACK = 'Africa/Cairo';

  // أجزاء التاريخ والوقت في منطقة زمنية محددة (لأن مواقيت المدينة ليست بتوقيت الجهاز).
  function tzPartsOf(date, tz) {
    const zone = tz || TZ_FALLBACK;
    try {
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        hourCycle: 'h23',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      const out = {};
      fmt.formatToParts(date).forEach((p) => {
        if (p.type !== 'literal') out[p.type] = p.value;
      });
      const parts = {
        year: Number(out.year),
        month: Number(out.month),
        day: Number(out.day),
        hour: Number(out.hour) % 24,
        minute: Number(out.minute),
        second: Number(out.second)
      };
      if (isFinite(parts.year) && isFinite(parts.month) && isFinite(parts.day)) return parts;
    } catch (e) {
      /* منطقة غير معروفة */
    }
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds()
    };
  }

  function tzOffsetMs(date, tz) {
    const p = tzPartsOf(date, tz);
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) -
      Math.floor(date.getTime() / 1000) * 1000;
  }

  // يحوّل وقتًا جداريًا (ساعة:دقيقة) في منطقة زمنية إلى لحظة فعلية.
  function wallTimeInZone(tz, y, m, d, h, mi) {
    const zone = tz || TZ_FALLBACK;
    const guess = Date.UTC(y, m - 1, d, h || 0, mi || 0, 0);
    let ts = guess - tzOffsetMs(new Date(guess), zone);
    const offset = tzOffsetMs(new Date(ts), zone);
    if (offset !== tzOffsetMs(new Date(guess), zone)) ts = guess - offset;
    return new Date(ts);
  }

  function validTimeZone(tz) {
    if (!tz || typeof tz !== 'string') return false;
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: tz });
      return true;
    } catch (e) {
      return false;
    }
  }

  function tzWeekday(date, tz) {
    try {
      const wd = new Intl.DateTimeFormat('en-US', { timeZone: tz || TZ_FALLBACK, weekday: 'short' }).format(date);
      const found = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
      return found > -1 ? found : date.getDay();
    } catch (e) {
      return date.getDay();
    }
  }

  const todayDMY = (tz) => {
    const zone = tz || (state && state.prayerTz) || TZ_FALLBACK;
    const p = tzPartsOf(new Date(), zone);
    return pad2(p.day) + '-' + pad2(p.month) + '-' + p.year;
  };

  /* ------------------------- الحسابات المحلية ------------------------- */

  function getProfiles() {
    const list = Store.get('profiles', []);
    return Array.isArray(list) ? list.filter((p) => p && p.id && p.name) : [];
  }

  function saveProfiles(list) {
    Store.set('profiles', list);
  }

  function activeProfileId() {
    return Store.get('activeProfile', null);
  }

  function activeProfile() {
    const id = activeProfileId();
    if (!id) return null;
    return getProfiles().find((p) => p.id === id) || null;
  }

  function updateActiveProfile(fn) {
    const id = activeProfileId();
    if (!id) return;
    const list = getProfiles();
    const p = list.find((x) => x.id === id);
    if (!p) return;
    fn(p);
    saveProfiles(list);
  }

  function settingValue(key, fallback) {
    const p = activeProfile();
    if (p && p.settings && p.settings[key] !== undefined && p.settings[key] !== null) {
      return p.settings[key];
    }
    return Store.get(key, fallback);
  }

  function persistSetting(key, value) {
    Store.set(key, value);
    updateActiveProfile((p) => {
      p.settings = p.settings || {};
      p.settings[key] = value;
    });
  }

  function isProfileUnlocked(id) {
    try {
      const raw = sessionStorage.getItem(UNLOCK_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) && list.indexOf(id) > -1;
    } catch (e) {
      return false;
    }
  }

  function markProfileUnlocked(id) {
    try {
      const raw = sessionStorage.getItem(UNLOCK_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list) && list.indexOf(id) === -1) list.push(id);
      sessionStorage.setItem(UNLOCK_KEY, JSON.stringify(list));
    } catch (e) {
      /* تجاهل */
    }
  }

  const savedProfile = activeProfile();
  const savedLastReadRaw = savedProfile && savedProfile.lastRead
    ? savedProfile.lastRead
    : Store.get('lastRead', null);
  const lastRead = savedLastReadRaw && typeof savedLastReadRaw === 'object' && savedLastReadRaw.surah
    ? {
        surah: clamp(Number(savedLastReadRaw.surah) || 1, 1, 114),
        ayah: clamp(Number(savedLastReadRaw.ayah) || 1, 1, 300),
        page: savedLastReadRaw.page ? clamp(Number(savedLastReadRaw.page) || 1, 1, 604) : null,
        juz: savedLastReadRaw.juz ? clamp(Number(savedLastReadRaw.juz) || 1, 1, 30) : null,
        at: Number(savedLastReadRaw.at) || 0
      }
    : null;

  function normalizeAccent(value) {
    const v = String(value || '').trim();
    return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : DEFAULT_ACCENT;
  }

  function hexToRgb(hex) {
    const v = normalizeAccent(hex).slice(1);
    return { r: parseInt(v.slice(0, 2), 16), g: parseInt(v.slice(2, 4), 16), b: parseInt(v.slice(4, 6), 16) };
  }

  function rgbToHex(r, g, b) {
    const h = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  }

  function mixHex(hex, target, amount) {
    const a = hexToRgb(hex);
    const b = hexToRgb(target);
    return rgbToHex(
      a.r + (b.r - a.r) * amount,
      a.g + (b.g - a.g) * amount,
      a.b + (b.b - a.b) * amount
    );
  }

  const tint = (hex, amount) => mixHex(hex, '#ffffff', amount);
  const shade = (hex, amount) => mixHex(hex, '#000000', amount);

  function relLum(hex) {
    const { r, g, b } = hexToRgb(hex);
    const f = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function ensureMinLum(hex, min) {
    let c = hex;
    for (let i = 0; i < 14 && relLum(c) < min; i++) c = tint(c, 0.12);
    return c;
  }

  function ensureMaxLum(hex, max) {
    let c = hex;
    for (let i = 0; i < 14 && relLum(c) > max; i++) c = shade(c, 0.12);
    return c;
  }

  const accentInk = (hex) => (relLum(hex) > 0.42 ? '#10201a' : '#ffffff');

  const savedFontKey = settingValue('quranFontFamily', 'hafs');
  const initialLastPage = lastRead && lastRead.page ? lastRead.page : 1;

  const titles = {
    home: 'منصة نور الإسلام | القرآن الكريم وإذاعة القرآن الكريم والأذكار ومواقيت الصلاة',
    radio: 'إذاعات القرآن الكريم — نور الإسلام',
    quran: 'المصحف الشريف كاملًا — نور الإسلام',
    sunnah: 'السنة النبوية | بحث في الأحاديث بالصحيحين والسنن — نور الإسلام',
    prayer: 'مواقيت الصلاة والقبلة — نور الإسلام',
    azkar: 'الأذكار والأدعية اليومية — نور الإسلام',
    ruqyah: 'الرقية الشرعية بالقرآن والأدعية الثابتة — نور الإسلام',
    tasbih: 'السبحة الإلكترونية — نور الإسلام',
    wird: 'الورد وخطة الختمة — نور الإسلام',
    dashboard: 'لوحتي وتقارير تقدمي — نور الإسلام',
    library: 'المكتبة الإسلامية — تفسير وحديث وفقه وسيرة وعقيدة — نور الإسلام',
    search: 'البحث الذكي الموحد — القرآن والتفسير والسنة والأذكار والأدعية والكتب — نور الإسلام',
    quiz: 'اختبار القرآن الكريم — نور الإسلام',
    zakat: 'حاسبة الزكاة والصدقات — نور الإسلام',
    ramadan: 'رمضان والصيام — نور الإسلام',
    challenges: 'التحديات الإسلامية — نور الإسلام',
    content: 'المحتوى الإسلامي — الفقه وأسماء الله الحسنى والمكتبة | نور الإسلام',
    more: 'كل الأقسام — نور الإسلام',
    account: 'حسابي وتقدم القراءة — نور الإسلام',
    profile: 'ملفي الشخصي — نور الإسلام',
    settings: 'إعدادات الحساب — نور الإسلام',
    admin: 'لوحة الزيارات والإحصاءات — نور الإسلام',
    download: 'تحميل تطبيق نور الإسلام'
  };

  /* ------------------------- الحالة ------------------------- */

  const savedGeo = Store.get('geo', null);
  const savedEvery = Number(Store.get('salawatEvery', 30));
  const quranFontFamily = ['hafs', 'noto', 'scheherazade'].indexOf(savedFontKey) > -1
    ? savedFontKey
    : 'hafs';

  const state = {
    page: 'home',
    stationFilter: 'الكل',
    stationQuery: '',
    stationTag: '',
    stationReciter: '',
    contentSection: 'fiqh',
    currentStation: null,
    loading: false,
    loadTimeout: null,
    radioSession: 0,
    radioReconnect: 0,
    radioReconnectTimer: null,
    radioBufferingTimer: null,
    radioResumeOnOnline: false,
    radioStartedPlaying: false,
    lastVolume: 0.9,
    sleepTimer: null,
    sleepTick: null,
    sleepAt: 0,
    surah: clamp((lastRead && lastRead.surah) || Store.get('lastSurah', 1) || 1, 1, 114),
    reciter: 0,
    ayahReciter: 0,
    quranFont: clamp(Number(settingValue('quranFont', 28)) || 28, 20, 44),
    quranPromise: null,
    quranMode: settingValue('quranMode', 'pages') === 'scroll' ? 'scroll' : 'pages',
    tapMode: settingValue('tapMode', 'word') === 'ayah' ? 'ayah' : 'word',
    surahRate: [0.75, 1, 1.25, 1.5].indexOf(Number(settingValue('surahRate', '1'))) > -1 ? Number(settingValue('surahRate', '1')) : 1,
    surahAutoNext: settingValue('surahAutoNext', '1') !== '0',
    listenRepeat: [1, 2, 3, 5, 10].indexOf(Number(settingValue('listenRepeat', '1'))) > -1 ? Number(settingValue('listenRepeat', '1')) : 1,
    bookmark: null,
    quranPage: initialLastPage,
    quranPageSurah: lastRead ? lastRead.surah : 0,
    quranFontFamily: quranFontFamily,
    quranPageIndex: null,
    surahQuery: '',
    accent: normalizeAccent(settingValue('accent', DEFAULT_ACCENT)),
    lastRead: lastRead,
    tafsir: settingValue('tafsir', (TAFSIRS[0] && TAFSIRS[0].slug) || ''),
    tafsirView: null,
    tafsirCache: {},
    tafsirRequest: 0,
    tafsirCompare: String(settingValue('tafsirCompare', '') || '').split(',').map((x) => x.trim()).filter(Boolean),
    pendingUnlock: null,
    cityIndex: 0,
    geo: savedGeo && isFinite(savedGeo.lat) && isFinite(savedGeo.lng)
      ? { lat: Number(savedGeo.lat), lng: Number(savedGeo.lng) }
      : null,
    times: null,
    prayerKey: '',
    prayerFetchedAt: 0,
    prayerDate: '',
    prayerTz: Store.get('prayerTz', TZ_FALLBACK) || TZ_FALLBACK,
    prayerDayCheck: 0,
    prayerNeedsRetry: false,
    fetchingPrayer: false,
    next: null,
    hijriText: '',
    hijriShort: '',
    bearing: 136,
    heading: null,
    compassHandler: null,
    azkarCat: (AZKAR[0] && AZKAR[0].id) || '',
    azkarFilter: 'all',
    azkarFav: [],
    azkarCounts: {},
    azkarCompleted: {},
    azkarHistory: {},
    tasbih: { i: 0, target: 33, count: 0 },
    sound: {
      adhan: Store.get('adhanOn', false) === true,
      salawat: Store.get('salawatOn', false) === true,
      every: [15, 30, 60].indexOf(savedEvery) > -1 ? savedEvery : 30,
      lastSalawat: 0
    },
    followAuto: Store.get('followAuto', true) !== false,
    radioSyncTransLang: Store.get('radioSyncTransLang', ''),
    radioSyncTransSize: Number(Store.get('radioSyncTransSize', 15)) || 15,
    radioSyncTafsirSize: Number(Store.get('radioSyncTafsirSize', 15)) || 15,
    ayahImg: {
      size: Store.get('ayahImgSize', 'square'),
      style: Store.get('ayahImgStyle', 'emerald'),
      face: Store.get('ayahImgFace', 'hafs'),
      font: clamp(Number(Store.get('ayahImgFont', 40)) || 40, 26, 58),
      tafsir: Store.get('ayahImgTafsir', false) === true,
      count: 1
    },
    season: null
  };

  const favorites = new Set(
    (savedProfile && Array.isArray(savedProfile.favs) ? savedProfile.favs : Store.get('favs', [])) || []
  );

  /* مفضلة القرآن (سور وآيات) — منفصلة عن مفضلة الإذاعات. */
  const quranFav = {
    surahs: new Set(
      (Store.get('quranFavSurahs', []) || []).map((n) => Number(n)).filter((n) => n >= 1 && n <= 114)
    ),
    ayat: new Set(
      (Store.get('quranFavAyat', []) || []).filter((r) => /^\d{1,3}:\d{1,3}$/.test(String(r)))
    )
  };

  function saveQuranFav() {
    Store.set('quranFavSurahs', Array.from(quranFav.surahs).sort((a, b) => a - b));
    Store.set('quranFavAyat', Array.from(quranFav.ayat));
  }

  function isSurahFav(n) {
    return quranFav.surahs.has(Number(n));
  }

  function isAyahFav(s, a) {
    return quranFav.ayat.has(Number(s) + ':' + Number(a));
  }

  function renderSurahFavButton() {
    const btn = $('#surahFavBtn');
    if (!btn) return;
    const on = isSurahFav(state.surah);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'إزالة السورة من المفضلة' : 'إضافة السورة إلى المفضلة');
    const cap = btn.querySelector('.btn-caption');
    if (cap) cap.textContent = on ? 'محفوظة' : 'مفضلة';
  }

  function toggleSurahFav() {
    const n = state.surah;
    if (quranFav.surahs.has(n)) quranFav.surahs.delete(n);
    else quranFav.surahs.add(n);
    saveQuranFav();
    renderSurahFavButton();
    renderCloudProfile();
    toast(quranFav.surahs.has(n) ? 'أُضيفت سورة ' + (SURAH_META[n - 1] || {}).name + ' إلى المفضلة' : 'أُزيلت السورة من المفضلة');
  }

  function renderTafsirFavButton() {
    const btn = $('#tafsirFavAyah');
    const v = state.tafsirView;
    if (!btn || !v) return;
    const on = isAyahFav(v.surah, v.ayah);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? 'الآية محفوظة — إزالة من المفضلة' : 'حفظ الآية في المفضلة';
  }

  function toggleAyahFav(s, a) {
    const ref = Number(s) + ':' + Number(a);
    if (quranFav.ayat.has(ref)) quranFav.ayat.delete(ref);
    else quranFav.ayat.add(ref);
    saveQuranFav();
    renderTafsirFavButton();
    renderCloudProfile();
    toast(quranFav.ayat.has(ref) ? 'أُضيفت الآية إلى المفضلة' : 'أُزيلت الآية من المفضلة');
  }

  /* علامات مرجعية متعددة وملاحظات شخصية على الآيات */
  const quranMarks = {
    bookmarks: (() => {
      const list = Store.get('bookmarks', null);
      if (Array.isArray(list)) {
        return list
          .filter((b) => b && Number(b.surah) >= 1 && Number(b.ayah) >= 1)
          .map((b) => ({ surah: Number(b.surah), ayah: Number(b.ayah), page: Number(b.page) || 0, at: Number(b.at) || Date.now() }))
          .slice(0, 50);
      }
      const legacy = Store.get('bookmark', null);
      return legacy && Number(legacy.surah) >= 1 && Number(legacy.ayah) >= 1
        ? [{ surah: Number(legacy.surah), ayah: Number(legacy.ayah), page: Number(legacy.page) || 0, at: Number(legacy.at) || Date.now() }]
        : [];
    })(),
    notes: (() => {
      const raw = Store.get('quranNotes', {});
      const out = {};
      if (raw && typeof raw === 'object') {
        Object.keys(raw).forEach((k) => {
          const n = raw[k];
          if (/^\d{1,3}:\d{1,3}$/.test(k) && n && typeof n.text === 'string' && n.text.trim()) {
            out[k] = { text: n.text.slice(0, 2000), updatedAt: Number(n.updatedAt) || Date.now() };
          }
        });
      }
      return out;
    })()
  };

  function ayahRefLabel(s, a) {
    return 'سورة ' + ((SURAH_META[s - 1] || {}).name || '') + ' — الآية ' + arNum(a);
  }

  function saveQuranMarks() {
    Store.set('bookmarks', quranMarks.bookmarks.slice(0, 50));
    Store.set('quranNotes', quranMarks.notes);
    Store.set('bookmark', quranMarks.bookmarks[0] || null);
  }

  function bmHas(s, a) {
    s = Number(s);
    a = Number(a);
    return quranMarks.bookmarks.some((b) => b.surah === s && b.ayah === a);
  }

  function bmAdd(s, a) {
    s = clamp(Number(s) || 1, 1, 114);
    a = Math.max(1, Number(a) || 1);
    const existing = quranMarks.bookmarks.find((b) => b.surah === s && b.ayah === a);
    if (existing) {
      existing.at = Date.now();
      if (!existing.page) existing.page = pageOfAyah(s, a);
    } else {
      quranMarks.bookmarks.unshift({ surah: s, ayah: a, page: pageOfAyah(s, a), at: Date.now() });
    }
    saveQuranMarks();
    paintQuranMarks();
    return !existing;
  }

  function bmRemove(s, a) {
    s = Number(s);
    a = Number(a);
    quranMarks.bookmarks = quranMarks.bookmarks.filter((b) => !(b.surah === s && b.ayah === a));
    saveQuranMarks();
    paintQuranMarks();
  }

  function bmToggle(s, a) {
    if (bmHas(s, a)) {
      bmRemove(s, a);
      return false;
    }
    bmAdd(s, a);
    return true;
  }

  function noteFor(s, a) {
    return quranMarks.notes[Number(s) + ':' + Number(a)] || null;
  }

  function saveQuranNote(s, a, text) {
    const key = Number(s) + ':' + Number(a);
    const clean = String(text || '').trim().slice(0, 2000);
    if (!clean) {
      delete quranMarks.notes[key];
    } else {
      quranMarks.notes[key] = { text: clean, updatedAt: Date.now() };
    }
    saveQuranMarks();
    paintQuranMarks();
  }

  function deleteQuranNote(s, a) {
    delete quranMarks.notes[Number(s) + ':' + Number(a)];
    saveQuranMarks();
    paintQuranMarks();
  }

  function quranMarksCount() {
    return quranMarks.bookmarks.length + Object.keys(quranMarks.notes).length;
  }

  function verseSnippet(s, a, max) {
    const t = window.QURAN_TEXT && window.QURAN_TEXT[s - 1] && window.QURAN_TEXT[s - 1][a - 1];
    if (!t) return '';
    const m = max || 140;
    return t.length > m ? t.slice(0, m) + '…' : t;
  }

  function markDate(ts) {
    try {
      return new Date(Number(ts) || Date.now()).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return '';
    }
  }

  /* ------------------------- مؤقت إيقاف الاستماع (الراديو والتلاوة) ------------------------- */
  function paintSleepLeft() {
    const left = state.sleepAt ? Math.max(0, Math.ceil((state.sleepAt - Date.now()) / 1000)) : 0;
    const txt = state.sleepAt && left > 0 ? 'يتوقف بعد ' + listenClock(left) : '';
    const a = $('#listenSleepLeft');
    if (a) a.textContent = txt;
    const b = $('#surahSleepLeft');
    if (b) b.textContent = txt;
    if (!state.sleepAt) {
      ['#listenSleep', '#surahSleep'].forEach((sel) => {
        const el = $(sel);
        if (el) el.value = '0';
      });
    }
  }

  function clearSleepTimer() {
    clearTimeout(state.sleepTimer);
    clearInterval(state.sleepTick);
    state.sleepTimer = null;
    state.sleepTick = null;
    state.sleepAt = 0;
    paintSleepLeft();
  }

  function fireSleepTimer() {
    clearTimeout(state.sleepTimer);
    clearInterval(state.sleepTick);
    state.sleepTimer = null;
    state.sleepTick = null;
    state.sleepAt = 0;
    if (radio) { try { radio.pause(); } catch (e) { /* تجاهل */ } }
    if (surahAudio) { try { surahAudio.pause(); } catch (e) { /* تجاهل */ } }
    if (ayahAudio) { try { ayahAudio.pause(); } catch (e) { /* تجاهل */ } }
    paintSleepLeft();
    toast('تم إيقاف البث حسب مؤقت النوم');
  }

  function setSleepTimer(mins) {
    clearTimeout(state.sleepTimer);
    clearInterval(state.sleepTick);
    state.sleepTimer = null;
    state.sleepTick = null;
    state.sleepAt = 0;
    if (mins > 0) {
      state.sleepAt = Date.now() + mins * 60000;
      state.sleepTimer = setTimeout(fireSleepTimer, mins * 60000);
      state.sleepTick = setInterval(paintSleepLeft, 1000);
    }
    paintSleepLeft();
  }

  function markSpanHtml(kind, s, a) {
    const bm = kind === 'bm';
    const label = bm ? 'علامة مرجعية' : 'ملاحظة شخصية';
    return '<span class="verse-mark ' + (bm ? 'verse-mark-bm' : 'verse-mark-note') + '" data-mark="' + (bm ? 'bm' : 'note') + '" data-s="' + s + '" data-a="' + a + '" title="' + label + '" aria-label="' + label + '">' +
      '<svg aria-hidden="true" focusable="false" class="icon"><use href="#' + (bm ? 'i-pin' : 'i-info') + '"></use></svg></span>';
  }

  function paintQuranMarks() {
    $$('#verses .verse').forEach((v) => {
      const s = Number(v.dataset.s);
      const a = Number(v.dataset.a);
      if (!s || !a) return;
      const wantBm = bmHas(s, a);
      const wantNote = !!noteFor(s, a);
      const bmEl = v.querySelector('.verse-mark-bm');
      const noteEl = v.querySelector('.verse-mark-note');
      if (wantBm && !bmEl) {
        const anchor = v.querySelector('.ayah-num');
        if (anchor) anchor.insertAdjacentHTML('afterend', markSpanHtml('bm', s, a));
      } else if (!wantBm && bmEl) bmEl.remove();
      if (wantNote && !noteEl) {
        const last = v.querySelector('.verse-mark-bm') || v.querySelector('.ayah-num');
        if (last) last.insertAdjacentHTML('afterend', markSpanHtml('note', s, a));
      } else if (!wantNote && noteEl) noteEl.remove();
    });
    paintTafsirMarksUI();
    paintPageBookmarksUI();
  }

  function paintPageBookmarksUI() {
    const latest = quranMarks.bookmarks[0] || null;
    const total = quranMarksCount();
    const go = $('#pageBookmarkGo');
    if (go) {
      go.hidden = !latest;
      if (latest) go.title = 'العودة إلى العلامة: سورة ' + ((SURAH_META[latest.surah - 1] || {}).name || '') + ' — الآية ' + arNum(latest.ayah);
    }
    const save = $('#pageBookmarkSave');
    if (save) {
      save.setAttribute('aria-pressed', quranMarks.bookmarks.length ? 'true' : 'false');
      save.title = quranMarks.bookmarks.length ? 'حفظ الموضع الحالي كعلامة مرجعية جديدة (لديك ' + arNum(quranMarks.bookmarks.length) + ' علامة)' : 'حفظ موضع القراءة الحالي كعلامة مرجعية';
    }
    const count = $('#pageBookmarksCount');
    if (count) count.textContent = total ? '(' + arNum(total) + ')' : '';
    const tcount = $('#tafsirMarksCount');
    if (tcount) tcount.textContent = total ? '(' + arNum(total) + ')' : '';
  }

  function paintTafsirMarksUI() {
    const v = state.tafsirView;
    const bmBtn = $('#tafsirBookmarkBtn');
    const noteBtn = $('#tafsirNoteBtn');
    const notePanel = $('#tafsirNotePanel');
    const noteText = $('#tafsirNoteText');
    const noteDel = $('#tafsirNoteDelete');
    const noteMsg = $('#tafsirNoteMsg');
    const note = v ? noteFor(v.surah, v.ayah) : null;
    if (bmBtn && v) {
      const on = bmHas(v.surah, v.ayah);
      bmBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      bmBtn.textContent = on ? 'إزالة العلامة المرجعية' : 'علامة مرجعية';
    }
    if (noteBtn) {
      noteBtn.setAttribute('aria-expanded', notePanel && !notePanel.hidden ? 'true' : 'false');
      noteBtn.textContent = note ? 'تعديل الملاحظة الشخصية' : 'ملاحظة شخصية';
    }
    if (notePanel && v) {
      const key = v.surah + ':' + v.ayah;
      if (notePanel.dataset.key !== key) {
        notePanel.dataset.key = key;
        if (noteText) noteText.value = note ? note.text : '';
        if (noteMsg) noteMsg.textContent = '';
      } else if (noteText && document.activeElement !== noteText && noteText.value.trim() !== (note ? note.text : '')) {
        noteText.value = note ? note.text : '';
      }
      if (noteDel) noteDel.hidden = !note;
    }
    paintPageBookmarksUI();
  }

  function renderMarksDialog() {
    const body = $('#marksBody');
    if (!body) return;
    const bms = quranMarks.bookmarks;
    const noteKeys = Object.keys(quranMarks.notes).sort(
      (x, y) => (quranMarks.notes[y].updatedAt || 0) - (quranMarks.notes[x].updatedAt || 0)
    );
    let html = '';
    html +=
      '<section class="marks-section" aria-label="العلامات المرجعية">' +
      '<h3 class="marks-section-title">العلامات المرجعية <span class="marks-count">' + arNum(bms.length) + '</span></h3>';
    if (!bms.length) {
      html += '<p class="marks-empty">لا توجد علامات مرجعية بعد. اضغط «علامة مرجعية» داخل نافذة التفسير أو «حفظ العلامة» في شريط الصفحة لحفظ موضع من المصحف.</p>';
    } else {
      html += '<ul class="marks-list">';
      bms.forEach((b) => {
        const snip = verseSnippet(b.surah, b.ayah, 120);
        html +=
          '<li class="mark-row">' +
          '<button type="button" class="mark-main" data-mark-open="1" data-s="' + b.surah + '" data-a="' + b.ayah + '" title="فتح الآية في نافذة التفسير">' +
          '<span class="mark-top"><span class="mark-kind mark-kind-bm"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-pin"></use></svg></span>' +
          '<strong class="mark-ref">' + esc(ayahRefLabel(b.surah, b.ayah)) + '</strong>' +
          '<span class="mark-date">' + esc(markDate(b.at)) + '</span></span>' +
          (snip ? '<span class="mark-snip">' + esc(snip) + '</span>' : '') +
          '</button>' +
          '<button type="button" class="mark-del" data-mark-del="bm" data-s="' + b.surah + '" data-a="' + b.ayah + '" aria-label="حذف العلامة المرجعية" title="حذف العلامة"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-trash"></use></svg></button>' +
          '</li>';
      });
      html += '</ul>';
    }
    html += '</section>';
    html +=
      '<section class="marks-section" aria-label="الملاحظات الشخصية">' +
      '<h3 class="marks-section-title">الملاحظات الشخصية <span class="marks-count">' + arNum(noteKeys.length) + '</span></h3>';
    if (!noteKeys.length) {
      html += '<p class="marks-empty">لا توجد ملاحظات شخصية بعد. افتح أي آية ثم اضغط «ملاحظة شخصية» لكتابة ملاحظتك عليها.</p>';
    } else {
      html += '<ul class="marks-list">';
      noteKeys.forEach((k) => {
        const parts = k.split(':');
        const s = Number(parts[0]);
        const a = Number(parts[1]);
        const n = quranMarks.notes[k];
        const txt = n.text.length > 180 ? n.text.slice(0, 180) + '…' : n.text;
        html +=
          '<li class="mark-row">' +
          '<button type="button" class="mark-main" data-mark-open="1" data-s="' + s + '" data-a="' + a + '" title="فتح الآية وتعديل الملاحظة">' +
          '<span class="mark-top"><span class="mark-kind mark-kind-note"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-info"></use></svg></span>' +
          '<strong class="mark-ref">' + esc(ayahRefLabel(s, a)) + '</strong>' +
          '<span class="mark-date">' + esc(markDate(n.updatedAt)) + '</span></span>' +
          '<span class="mark-snip mark-note-text">' + esc(txt) + '</span>' +
          '</button>' +
          '<button type="button" class="mark-del" data-mark-del="note" data-s="' + s + '" data-a="' + a + '" aria-label="حذف الملاحظة الشخصية" title="حذف الملاحظة"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-trash"></use></svg></button>' +
          '</li>';
      });
      html += '</ul>';
    }
    html += '</section>';
    body.innerHTML = html;
  }

  function openMarksDialog() {
    const dialog = $('#marksDialog');
    if (!dialog) return;
    renderMarksDialog();
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
  }

  let radio = null;
  let hls = null;
  let hlsLibPromise = null;
  const HLS_LIB_SRC = 'https://cdn.jsdelivr.net/npm/hls.js@1.6.15/dist/hls.light.min.js';
  let toastTimer = null;

  /* ------------------------- التنبيه ------------------------- */

  function toast(message, ms) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2800);
  }

  /* ------------------------- الثيم والقائمة ------------------------- */

  function applyAccent(value, save) {
    const accent = normalizeAccent(value);
    state.accent = accent;
    const root = document.documentElement;
    const light = LIGHT_THEMES.indexOf(root.dataset.theme) > -1;
    const rgb = hexToRgb(accent);
    const base = light ? accent : ensureMinLum(accent, 0.34);
    const strong = light ? ensureMaxLum(shade(accent, 0.2), 0.14) : ensureMinLum(tint(accent, 0.16), 0.45);
    const text = light ? ensureMaxLum(shade(accent, 0.35), 0.16) : ensureMinLum(accent, 0.42);
    const textStrong = light ? ensureMaxLum(shade(accent, 0.45), 0.11) : ensureMinLum(tint(accent, 0.2), 0.5);
    root.style.setProperty('--gold', base);
    root.style.setProperty('--gold-strong', strong);
    root.style.setProperty('--gold-text', text);
    root.style.setProperty('--gold-text-strong', textStrong);
    root.style.setProperty('--gold-soft', 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + (light ? 0.14 : 0.13) + ')');
    root.style.setProperty('--gold-line', 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + (light ? 0.28 : 0.2) + ')');
    root.style.setProperty('--accent-ink', accentInk(base));
    const colorInput = $('#accentColor');
    if (colorInput) colorInput.value = accent;
    $$('#accentSwatches .swatch').forEach((btn) => {
      const on = btn.dataset.accent === accent;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (save !== false) persistSetting('accent', accent);
  }

  function applyTheme(theme, save) {
    if (THEMES.indexOf(theme) === -1) theme = 'dark';
    document.documentElement.dataset.theme = theme;
    applyAccent(state.accent, false);
    if (save !== false) {
      persistSetting('theme', theme);
      Store.set(LIGHT_THEMES.indexOf(theme) > -1 ? 'lightTheme' : 'darkTheme', theme);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.dark);
    $$('input[name="siteTheme"]').forEach((radio) => {
      radio.checked = radio.value === theme;
    });
  }

  function savedThemeChoice(kind, fallback) {
    const v = Store.get(kind, fallback);
    return THEMES.indexOf(v) > -1 ? v : fallback;
  }

  function toggleLightDark() {
    const current = document.documentElement.dataset.theme || 'dark';
    const light = LIGHT_THEMES.indexOf(current) > -1;
    const target = light ? savedThemeChoice('darkTheme', 'dark') : savedThemeChoice('lightTheme', 'light');
    if (state.season && state.season.theme) Store.set('seasonOptOut', state.season.stamp);
    applyTheme(target);
  }

  function openAppearance() {
    const dialog = $('#appearanceDialog');
    if (!dialog) return;
    if (dialog.open) return;
    const currentTheme = document.documentElement.dataset.theme || 'dark';
    $$('input[name="siteTheme"]').forEach((radio) => {
      radio.checked = radio.value === currentTheme;
    });
    const font = $('#appearanceFont');
    if (font) font.value = state.quranFontFamily;
    applyAccent(state.accent, false);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function initTheme() {
    const saved = settingValue('theme', null);
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(saved || (prefersLight ? 'light' : 'dark'), false);
    applyAccent(state.accent, false);

    const btn = $('#themeToggle');
    if (btn) btn.addEventListener('click', openAppearance);
    const modeBtn = $('#modeToggle');
    if (modeBtn) modeBtn.addEventListener('click', toggleLightDark);

    $$('input[name="siteTheme"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        if (state.season && state.season.theme) Store.set('seasonOptOut', state.season.stamp);
        applyTheme(radio.value);
      });
    });

    const swatches = $('#accentSwatches');
    if (swatches) {
      swatches.addEventListener('click', (e) => {
        const sw = e.target.closest('.swatch');
        if (sw) {
          applyAccent(sw.dataset.accent);
          return;
        }
        if (e.target.closest('#accentReset')) applyAccent(DEFAULT_ACCENT);
      });
    }
    const color = $('#accentColor');
    if (color) {
      color.addEventListener('input', () => applyAccent(color.value, false));
      color.addEventListener('change', () => applyAccent(color.value));
    }
    const font = $('#appearanceFont');
    if (font) {
      font.addEventListener('change', () => {
        setQuranFontFamily(font.value);
        const main = $('#quranFontSelect');
        if (main) main.value = font.value;
      });
    }
    $$('[data-close-dialog]').forEach((el) => {
      el.addEventListener('click', () => {
        const dialog = el.closest('dialog');
        if (dialog) dialog.close();
      });
    });
  }

  /* ------------------------- المناسبات الإسلامية ------------------------- */

  const SEASONS = [
    { key: 'ramadan', theme: 'ramadan', month: 9, from: 1, to: 30,
      badge: 'رمضان كريم — تقبل الله صيامكم وقيامكم' },
    { key: 'eid-fitr', theme: 'eid', month: 10, from: 1, to: 3,
      badge: 'عيد الفطر المبارك — كل عام وأنتم بخير' },
    { key: 'hajj', theme: 'eid', month: 12, from: 1, to: 9,
      badge: 'العشر الأوائل من ذي الحجة — أكثروا من التكبير والذكر' },
    { key: 'eid-adha', theme: 'eid', month: 12, from: 10, to: 13,
      badge: 'عيد الأضحى المبارك — تقبل الله منا ومنكم' },
    { key: 'muharram', theme: '', month: 1, from: 1, to: 10,
      badge: 'عام هجري جديد مبارك — جعله الله عام خير وبركة' }
  ];

  function hijriNow() {
    try {
      const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        timeZone: (state && state.prayerTz) || TZ_FALLBACK
      });
      const parts = fmt.formatToParts(new Date());
      const pick = (type) => {
        const part = parts.find((p) => p.type === type);
        const n = parseInt(String((part && part.value) || '').replace(/\D/g, ''), 10);
        return Number.isFinite(n) ? n : 0;
      };
      const month = pick('month');
      const day = pick('day');
      const year = pick('year');
      return month && day && year ? { month, day, year } : null;
    } catch (e) {
      return null;
    }
  }

  function seasonNow() {
    const h = hijriNow();
    if (!h) return null;
    const s = SEASONS.find((x) => x.month === h.month && h.day >= x.from && h.day <= x.to);
    if (!s) return null;
    return { key: s.key, theme: s.theme, badge: s.badge, stamp: s.key + '-' + h.year };
  }

  function initSeason() {
    const s = seasonNow();
    state.season = s;
    const root = document.documentElement;
    const badge = $('#seasonBadge');
    if (!s) {
      root.removeAttribute('data-season');
      if (badge) badge.hidden = true;
      return;
    }
    root.dataset.season = s.key;
    if (badge) {
      badge.textContent = s.badge;
      badge.hidden = false;
    }
    if (s.theme && Store.get('seasonOptOut', null) !== s.stamp) {
      applyTheme(s.theme, false);
    }
  }

  function closeMenu() {
    document.body.classList.remove('nav-open');
    const btn = $('#menuToggle');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function initMenu() {
    const btn = $('#menuToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const open = document.body.classList.toggle('nav-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    $('#mainNav').addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', (e) => {
      if (document.body.classList.contains('nav-open') && !e.target.closest('.site-header')) {
        closeMenu();
      }
    });
  }

  /* ------------------------- التنقل ------------------------- */

  const PAGES = ['home', 'radio', 'quran', 'sunnah', 'prayer', 'azkar', 'ruqyah', 'tasbih', 'wird', 'dashboard', 'library', 'search', 'quiz', 'zakat', 'ramadan', 'challenges', 'content', 'more', 'account', 'profile', 'settings', 'admin', 'download'];

  let lastAnnouncedPage = '';

  function announcePage(page) {
    const box = $('#srAnnouncer');
    if (!box || page === lastAnnouncedPage) return;
    lastAnnouncedPage = page;
    const h1 = document.querySelector('.page[data-page="' + page + '"] h1');
    const label = (h1 && h1.textContent.trim()) || String(titles[page] || titles.home).split('|')[0].trim();
    box.textContent = 'القسم الحالي: ' + label;
  }

  const PRIVATE_ROBOTS_PAGES = ['admin', 'account', 'profile', 'settings'];

  function setRobotsMeta(page) {
    const meta = document.querySelector('meta[name="robots"]');
    if (!meta) return;
    meta.setAttribute('content', PRIVATE_ROBOTS_PAGES.indexOf(page) > -1 ? 'noindex, nofollow' : 'index, follow');
  }

  function showPage(page) {
    if (PAGES.indexOf(page) === -1) page = 'home';
    state.page = page;
    setRobotsMeta(page);
    $$('.page').forEach((p) => {
      p.hidden = p.dataset.page !== page;
    });
    $$('#mainNav a').forEach((a) => {
      const on = a.dataset.nav === page;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.title = titles[page] || titles.home;
    announcePage(page);
    closeMenu();
    window.scrollTo({ top: 0, behavior: 'auto' });
    observeReveals();

    if (page === 'quran') {
      if (radioSyncOn) {
        state.surah = clamp(radioSyncPos.surah, 1, SURAH_META.length);
        state.quranPageSurah = state.surah;
        state.quranPage = pageOfAyah(radioSyncPos.surah, radioSyncPos.ayah);
      }
      syncSurahHeader(state.surah);
      const list = $('#surahList');
      if (!list || list.dataset.q !== state.surahQuery || !list.children.length) renderSurahList();
      if (window.QURAN_TEXT) renderVerses();
      else ensureQuran().then(renderVerses).catch(() => {});
      if (radioSyncOn) {
        const el = document.querySelector('#verses .verse.is-reciting');
        if (el) el.scrollIntoView({ block: 'center' });
      }
    }
    if (page === 'home') {
      renderDashboard();
      ensurePrayer(false).then(renderDashboard).catch(() => {});
    }
    if (page === 'prayer') ensurePrayer(false);
    if (page === 'radio' && !window.QURAN_TEXT) ensureQuran().catch(() => {});
    if (page === 'radio') {
      if (radioViewDirty || !$('#stationsGrid') || !$('#stationsGrid').children.length) renderRadio();
      radioAutoplayOnOpen();
    }
    if (page === 'azkar') {
      const tabs = $('#azkarTabs');
      const box = $('#azkarList');
      const sig = state.azkarCat + '|' + (state.azkarFilter || 'all');
      renderAzkarSuggest();
      if (!tabs || tabs.dataset.cat !== sig) renderAzkarTabs();
      if (!box || box.dataset.cat !== sig || box.dataset.fav !== String(state.azkarFav.length)) {
        renderAzkarFilters();
        renderAzkar();
      }
    }
    if (page === 'ruqyah') {
      renderRuqyah();
      ensureRuqyahRecView();
    }
    if (page === 'sunnah') {
      initSunnah();
      sunnahHandleRoute();
    } else {
      SUNNAH.seq++;
    }
    if (page === 'tasbih') renderTasbih();
    if (page === 'wird') renderWird();
    if (page === 'dashboard') renderProgressPage();
    if (page === 'library') renderLibraryPage();
    if (page === 'search') searchOnShow();
    if (page === 'quiz') {
      ensureQuizRange();
      renderQuizPage();
    }
    if (page === 'zakat') renderZakat(true);
    if (page === 'ramadan') {
      renderRamadan();
      ensurePrayer(false).then(renderRamadan).catch(() => {});
    }
    if (page === 'account') {
      renderAccount();
      mountGoogleButton();
    }
    if (page === 'challenges') renderChallenges();
    if (page === 'content') renderContentPage();
    if (page === 'profile') renderCloudProfile();
    if (page === 'settings') renderCloudSettings();
    if (page === 'download') refreshInstallHint();
    if (page === 'admin') renderAdmin();
    trackPageView(page);
    if (page !== 'quran' && !surahAudio.paused) surahAudio.pause();
    if (page !== 'ruqyah' && ruqyahPlaying) ruqyahStop();
    if (page !== 'ruqyah' && ruqyahRecCurrent) ruqyahRecStop();
    if (page !== 'quran' && !(radioSyncOn && page === 'radio')) stopAyahPlayback();
    if (page !== 'quran' && listenMode) exitListenMode();
    if (page !== 'quran' && hifzActive) exitHifzMode(true);
    if (page !== 'quran' && tadabburActive) exitTadabburMode(true);
    if (page !== 'radio' && page !== 'quran' && radioSyncOn) radioSyncStop();
    if (page !== 'quiz' && quizSession.mode) quizReset();
  }

  function cleanHomeUrl() {
    const path = location.pathname.replace(/\/index\.html$/i, '/');
    if (!location.hash && location.pathname === path) return;
    try {
      history.replaceState(null, '', path + location.search);
    } catch (e) {
      /* تجاهل */
    }
  }

  function router() {
    const raw = location.hash || '';
    const hash = decodeURIComponent(raw.replace(/^#/, ''));
    if (hash === 'main') {
      const main = $('#main');
      if (main) {
        main.focus({ preventScroll: true });
        main.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    const base = hash.split('/')[0];
    const page = PAGES.indexOf(base) > -1 ? base : 'home';
    if (!raw || page === 'home') cleanHomeUrl();
    const qm = page === 'quran' ? /^quran\/(\d{1,3})\/(\d{1,3})$/.exec(hash) : null;
    showPage(page);
    if (qm) setTimeout(() => jumpToAyah(Number(qm[1]), Number(qm[2])), 80);
  }

  function initRouter() {
    window.addEventListener('hashchange', router);
    const main = $('#main');
    if (main) main.setAttribute('tabindex', '-1');
    const skip = $('.skip-link');
    if (skip) {
      skip.addEventListener('click', (e) => {
        e.preventDefault();
        if (main) {
          main.focus({ preventScroll: true });
          main.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  function observeReveals() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach((el) => el.classList.add('in'));
      return;
    }
    if (state.revealObserver) {
      $$('.reveal:not(.in)').forEach((el) => state.revealObserver.observe(el));
      return;
    }
    state.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            state.revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
    );
    $$('.reveal:not(.in)').forEach((el) => {
      const top = el.getBoundingClientRect().top;
      if (top < window.innerHeight) {
        el.classList.add('in', 'reveal-instant');
        return;
      }
      state.revealObserver.observe(el);
    });
  }

  /* ------------------------- الإذاعات ------------------------- */

  const FILTERS = ['الكل', 'المفضلة', 'آخر استماع', 'مصر', 'قراء', 'روايات', 'إسلامية'];
  const RADIO_RECENT_MAX = 12;
  const RADIO_COUNTRIES = ['مصر', 'السعودية'];
  const stationHealth = new Map();
  let stationsLoadPromise = null;
  let radioViewDirty = true;

  function radioRecentList() {
    const raw = Store.get('radioRecent', []);
    return Array.isArray(raw) ? raw.filter((r) => r && typeof r.url === 'string').slice(0, RADIO_RECENT_MAX) : [];
  }

  function recentStations() {
    const out = [];
    radioRecentList().forEach((r) => {
      const st = STATIONS.find((s) => s.url === r.url);
      if (st) out.push(st);
    });
    return out;
  }

  function rememberStation(st) {
    if (!st || !st.url) return;
    const list = radioRecentList().filter((r) => r.url !== st.url);
    list.unshift({ url: st.url, at: Date.now() });
    Store.set('radioRecent', list.slice(0, RADIO_RECENT_MAX));
    renderRadioTabs();
    if (state.page === 'radio' && state.stationFilter === 'آخر استماع') renderRadio();
  }

  function stationRiwayah(s) {
    if (!s) return '';
    if (s.riwayah) return s.riwayah;
    const m = String(s.name || '').match(/(?:رواية|قراءة)\s+(.+)$/);
    return m ? m[1].replace(/\s+من طريق.+$/, '').trim() : '';
  }

  function stationTags(s) {
    const tags = [];
    if (s && s.sub === 'مجوّد') tags.push('style:مجوّد');
    const rw = stationRiwayah(s);
    if (rw) tags.push('riwayah:' + rw);
    if (s && s.country) tags.push('country:' + s.country);
    return tags;
  }

  function radioTagGroups() {
    const styles = [];
    const riwayat = [];
    const countries = [];
    STATIONS.forEach((s) => {
      if (s.sub === 'مجوّد' && styles.indexOf('مجوّد') === -1) styles.push('مجوّد');
      const rw = stationRiwayah(s);
      if (rw && riwayat.indexOf(rw) === -1) riwayat.push(rw);
      if (s.country && RADIO_COUNTRIES.indexOf(s.country) > -1 && countries.indexOf(s.country) === -1) countries.push(s.country);
    });
    const groups = [];
    if (styles.length) groups.push({ key: 'style', label: 'الأداء', items: styles.map((v) => ({ value: 'style:' + v, label: v })) });
    if (riwayat.length) groups.push({ key: 'riwayah', label: 'الرواية', items: riwayat.map((v) => ({ value: 'riwayah:' + v, label: v })) });
    if (countries.length) groups.push({ key: 'country', label: 'الدولة', items: countries.map((v) => ({ value: 'country:' + v, label: v })) });
    return groups;
  }

  /* المحتوى الإسلامي والإذاعات وتصنيفات الأحاديث التي تنشرها لوحة الإدارة (Supabase).
     القراءة العامة لا تُرجع إلا المنشور/المفعّل، وتعطّل الميزة بهدوء عند غياب الإعداد. */
  const CONTENT_SECTIONS = {
    fiqh: 'الفقه وأحكام العبادات',
    aqeedah: 'العقيدة',
    names: 'أسماء الله الحسنى',
    seerah: 'السيرة النبوية',
    library: 'المكتبة الإسلامية'
  };
  const ADMIN_EXTRAS = { promise: null, loaded: false, content: [], radios: [], hadithCats: [] };

  function siteContentRest(path) {
    const cfg = syncConfig();
    if (!cfg) return Promise.resolve([]);
    return fetch(cfg.url + '/rest/v1/' + path, {
      headers: { apikey: cfg.key, Accept: 'application/json' },
      cache: 'no-store'
    })
      .then((res) => (res && res.ok ? res.json() : []))
      .then((data) => (Array.isArray(data) ? data : []))
      .catch(() => []);
  }

  function resetAdminExtras() {
    ADMIN_EXTRAS.promise = null;
    ADMIN_EXTRAS.loaded = false;
  }

  function extraStationObjects() {
    const allowed = ['مصر', 'قراء', 'روايات', 'إسلامية'];
    return (ADMIN_EXTRAS.radios || []).map((r) => {
      const catText = String(r.category || '').trim();
      return {
        name: r.name,
        url: r.url,
        cats: allowed.filter((f) => catText.indexOf(f) > -1),
        sub: catText || 'إذاعة مضافة من لوحة الإدارة'
      };
    });
  }

  function loadAdminExtras() {
    if (ADMIN_EXTRAS.promise) return ADMIN_EXTRAS.promise;
    ADMIN_EXTRAS.promise = Promise.all([
      siteContentRest('admin_content?select=id,section,title,body,source,sort_order&published=eq.true&order=section.asc,sort_order.asc,id.asc'),
      siteContentRest('admin_radios?select=name,url,category,sort_order&enabled=eq.true&order=sort_order.asc,id.asc'),
      siteContentRest('admin_hadith_categories?select=label,keywords,sort_order&enabled=eq.true&order=sort_order.asc,id.asc')
    ]).then(([content, radios, cats]) => {
      ADMIN_EXTRAS.content = content;
      ADMIN_EXTRAS.radios = radios;
      ADMIN_EXTRAS.hadithCats = cats;
      ADMIN_EXTRAS.loaded = true;
      if (ADMIN_EXTRAS.radios.length && Array.isArray(window.STATIONS) && window.STATIONS.length) {
        applyStationList(window.STATIONS);
        renderRadioTabs();
        renderRadio();
        renderHomeFeatured();
      }
      if (state.page === 'content') renderContentPage();
      if (state.page === 'library') renderLibraryPage();
      if (SUNNAH.booted) sunnahRenderTopics();
      return ADMIN_EXTRAS;
    });
    return ADMIN_EXTRAS.promise;
  }

  function contentSectionFromHash() {
    const sub = decodeURIComponent((location.hash || '').replace(/^#/, '')).split('/')[1] || '';
    return CONTENT_SECTIONS[sub] ? sub : null;
  }

  function renderContentPage() {
    const tabs = $('#contentTabs');
    const box = $('#contentList');
    if (!tabs || !box) return;
    const sec = contentSectionFromHash() || (CONTENT_SECTIONS[state.contentSection] ? state.contentSection : 'fiqh');
    state.contentSection = sec;
    tabs.innerHTML = Object.keys(CONTENT_SECTIONS).map((k) =>
      '<button class="tab' + (k === sec ? ' active' : '') + '" type="button" role="tab" aria-selected="' + (k === sec ? 'true' : 'false') + '" data-content-sec="' + k + '">' +
        esc(CONTENT_SECTIONS[k]) +
      '</button>'
    ).join('');
    if (!syncConfig()) {
      box.innerHTML = '<div class="card content-empty"><strong>المحتوى الإسلامي غير مفعّل على هذا النشر.</strong><p>يتطلب ربط مشروع Supabase في إعدادات الموقع، وبقية الأقسام تعمل دون حساب.</p></div>';
      return;
    }
    if (!ADMIN_EXTRAS.loaded) {
      box.innerHTML = '<p class="panel-hint">جارٍ تحميل المحتوى…</p>';
      loadAdminExtras().then(() => { if (state.page === 'content') renderContentPage(); });
      return;
    }
    const items = ADMIN_EXTRAS.content.filter((c) => c.section === sec);
    if (!items.length) {
      box.innerHTML = '<div class="card content-empty"><strong>لا يوجد محتوى منشور في قسم «' + esc(CONTENT_SECTIONS[sec]) + '» بعد.</strong><p>ينشر فريق التحرير هنا المواد التي تم التحقق من مصادرها مع ذكر المصدر مع كل مادة، ولا يُعرض نص أو حكم بلا مرجع موثّق.</p></div>';
      return;
    }
    box.innerHTML = items.map((c) =>
      '<article class="card content-item">' +
        '<h2>' + esc(c.title) + '</h2>' +
        '<p class="content-body">' + esc(c.body) + '</p>' +
        (c.source ? '<p class="source-note">المصدر: ' + esc(c.source) + '</p>' : '') +
      '</article>'
    ).join('');
  }

  function initContentPage() {
    const tabs = $('#contentTabs');
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-content-sec]');
        if (!btn) return;
        const sec = btn.getAttribute('data-content-sec');
        if (!CONTENT_SECTIONS[sec]) return;
        state.contentSection = sec;
        try { history.replaceState(null, '', location.pathname + location.search + '#content/' + sec); } catch (err) { /* تجاهل */ }
        renderContentPage();
      });
    }
    loadAdminExtras();
  }

  function sanitizeStations(raw) {
    const list = Array.isArray(raw)
      ? raw.filter((s) => s && typeof s.name === 'string' && s.name.trim() && typeof s.url === 'string' && s.url.trim())
      : [];
    const seen = new Set();
    return list.filter((s) => {
      if (seen.has(s.url)) return false;
      seen.add(s.url);
      if (!Array.isArray(s.cats)) s.cats = [];
      return true;
    });
  }

  function updateStationCounts() {
    const n = STATIONS.length ? arNum(STATIONS.length) : '—';
    ['#radioCount', '#statStations', '#statStationsHero'].forEach((sel) => {
      const el = $(sel);
      if (el) el.textContent = n;
    });
    const more = $('#moreStationsCount');
    if (more) more.textContent = STATIONS.length ? n + ' إذاعة قرآنية مباشرة' : 'تعذر تحميل القائمة';
  }

  function applyStationList(raw) {
    const base = Array.isArray(raw) ? raw.slice() : [];
    STATIONS = sanitizeStations(base.concat(extraStationObjects()));
    CAIRO = STATIONS.find((s) => s.eg && s.name.indexOf('القاهرة') > -1) || STATIONS[0] || null;
    STATIONS.forEach((s) => {
      if (!/^https:\/\//i.test(s.url)) stationHealth.set(s.url, 'bad');
    });
    updateStationCounts();
    fillRadioReciterPick();
  }

  function fillRadioReciterPick() {
    const sel = $('#radioReciterPick');
    if (!sel) return;
    const list = STATIONS.filter((s) => (s.cats || []).indexOf('قراء') > -1 || (s.cats || []).indexOf('روايات') > -1);
    let html = '<option value="">كل القراء والروايات</option>' +
      '<option value="__qurra__">القرّاء فقط</option>' +
      '<option value="__riwayat__">الروايات فقط</option>';
    html += list.map((s) => '<option value="' + esc(s.url) + '">' + esc(s.name) + '</option>').join('');
    sel.innerHTML = html;
    const valid = state.stationReciter === '' || state.stationReciter === '__qurra__' || state.stationReciter === '__riwayat__' || list.some((s) => s.url === state.stationReciter);
    if (!valid) state.stationReciter = '';
    sel.value = state.stationReciter;
  }

  function setRadioStatus(kind, message, withRetry) {
    [$('#radioStatus'), $('#homeRadioStatus')].filter(Boolean).forEach((el) => {
      if (!message) {
        el.hidden = true;
        el.innerHTML = '';
        el.removeAttribute('data-kind');
        return;
      }
      el.hidden = false;
      el.dataset.kind = kind;
      el.innerHTML =
        (kind === 'loading' ? '<span class="radio-spinner" aria-hidden="true"></span>' : '') +
        '<span>' + esc(message) + '</span>' +
        (withRetry ? '<button class="text-btn" type="button" data-retry-stations>إعادة المحاولة</button>' : '');
    });
  }

  function loadStationsScript(attempt) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        script.remove();
        fn(value);
      };
      const timer = setTimeout(() => finish(reject, new Error('timeout')), 7000);
      script.src = new URL('js/data/stations.js', document.baseURI).href + '?retry=' + Date.now() + '-' + attempt;
      script.async = true;
      script.onload = () => finish(resolve);
      script.onerror = () => finish(reject, new Error('network'));
      document.head.appendChild(script);
    });
  }

  function ensureStations() {
    if (STATIONS.length) return Promise.resolve(STATIONS);
    if (stationsLoadPromise) return stationsLoadPromise;
    setRadioStatus('loading', 'جارٍ تحميل قائمة الإذاعات…');
    stationsLoadPromise = (async () => {
      let lastError = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        if (attempt > 1) {
          setRadioStatus('loading', 'تعذر الاتصال — إعادة المحاولة (' + arNum(attempt) + '/' + arNum(3) + ')…');
          await new Promise((r) => setTimeout(r, attempt === 2 ? 900 : 1600));
        }
        try {
          await loadStationsScript(attempt);
          applyStationList(window.STATIONS);
          if (!STATIONS.length) throw new Error('empty');
          setRadioStatus('ok', '');
          renderRadioTabs();
          renderRadio();
          renderHomeFeatured();
          if (state.page === 'radio') radioAutoplayOnOpen(true);
          return STATIONS;
        } catch (e) {
          lastError = e;
        }
      }
      renderRadioTabs();
      renderRadio();
      setRadioStatus('error', 'تعذر تحميل قائمة الإذاعات. تحقق من اتصالك بالإنترنت ثم أعد المحاولة.', true);
      throw lastError || new Error('stations');
    })().finally(() => {
      stationsLoadPromise = null;
    });
    return stationsLoadPromise;
  }

  function stationLabel(url) {
    const health = stationHealth.get(url);
    if (health === 'bad') return 'غير متاحة الآن — اضغط لإعادة المحاولة';
    if (health === 'checking') return 'جارٍ الاتصال…';
    return 'اضغط للتشغيل';
  }

  function updateStationHealthUI(url) {
    const health = stationHealth.get(url);
    $$('.station-card').forEach((card) => {
      if (card.dataset.url !== url) return;
      card.classList.toggle('is-unavailable', health === 'bad');
      const label = card.querySelector('.play-label');
      if (label) label.textContent = stationLabel(url);
    });
  }

  function setStationHealth(url, health) {
    if (!url) return;
    if (!health) stationHealth.delete(url);
    else stationHealth.set(url, health);
    updateStationHealthUI(url);
  }

  function stationInitial(name) {
    let n = String(name || '').replace(/^(إذاعة|راديو)\s+/, '').replace(/^ال/, '').trim();
    return n.charAt(0) || 'ق';
  }

  function toneFor(name) {
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    return sum % 6;
  }

  function stationCardHTML(st) {
    const fav = favorites.has(st.url);
    const sub = st.sub || (st.cats || []).join(' • ');
    const unavailable = stationHealth.get(st.url) === 'bad';
    return (
      '<div class="station-card' + (unavailable ? ' is-unavailable' : '') + '" data-url="' + esc(st.url) + '" data-name="' + esc(st.name) + '">' +
        '<span class="station-icon tone-' + toneFor(st.name) + '" aria-hidden="true">' + esc(stationInitial(st.name)) + '</span>' +
        '<div class="station-body">' +
          '<h3>' + esc(st.name) + '</h3>' +
          '<span>' + esc(sub) + '</span>' +
          '<span class="station-state">' +
            '<span class="play-label">' + esc(stationLabel(st.url)) + '</span>' +
            '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '</span>' +
        '</div>' +
        '<button class="station-play" type="button" aria-label="تشغيل ' + esc(st.name) + '">' +
          '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-play"></use></svg>' +
        '</button>' +
        '<button class="card-fav' + (fav ? ' is-fav' : '') + '" type="button" aria-label="إضافة ' + esc(st.name) + ' إلى المفضلة" aria-pressed="' + fav + '">' +
          '<svg aria-hidden="true" focusable="false" class="icon heart-outline"><use href="#i-heart"></use></svg>' +
          '<svg aria-hidden="true" focusable="false" class="icon heart-fill"><use href="#i-heart-fill"></use></svg>' +
        '</button>' +
      '</div>'
    );
  }

  function baseFilteredStations() {
    const f = state.stationFilter;
    let list = STATIONS.slice();
    if (f === 'المفضلة') list = list.filter((s) => favorites.has(s.url));
    else if (f === 'آخر استماع') list = recentStations();
    else if (f !== 'الكل') list = list.filter((s) => (s.cats || []).indexOf(f) > -1);
    return list;
  }

  function hasActiveRadioFilters() {
    return !!(state.stationTag || state.stationReciter || state.stationQuery.trim());
  }

  function filteredStations() {
    const q = norm(state.stationQuery).replace(/\s+/g, '');
    let list = baseFilteredStations();
    if (state.stationTag) list = list.filter((s) => stationTags(s).indexOf(state.stationTag) > -1);
    if (state.stationReciter === '__riwayat__') list = list.filter((s) => (s.cats || []).indexOf('روايات') > -1);
    else if (state.stationReciter === '__qurra__') list = list.filter((s) => (s.cats || []).indexOf('قراء') > -1);
    else if (state.stationReciter) list = list.filter((s) => s.url === state.stationReciter);
    if (q) {
      list = list.filter((s) =>
        norm(s.name + ' ' + (s.sub || '') + ' ' + (s.cats || []).join(' ') + ' ' + (s.riwayah || '') + ' ' + (s.country || ''))
          .replace(/\s+/g, '').indexOf(q) > -1
      );
    }
    return list;
  }

  function renderRadioTags() {
    const box = $('#radioTags');
    if (!box) return;
    const base = baseFilteredStations();
    const groups = radioTagGroups();
    let html = groups.map((g) => {
      const chips = g.items.map((it) => {
        const count = base.filter((s) => stationTags(s).indexOf(it.value) > -1).length;
        const active = state.stationTag === it.value;
        return '<button class="radio-tag' + (active ? ' is-active' : '') + '" type="button" data-rtag="' + esc(it.value) + '" aria-pressed="' + active + '">' +
          esc(it.label) + '<b>' + arNum(count) + '</b></button>';
      }).join('');
      return '<div class="radio-tag-group"><span class="radio-tag-label">' + esc(g.label) + '</span>' + chips + '</div>';
    }).join('');
    if (state.stationTag) {
      html += '<button class="radio-tag radio-tag-clear" type="button" data-rtag="">إلغاء التصفية ✕</button>';
    }
    box.innerHTML = html;
    box.hidden = !groups.length;
  }

  function renderRadioTabs() {
    const tabs = $('#radioTabs');
    if (!tabs) return;
    tabs.innerHTML = FILTERS.map((f) => {
      let count = STATIONS.length;
      if (f === 'المفضلة') count = STATIONS.filter((s) => favorites.has(s.url)).length;
      else if (f === 'آخر استماع') count = recentStations().length;
      else if (f !== 'الكل') count = STATIONS.filter((s) => (s.cats || []).indexOf(f) > -1).length;
      const active = state.stationFilter === f;
      return (
        '<button class="tab' + (active ? ' active' : '') + '" type="button" data-cat="' + esc(f) + '" role="tab" aria-selected="' + active + '" aria-controls="stationsGrid" tabindex="' + (active ? 0 : -1) + '">' +
          esc(f) + '<span class="count">' + arNum(count) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderRadio() {
    const grid = $('#stationsGrid');
    if (!grid) return;
    if (state.page !== 'radio') {
      radioViewDirty = true;
      return;
    }
    radioViewDirty = false;
    const list = filteredStations();
    grid.innerHTML = list.map(stationCardHTML).join('');
    const empty = $('#radioEmpty');
    if (empty) {
      const show = list.length === 0 && STATIONS.length > 0;
      empty.hidden = !show;
      if (show) {
        const h3 = empty.querySelector('h3');
        const p = empty.querySelector('p');
        if (state.stationFilter === 'المفضلة' && !hasActiveRadioFilters()) {
          if (h3) h3.textContent = 'لا توجد إذاعات في المفضلة بعد';
          if (p) p.textContent = 'اضغط على رمز القلب في أي إذاعة لإضافتها هنا.';
        } else if (state.stationFilter === 'آخر استماع' && !hasActiveRadioFilters()) {
          if (h3) h3.textContent = 'لم تستمع إلى إذاعة بعد';
          if (p) p.textContent = 'شغّل أي إذاعة وسنحفظها هنا لتعود إليها بسرعة.';
        } else {
          if (h3) h3.textContent = 'لا توجد نتائج';
          if (p) p.textContent = 'جرّب اسمًا آخر أو اختر تصنيفًا مختلفًا.';
        }
      }
    }
    const clearBtn = $('#radioClearFilters');
    if (clearBtn) clearBtn.hidden = !hasActiveRadioFilters();
    const note = $('#radioNote');
    if (note) {
      if (!list.length) note.textContent = '';
      else if (state.stationFilter === 'آخر استماع') note.textContent = 'آخر الإذاعات التي استمعت إليها — ' + arNum(list.length) + ' إذاعة';
      else note.textContent = 'اضغط على أي إذاعة للتشغيل — ' + arNum(list.length) + ' إذاعة معروضة';
    }
    const count = $('#radioCount');
    if (count) count.textContent = arNum(STATIONS.length);
    renderRadioTags();
    updatePlaybackUI();
  }

  function renderHomeFeatured() {
    const box = $('#homeFeatured');
    if (!box) return;
    let list = STATIONS.filter((s) => s.featured);
    if (list.length < 4) {
      const rest = STATIONS.filter((s) => list.indexOf(s) === -1).slice(0, 4 - list.length);
      list = list.concat(rest);
    }
    box.innerHTML = list.slice(0, 4).map(stationCardHTML).join('');
    updatePlaybackUI();
  }

  function bindStationBox(box) {
    if (!box) return;
    box.addEventListener('click', (e) => {
      const fav = e.target.closest('.card-fav');
      if (fav) {
        const card = fav.closest('.station-card');
        if (card) toggleFavorite(card.dataset.url);
        return;
      }
      const card = e.target.closest('.station-card');
      if (card) toggleStationByUrl(card.dataset.url);
    });
  }

  function toggleFavorite(url) {
    if (!url) return;
    if (favorites.has(url)) {
      favorites.delete(url);
      toast('أُزيلت الإذاعة من المفضلة');
    } else {
      favorites.add(url);
      toast('أُضيفت الإذاعة إلى المفضلة');
    }
    const list = Array.from(favorites);
    if (activeProfileId()) updateActiveProfile((p) => { p.favs = list; });
    else Store.set('favs', list);
    renderRadioTabs();
    renderRadio();
    renderHomeFeatured();
  }

  function tabKeyNav(list, onActivate, focusSel) {
    if (!list) return;
    list.addEventListener('keydown', (e) => {
      const tabs = $$('.tab', list);
      const i = tabs.indexOf(document.activeElement);
      if (i === -1) return;
      let next = null;
      if (e.key === 'ArrowLeft') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowRight') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      next.focus();
      onActivate(next);
      const act = focusSel ? $(focusSel, list) : next;
      if (act && act !== next) act.focus();
    });
  }

  function initRadio() {
    applyStationList(window.STATIONS);
    renderRadioTabs();
    renderRadio();
    renderHomeFeatured();
    bindStationBox($('#stationsGrid'));
    bindStationBox($('#homeFeatured'));

    const tabs = $('#radioTabs');
    const pick = $('#radioReciterPick');
    const applyTab = (btn) => {
      state.stationFilter = btn.dataset.cat;
      state.stationTag = '';
      state.stationReciter = '';
      if (pick) pick.value = '';
      renderRadioTabs();
      renderRadio();
    };
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab');
        if (!btn) return;
        applyTab(btn);
      });
      tabKeyNav(tabs, applyTab, '.tab.active');
    }
    if (pick) {
      pick.addEventListener('change', () => {
        state.stationReciter = pick.value || '';
        if (state.stationReciter) {
          state.stationFilter = 'الكل';
          state.stationTag = '';
          renderRadioTabs();
        }
        renderRadio();
      });
    }
    const tags = $('#radioTags');
    if (tags) {
      tags.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rtag]');
        if (!btn) return;
        const val = btn.dataset.rtag || '';
        state.stationTag = val && state.stationTag !== val ? val : '';
        renderRadio();
      });
    }
    const clear = $('#radioClearFilters');
    if (clear) {
      clear.addEventListener('click', () => {
        state.stationQuery = '';
        state.stationTag = '';
        state.stationReciter = '';
        const searchEl = $('#radioSearch');
        if (searchEl) searchEl.value = '';
        if (pick) pick.value = '';
        renderRadio();
      });
    }
    const search = $('#radioSearch');
    if (search) {
      search.addEventListener('input', () => {
        state.stationQuery = search.value;
        renderRadio();
      });
    }
    ['#radioStatus', '#homeRadioStatus'].forEach((sel) => {
      const status = $(sel);
      if (!status) return;
      status.addEventListener('click', (e) => {
        if (e.target.closest('[data-retry-stations]')) ensureStations().catch(() => {});
      });
    });
    if (STATIONS.length) setRadioStatus('ok', '');
    else ensureStations().catch(() => {});
  }

  /* ------------------------- مشغل الإذاعات ------------------------- */

  function isHlsUrl(url) {
    return /\.m3u8(?:[?#]|$)/i.test(String(url || ''));
  }

  function shouldUseHlsJs() {
    const ua = navigator.userAgent;
    const ios = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const safari = ios || (/Safari\//.test(ua) && !/(Chrome|CriOS|Chromium|Edg|OPR|Firefox|FxiOS)\//.test(ua));
    return !safari && !!(window.MediaSource || window.ManagedMediaSource);
  }

  function loadHlsLib() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (hlsLibPromise) return hlsLibPromise;
    hlsLibPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        script.remove();
        fn(value);
      };
      const timer = setTimeout(() => finish(reject, new Error('timeout')), 12000);
      script.src = HLS_LIB_SRC;
      script.async = true;
      script.onload = () => finish(window.Hls ? resolve : reject, window.Hls || new Error('hls'));
      script.onerror = () => finish(reject, new Error('network'));
      document.head.appendChild(script);
    }).catch((e) => {
      hlsLibPromise = null;
      throw e;
    });
    return hlsLibPromise;
  }

  function stopHls() {
    if (!hls) return;
    const inst = hls;
    hls = null;
    try {
      inst.destroy();
    } catch (e) {
      /* تجاهل */
    }
  }

  function clearRadioSource() {
    stopHls();
    if (!radio) return;
    try {
      radio.pause();
      radio.removeAttribute('src');
      radio.load();
    } catch (e) {
      /* تجاهل */
    }
  }

  function setPlayerSubText(text) {
    const sub = $('#playerSub');
    if (!sub) return;
    if (text) {
      if (!sub.dataset.base) sub.dataset.base = sub.textContent || '';
      sub.textContent = text;
    } else if (sub.dataset.base) {
      sub.textContent = sub.dataset.base;
      delete sub.dataset.base;
    }
  }

  function setRadioBuffering(on, text) {
    const bar = $('#playerBar');
    if (bar) bar.classList.toggle('is-buffering', !!on);
    setPlayerSubText(on ? (text || 'جارٍ استعادة البث…') : '');
  }

  function clearRadioReconnect() {
    clearTimeout(state.radioReconnectTimer);
    clearTimeout(state.radioBufferingTimer);
    state.radioReconnectTimer = null;
    state.radioBufferingTimer = null;
    state.radioReconnect = 0;
  }

  function recoverRadio(st, session, finalMessage) {
    if (!st || session !== state.radioSession) return;
    if (state.radioResumeOnOnline) return;
    const canRetry = state.radioStartedPlaying && navigator.onLine !== false && state.radioReconnect < 2;
    if (!canRetry) {
      failStation(st, finalMessage);
      return;
    }
    state.radioReconnect++;
    const n = state.radioReconnect;
    setStationHealth(st.url, 'checking');
    state.loading = true;
    setRadioBuffering(true, 'انقطع البث — جارٍ إعادة الاتصال (' + arNum(n) + '/' + arNum(2) + ')…');
    updatePlaybackUI();
    if (n === 1) toast('انقطع البث — جارٍ إعادة الاتصال تلقائيًا…', 4000);
    clearTimeout(state.radioReconnectTimer);
    clearTimeout(state.loadTimeout);
    state.radioReconnectTimer = setTimeout(() => reconnectRadio(st, session), n === 1 ? 1500 : 3000);
  }

  function reconnectRadio(st, session) {
    if (session !== state.radioSession || !st || !radio) return;
    if (radioSyncOn || listenMode || state.radioResumeOnOnline) return;
    if (navigator.onLine === false) {
      failStation(st, 'انقطع الاتصال بالإنترنت — تعذر استئناف «' + st.name + '»');
      return;
    }
    try {
      stopHls();
      if (isHlsUrl(st.url) && shouldUseHlsJs()) {
        playRadioSource(st, session, true);
      } else {
        radio.src = st.url + (st.url.indexOf('?') > -1 ? '&' : '?') + 'r=' + Date.now();
        radio.load();
        playCurrent(st, session, true);
      }
      clearTimeout(state.loadTimeout);
      state.loadTimeout = setTimeout(() => {
        if (session !== state.radioSession) return;
        if (state.currentStation && state.loading) {
          recoverRadio(state.currentStation, session, 'انتهت مهلة الاتصال بالبث — تحقق من الاتصال ثم أعد المحاولة');
        }
      }, 20000);
    } catch (e) {
      recoverRadio(st, session, 'تعذر استئناف «' + st.name + '» — جرّب إذاعة أخرى');
    }
  }

  function failStation(st, message) {
    if (!st) return;
    const wasBad = stationHealth.get(st.url) === 'bad';
    setStationHealth(st.url, 'bad');
    state.loading = false;
    state.radioStartedPlaying = false;
    state.radioResumeOnOnline = false;
    clearRadioReconnect();
    clearTimeout(state.loadTimeout);
    setRadioBuffering(false);
    stopHls();
    try {
      if (radio && !radio.paused) radio.pause();
    } catch (e) {
      /* تجاهل */
    }
    updatePlaybackUI();
    if (!wasBad) toast(message || 'تعذر تشغيل «' + st.name + '» — جرّب إذاعة أخرى');
  }

  function playCurrent(st, session, follow) {
    if (session !== state.radioSession) return;
    const p = radio.play();
    if (p && p.catch) {
      p.catch((err) => {
        if (err && err.name === 'AbortError') return;
        if (session !== state.radioSession) return;
        state.loading = false;
        updatePlaybackUI();
        if (err && err.name === 'NotAllowedError') {
          setStationHealth(st.url, null);
          toast('المتصفح منع التشغيل التلقائي — اضغط زر التشغيل لبدء الإذاعة');
        } else {
          recoverRadio(st, session, 'تعذر تشغيل «' + st.name + '» — جرّب إذاعة أخرى');
        }
      });
      if (p.then) p.then(() => { if (follow) maybeFollowStation(st); }).catch(() => {});
    }
  }

  function playRadioSource(st, session, follow) {
    const stale = () => session !== state.radioSession;
    try {
      if (isHlsUrl(st.url) && shouldUseHlsJs()) {
        const nativeFallback = () => {
          if (stale()) return;
          if (radio.canPlayType('application/vnd.apple.mpegurl')) {
            radio.src = st.url;
            radio.load();
            playCurrent(st, session, follow);
          } else {
            recoverRadio(st, session, 'تعذر تحميل مشغل HLS — تحقق من الاتصال ثم أعد المحاولة');
          }
        };
        loadHlsLib().then((Hls) => {
          if (stale()) return;
          if (!Hls || !Hls.isSupported()) {
            nativeFallback();
            return;
          }
          hls = new Hls({ enableWorker: true });
          hls.on(Hls.Events.ERROR, (_, data) => {
            if (stale() || !data || !data.fatal) return;
            recoverRadio(st, session, 'تعذر تشغيل «' + st.name + '» — تحقق من الاتصال أو أعد المحاولة');
          });
          hls.on(Hls.Events.MANIFEST_PARSED, () => playCurrent(st, session, follow));
          hls.loadSource(st.url);
          hls.attachMedia(radio);
        }).catch(nativeFallback);
        return;
      }
      radio.src = st.url;
      radio.load();
      playCurrent(st, session, follow);
    } catch (e) {
      failStation(st, 'تعذر تشغيل «' + st.name + '» — جرّب إذاعة أخرى');
    }
  }

  function initRadioAudio() {
    radio = new Audio();
    radio.preload = 'none';
    const vol = Store.get('volume', 0.9);
    state.lastVolume = vol > 0 ? vol : 0.9;
    radio.volume = clamp(Number(vol), 0, 1);

    radio.addEventListener('playing', () => {
      state.loading = false;
      state.radioStartedPlaying = true;
      state.radioResumeOnOnline = false;
      clearTimeout(state.loadTimeout);
      clearRadioReconnect();
      setRadioBuffering(false);
      if (state.currentStation) {
        setStationHealth(state.currentStation.url, 'ok');
        rememberStation(state.currentStation);
      }
      updatePlaybackUI();
    });
    radio.addEventListener('canplay', () => {
      state.loading = false;
      clearTimeout(state.loadTimeout);
      if (state.currentStation) setStationHealth(state.currentStation.url, 'ok');
      if (!state.radioReconnect) setRadioBuffering(false);
      updatePlaybackUI();
    });
    radio.addEventListener('pause', () => {
      state.loading = false;
      if (!state.radioReconnectTimer && !state.radioResumeOnOnline) setRadioBuffering(false);
      updatePlaybackUI();
    });
    radio.addEventListener('waiting', () => {
      if (!state.currentStation) return;
      const session = state.radioSession;
      state.loading = true;
      updatePlaybackUI();
      if (state.radioStartedPlaying && state.radioReconnect === 0 && !state.radioResumeOnOnline) {
        setRadioBuffering(true, 'جارٍ استعادة البث…');
        clearTimeout(state.radioBufferingTimer);
        state.radioBufferingTimer = setTimeout(() => {
          if (session !== state.radioSession) return;
          if (state.currentStation && radio && !radio.paused && radio.readyState < 3) {
            recoverRadio(state.currentStation, session, 'انقطع البث — تعذر استئناف «' + state.currentStation.name + '»');
          }
        }, 14000);
      }
    });
    radio.addEventListener('error', () => {
      if (!state.currentStation) return;
      if (state.radioResumeOnOnline) return;
      if (!radio.hasAttribute('src') && !radio.currentSrc) return;
      if (radio.error && radio.error.code === 1) return;
      const st = state.currentStation;
      const session = state.radioSession;
      if (state.radioStartedPlaying) recoverRadio(st, session, 'انقطع البث — تعذر استئناف «' + st.name + '» — جرّب إذاعة أخرى');
      else failStation(st, 'تعذر تشغيل «' + st.name + '» — تحقق من الاتصال أو جرّب إذاعة أخرى');
    });
    radio.addEventListener('volumechange', updateVolumeUI);

    window.addEventListener('offline', () => {
      const st = state.currentStation;
      if (!st || !radio) return;
      if (!state.radioStartedPlaying || radio.paused) return;
      state.radioResumeOnOnline = true;
      state.loading = false;
      clearRadioReconnect();
      clearTimeout(state.loadTimeout);
      try {
        radio.pause();
      } catch (e) {
        /* تجاهل */
      }
      setRadioBuffering(true, 'انقطع الاتصال بالإنترنت — سيُستأنف البث عند عودته');
      updatePlaybackUI();
      toast('انقطع الاتصال بالإنترنت — سيُستأنف البث عند عودته', 4500);
    });
    window.addEventListener('online', () => {
      if (!state.radioResumeOnOnline) return;
      const st = state.currentStation;
      state.radioResumeOnOnline = false;
      setRadioBuffering(false);
      if (!st || !radio || radioSyncOn || listenMode) {
        state.loading = false;
        updatePlaybackUI();
        return;
      }
      toast('عاد الاتصال — جارٍ استئناف البث…', 3000);
      startStation(st, { follow: false });
    });
  }

  function mediaSessionSetup() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => {
        if (radio) radio.play().catch(() => {});
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (radio) radio.pause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => stepStation(-1));
      navigator.mediaSession.setActionHandler('nexttrack', () => stepStation(1));
    } catch (e) {
      /* غير مدعوم */
    }
  }

  function setMediaMetadata(st) {
    if (!('mediaSession' in navigator) || !('MediaMetadata' in window)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: st.name,
        artist: 'نور الإسلام — بث مباشر',
        album: (st.cats || []).join(' • '),
        artwork: [{ src: new URL('assets/favicon.svg', location.href).href, sizes: 'any', type: 'image/svg+xml' }]
      });
    } catch (e) {
      /* تجاهل */
    }
  }

  function startStation(st, options) {
    if (!st || !radio) return;
    const follow = !options || options.follow !== false;
    if (ruqyahPlaying) ruqyahStop(false);
    if (radioSyncOn) radioSyncStop(true);
    state.radioStartedPlaying = false;
    state.radioResumeOnOnline = false;
    clearRadioReconnect();
    const same = state.currentStation && state.currentStation.url === st.url;
    if (same && stationHealth.get(st.url) !== 'bad') {
      if (radio.paused) {
        state.loading = true;
        updatePlaybackUI();
        const p = radio.play();
        if (p && p.catch) {
          p.catch((err) => {
            state.loading = false;
            updatePlaybackUI();
            if (err && err.name === 'AbortError') return;
            if (err && err.name === 'NotAllowedError') {
              toast('المتصفح منع التشغيل التلقائي — اضغط زر التشغيل لبدء الإذاعة');
            } else {
              failStation(st, 'تعذر استئناف البث — أعد المحاولة أو جرّب إذاعة أخرى');
            }
          });
        }
      } else {
        radio.pause();
      }
      return;
    }

    state.currentStation = st;
    state.loading = true;
    const session = ++state.radioSession;
    clearRadioSource();
    setStationHealth(st.url, 'checking');

    const bar = $('#playerBar');
    if (bar) bar.hidden = false;
    document.body.classList.add('has-player');

    const name = $('#playerName');
    const sub = $('#playerSub');
    if (name) name.textContent = st.name;
    if (sub) {
      sub.textContent = st.sub || (st.cats || []).join(' • ');
      delete sub.dataset.base;
    }
    setRadioBuffering(false);
    setMediaMetadata(st);
    updatePlaybackUI();

    playRadioSource(st, session, follow);

    clearTimeout(state.loadTimeout);
    state.loadTimeout = setTimeout(() => {
      if (session !== state.radioSession) return;
      if (state.currentStation && state.loading) {
        failStation(st, 'انتهت مهلة الاتصال بالبث — تحقق من الاتصال ثم أعد المحاولة');
      }
    }, 20000);
  }

  function toggleStationByUrl(url) {
    const st = STATIONS.find((s) => s.url === url);
    if (st) startStation(st);
  }

  function playCairo() {
    if (CAIRO) startStation(CAIRO);
  }

  let lastRadioAutoplay = 0;
  function radioAutoplayOnOpen(force) {
    if (!radio) return;
    if (!force && state.page !== 'radio') return;
    if (Date.now() - lastRadioAutoplay < 1500) return;
    if (radioSyncOn || listenMode) return;
    if (state.currentStation && !radio.paused) return;
    const st = state.currentStation || recentStations()[0] || CAIRO || STATIONS[0];
    if (!st) return;
    lastRadioAutoplay = Date.now();
    startStation(st, { follow: false });
  }

  function stepStation(dir) {
    if (!STATIONS.length) return;
    if (!state.currentStation) {
      startStation(dir > 0 ? STATIONS[0] : STATIONS[STATIONS.length - 1]);
      return;
    }
    const idx = STATIONS.findIndex((s) => s.url === state.currentStation.url);
    const next = (idx + dir + STATIONS.length) % STATIONS.length;
    startStation(STATIONS[next]);
  }

  function updatePlaybackUI() {
    if (!radio) return;
    const bar = $('#playerBar');
    if (!bar) return;
    const playing = !radio.paused && !!state.currentStation;
    bar.classList.toggle('playing', playing);
    bar.classList.toggle('loading', !!state.loading && !!state.currentStation);
    bar.classList.toggle('muted', radio.volume === 0);

    const url = state.currentStation ? state.currentStation.url : '';
    const readerBtn = $('#playerReader');
    if (readerBtn) {
      readerBtn.hidden = !(state.currentStation && (state.currentStation.cats || []).indexOf('قراء') > -1);
    }
    const cairoOn = playing && CAIRO && url === CAIRO.url;
    const hero = $('#heroPlay');
    const heroLive = $('.hero-live');
    if (hero) {
      hero.classList.toggle('is-playing', cairoOn);
      hero.setAttribute('aria-label', cairoOn ? 'إيقاف إذاعة القرآن الكريم من القاهرة' : 'تشغيل إذاعة القرآن الكريم من القاهرة');
    }
    if (heroLive) heroLive.classList.toggle('is-playing', cairoOn);

    $$('.station-card').forEach((card) => {
      const on = playing && card.dataset.url === url;
      card.classList.toggle('is-playing', on);
      const use = card.querySelector('.station-play use');
      if (use) use.setAttribute('href', on ? '#i-pause' : '#i-play');
      const btn = card.querySelector('.station-play');
      if (btn) {
        btn.setAttribute('aria-label', (on ? 'إيقاف ' : 'تشغيل ') + (card.dataset.name || ''));
      }
    });

    const fav = $('#playerFav');
    const isFav = !!url && favorites.has(url);
    if (fav) {
      fav.classList.toggle('is-fav', isFav);
      fav.setAttribute('aria-pressed', isFav ? 'true' : 'false');
    }
    updateVolumeUI();
  }

  function updateVolumeUI() {
    if (!radio) return;
    const vol = radio.volume;
    const muted = vol === 0;
    const muteBtn = $('#muteBtn');
    if (muteBtn) {
      muteBtn.setAttribute('aria-label', muted ? 'إلغاء كتم الصوت' : 'كتم الصوت');
      const use = muteBtn.querySelector('use');
      if (use) use.setAttribute('href', muted ? '#i-mute' : '#i-volume');
    }
    const input = $('#volume');
    if (input && document.activeElement !== input) input.value = String(vol);
    const bar = $('#playerBar');
    if (bar) bar.classList.toggle('muted', muted);
  }

  function initPlayer() {
    initRadioAudio();
    mediaSessionSetup();

    document.addEventListener('click', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href="#radio"]') : null;
      if (!link || e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      radioAutoplayOnOpen(true);
    });

    const playBtn = $('#playerPlay');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (radioSyncOn) {
          radioSyncStop();
          return;
        }
        if (!state.currentStation) startStation(CAIRO || STATIONS[0]);
        else if (radio.paused) {
          state.radioResumeOnOnline = false;
          state.loading = true;
          updatePlaybackUI();
          radio.play().catch(() => {
            state.loading = false;
            updatePlaybackUI();
          });
        } else radio.pause();
      });
    }

    const homeListen = $('#homeListen');
    if (homeListen) homeListen.addEventListener('click', playCairo);
    const hero = $('#heroPlay');
    if (hero) hero.addEventListener('click', playCairo);

    const prev = $('#playerPrev');
    if (prev) prev.addEventListener('click', () => stepStation(-1));
    const next = $('#playerNext');
    if (next) next.addEventListener('click', () => stepStation(1));

    const favBtn = $('#playerFav');
    if (favBtn) {
      favBtn.addEventListener('click', () => {
        if (state.currentStation) toggleFavorite(state.currentStation.url);
        else toast('اختر إذاعة أولًا');
      });
    }

    const volume = $('#volume');
    if (volume) {
      volume.value = String(radio.volume);
      volume.addEventListener('input', () => {
        const v = clamp(Number(volume.value), 0, 1);
        radio.volume = v;
        if (v > 0) state.lastVolume = v;
        Store.set('volume', v);
        updateVolumeUI();
      });
    }
    const muteBtn = $('#muteBtn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (radio.volume > 0) {
          state.lastVolume = radio.volume;
          radio.volume = 0;
        } else {
          radio.volume = state.lastVolume || 0.9;
        }
        Store.set('volume', radio.volume);
        updateVolumeUI();
      });
    }

    const sleepBtn = $('#sleepBtn');
    const sleepMenu = $('#sleepMenu');
    if (sleepBtn && sleepMenu) {
      sleepBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willShow = sleepMenu.hidden;
        sleepMenu.hidden = !willShow;
        sleepBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
      });
      sleepMenu.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-min]');
        if (!btn) return;
        const mins = Number(btn.dataset.min) || 0;
        setSleepTimer(mins);
        if (mins > 0) toast('سيتوقف البث بعد ' + arNum(mins) + ' دقيقة');
        else toast('تم إلغاء مؤقت النوم');
        sleepMenu.hidden = true;
        sleepBtn.setAttribute('aria-expanded', 'false');
      });
      sleepMenu.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        sleepMenu.hidden = true;
        sleepBtn.setAttribute('aria-expanded', 'false');
        sleepBtn.focus();
      });
      document.addEventListener('click', (e) => {
        if (!sleepMenu.hidden && !e.target.closest('.sleep-box')) {
          sleepMenu.hidden = true;
          sleepBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const close = $('#playerClose');
    if (close) {
      close.addEventListener('click', () => {
        state.radioSession++;
        clearRadioSource();
        state.currentStation = null;
        state.loading = false;
        state.radioStartedPlaying = false;
        state.radioResumeOnOnline = false;
        clearRadioReconnect();
        clearTimeout(state.loadTimeout);
        setRadioBuffering(false);
        clearSleepTimer();
        const bar = $('#playerBar');
        if (bar) bar.hidden = true;
        document.body.classList.remove('has-player');
        updatePlaybackUI();
        if ('mediaSession' in navigator) {
          try {
            navigator.mediaSession.metadata = null;
          } catch (e) {
            /* تجاهل */
          }
        }
      });
    }

    updatePlaybackUI();
  }

  /* ------------------------- المصحف ------------------------- */

  const surahAudio = $('#surahAudio');
  const AUDIO_CACHE = 'noor-audio-v1';
  const AUDIO_KEEP = 3;
  let surahBlobUrl = null;

  function applySurahRate() {
    if (!surahAudio) return;
    try {
      surahAudio.playbackRate = state.surahRate;
    } catch (e) {
      /* تجاهل */
    }
  }

  function nextRecitedSurah(from) {
    const rec = RECITERS[state.reciter];
    const last = SURAH_META.length || 114;
    for (let n = from + 1; n <= last; n++) {
      if (reciterHasSurah(rec, n)) return n;
    }
    return 0;
  }

  function reciterHasSurah(rec, n) {
    if (!rec) return false;
    if (!rec.surahs || !rec.surahs.length) return true;
    return rec.surahs.indexOf(n) > -1;
  }

  function reciterOptionsHtml(filterText, currentIdx) {
    const q = normalizeArabicName(filterText || '');
    const full = [];
    const partial = [];
    const matches = [];
    RECITERS.forEach((r, i) => {
      if (!q) {
        (r.surahs && r.surahs.length ? partial : full).push(i);
        return;
      }
      if (normalizeArabicName(r.name).indexOf(q) > -1 || normalizeArabicName(r.reader || '').indexOf(q) > -1) {
        matches.push(i);
      }
    });
    const option = (i) => '<option value="' + i + '">' + esc(RECITERS[i].name) + '</option>';
    if (!q) {
      return {
        html:
          '<optgroup label="تسجيلات المصحف الكامل — ' + arNum(full.length) + '">' + full.map(option).join('') + '</optgroup>' +
          (partial.length
            ? '<optgroup label="قرّاء بسور مختارة — ' + arNum(partial.length) + '">' + partial.map(option).join('') + '</optgroup>'
            : ''),
        count: full.length + partial.length
      };
    }
    let html = '';
    if (currentIdx != null && currentIdx > -1 && matches.indexOf(currentIdx) === -1) {
      html += '<optgroup label="الشيخ المختار حاليًا">' + option(currentIdx) + '</optgroup>';
    }
    html += matches.length
      ? '<optgroup label="نتائج البحث — ' + arNum(matches.length) + '">' + matches.map(option).join('') + '</optgroup>'
      : '<option value="" disabled>لا يوجد شيخ مطابق</option>';
    return { html, count: matches.length };
  }

  /* قائمة بحث مدمجة تُفتح فوق أي قائمة شيوخ: خانة البحث أعلى قائمة قابلة للتمرير */
  const RECITER_PICKERS = ['#reciterSelect', '#ayahReciterSelect', '#listenReciterSelect', '#radioSyncReciter', '#ruqyahReciter'];
  let reciterPanel = null;
  let reciterPanelSelect = null;
  let reciterPanelActive = -1;

  function reciterPanelData(filterText) {
    const q = normalizeArabicName(filterText || '');
    const full = [];
    const partial = [];
    const matches = [];
    RECITERS.forEach((r, i) => {
      if (!q) {
        (r.surahs && r.surahs.length ? partial : full).push(i);
        return;
      }
      if (normalizeArabicName(r.name).indexOf(q) > -1 || normalizeArabicName(r.reader || '').indexOf(q) > -1) matches.push(i);
    });
    if (!q) {
      const groups = [{ label: 'تسجيلات المصحف الكامل — ' + arNum(full.length), items: full }];
      if (partial.length) groups.push({ label: 'قرّاء بسور مختارة — ' + arNum(partial.length), items: partial });
      return { groups, count: full.length + partial.length };
    }
    return { groups: [{ label: 'نتائج البحث — ' + arNum(matches.length), items: matches }], count: matches.length };
  }

  function paintReciterPanel() {
    if (!reciterPanel || !reciterPanelSelect) return;
    const q = reciterPanel._input.value.trim();
    const data = reciterPanelData(q);
    const cur = Number(reciterPanelSelect.value);
    const flat = [];
    let html = '';
    data.groups.forEach((group) => {
      if (!group.items.length) return;
      html += '<p class="reciter-panel-group">' + group.label + '</p>';
      group.items.forEach((idx) => {
        flat.push(idx);
        html += '<button type="button" role="option" class="reciter-option' + (idx === cur ? ' is-current' : '') +
          '" data-idx="' + idx + '" aria-selected="' + (idx === cur ? 'true' : 'false') + '">' + esc(RECITERS[idx].name) + '</button>';
      });
    });
    if (!data.count) html = '<p class="reciter-panel-empty">لا يوجد شيخ مطابق — جرّب جزءًا آخر من الاسم</p>';
    const list = reciterPanel._list;
    list.innerHTML = html;
    reciterPanel._flat = flat;
    reciterPanelActive = -1;
    if (q) {
      list.scrollTop = 0;
      if (flat.length) setReciterPanelActive(0);
    } else {
      const curEl = list.querySelector('.is-current');
      list.scrollTop = curEl
        ? Math.max(0, curEl.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - 96)
        : 0;
    }
  }

  function setReciterPanelActive(i) {
    if (!reciterPanel) return;
    const items = reciterPanel._list.querySelectorAll('.reciter-option');
    items.forEach((el) => el.classList.remove('is-active'));
    if (!items.length) {
      reciterPanelActive = -1;
      return;
    }
    const n = Math.max(0, Math.min(items.length - 1, i));
    reciterPanelActive = n;
    const el = items[n];
    el.classList.add('is-active');
    const list = reciterPanel._list;
    const r = el.getBoundingClientRect();
    const lr = list.getBoundingClientRect();
    if (r.top < lr.top) list.scrollTop -= lr.top - r.top + 4;
    else if (r.bottom > lr.bottom) list.scrollTop += r.bottom - lr.bottom + 4;
  }

  function positionReciterPanel() {
    if (!reciterPanel || !reciterPanelSelect) return;
    const vv = window.visualViewport;
    const vTop = vv ? vv.offsetTop : 0;
    const vHeight = vv ? vv.height : window.innerHeight;
    const vBottom = vTop + vHeight;
    const rect = reciterPanelSelect.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 264), Math.min(window.innerWidth - 16, 360));
    reciterPanel.style.width = width + 'px';
    let rightOffset = Math.max(8, window.innerWidth - rect.right);
    if (window.innerWidth - rightOffset - width < 8) rightOffset = Math.max(8, window.innerWidth - width - 8);
    reciterPanel.style.right = rightOffset + 'px';
    const searchEl = reciterPanel._input.closest('.reciter-panel-search') || reciterPanel._input;
    const chrome = searchEl.offsetHeight + 24;
    const spaceBelow = vBottom - rect.bottom - 14;
    const spaceAbove = rect.top - vTop - 14;
    let placeBelow = true;
    let avail = spaceBelow;
    if (spaceBelow < 220 && spaceAbove > spaceBelow) {
      placeBelow = false;
      avail = spaceAbove;
    }
    reciterPanel._list.style.maxHeight = Math.max(120, Math.min(300, avail - chrome)) + 'px';
    const ph = reciterPanel.getBoundingClientRect().height;
    if (placeBelow && rect.bottom + 6 + ph <= vBottom - 8) {
      reciterPanel.style.top = rect.bottom + 6 + 'px';
    } else if (rect.top - 6 - ph >= vTop + 8) {
      reciterPanel.style.top = rect.top - ph - 6 + 'px';
    } else {
      reciterPanel.style.top = Math.max(vTop + 8, vBottom - ph - 8) + 'px';
    }
  }

  let reciterPanelFrame = 0;
  function scheduleReciterPanelPosition() {
    if (!reciterPanelSelect || reciterPanel.hidden || reciterPanelFrame) return;
    reciterPanelFrame = requestAnimationFrame(() => {
      reciterPanelFrame = 0;
      if (reciterPanelSelect) positionReciterPanel();
    });
  }

  function openReciterPanel(select) {
    if (!reciterPanel || !select) return;
    if (reciterPanelSelect === select && !reciterPanel.hidden) {
      closeReciterPanel();
      return;
    }
    reciterPanelSelect = select;
    reciterPanel._input.value = '';
    reciterPanel.hidden = false;
    paintReciterPanel();
    positionReciterPanel();
    reciterPanel._input.focus({ preventScroll: true });
  }

  function closeReciterPanel() {
    if (!reciterPanel || reciterPanel.hidden) return;
    const hadFocus = reciterPanel.contains(document.activeElement);
    reciterPanel.hidden = true;
    const select = reciterPanelSelect;
    reciterPanelSelect = null;
    reciterPanelActive = -1;
    if (hadFocus && select) select.focus({ preventScroll: true });
  }

  function chooseReciterFromPanel(idx) {
    const select = reciterPanelSelect;
    if (!select || idx == null) return;
    select.value = String(idx);
    select.dispatchEvent(new Event('change', { bubbles: true }));
    closeReciterPanel();
  }

  /* عند تغيّر القارئ برمجيًا نغلق أي قائمة بحث مفتوحة */
  function closeReciterPanels() {
    closeReciterPanel();
  }

  function initReciterPickers() {
    reciterPanel = $('#reciterPanel');
    if (!reciterPanel) return;
    reciterPanel._input = $('#reciterPanelFilter');
    reciterPanel._list = reciterPanel.querySelector('.reciter-panel-list');
    reciterPanel._flat = [];

    reciterPanel._input.addEventListener('input', paintReciterPanel);
    reciterPanel._input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        // لا نترك Escape يصل لاختصارات الصفحة (مثل إغلاق وضع الاستماع) أثناء البحث
        e.stopPropagation();
        closeReciterPanel();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setReciterPanelActive(reciterPanelActive + 1);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setReciterPanelActive(reciterPanelActive - 1);
        return;
      }
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const idx = reciterPanel._flat[reciterPanelActive];
      if (idx != null) chooseReciterFromPanel(idx);
    });
    reciterPanel._list.addEventListener('click', (e) => {
      const btn = e.target.closest('.reciter-option');
      if (!btn) return;
      chooseReciterFromPanel(Number(btn.dataset.idx));
    });

    RECITER_PICKERS.forEach((sel) => {
      const select = $(sel);
      if (!select) return;
      const field = select.closest('.reciter-field') || select;
      field.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        openReciterPanel(select);
      });
      select.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeReciterPanel();
          return;
        }
        if (e.key !== 'ArrowDown' && e.key !== 'Enter') return;
        e.preventDefault();
        openReciterPanel(select);
      });
    });

    document.addEventListener('pointerdown', (e) => {
      if (!reciterPanelSelect) return;
      if (reciterPanel.contains(e.target) || reciterPanelSelect === e.target) return;
      closeReciterPanel();
    }, true);
    window.addEventListener('scroll', (e) => {
      if (!reciterPanelSelect) return;
      if (e.target && e.target.nodeType && reciterPanel.contains(e.target)) return;
      const r = reciterPanelSelect.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) {
        closeReciterPanel();
        return;
      }
      scheduleReciterPanelPosition();
    }, true);
    // كيبورد الهاتف وفتحه/غلقه يُحدث resize فلا نغلق القائمة، بل نعيد تمركزها فوق الكيبورد
    window.addEventListener('resize', scheduleReciterPanelPosition);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleReciterPanelPosition);
      window.visualViewport.addEventListener('scroll', scheduleReciterPanelPosition);
    }
    window.addEventListener('hashchange', closeReciterPanel);
  }

  function loadReciter() {
    const savedServer = settingValue('reciterServer', null);
    let idx = -1;
    if (savedServer) idx = RECITERS.findIndex((r) => r.server === savedServer);
    if (idx === -1) idx = clamp(Number(Store.get('reciter', 0)) || 0, 0, Math.max(0, RECITERS.length - 1));
    state.reciter = Math.max(0, idx);
    const ayahSaved = settingValue('ayahReciterServer', null);
    let ayahIdx = -1;
    if (ayahSaved) ayahIdx = RECITERS.findIndex((r) => r.server === ayahSaved);
    if (ayahIdx === -1) ayahIdx = clamp(Number(Store.get('ayahReciter', state.reciter)) || 0, 0, Math.max(0, RECITERS.length - 1));
    state.ayahReciter = Math.max(0, ayahIdx);
    const groupsHtml = reciterOptionsHtml('', null).html;
    const ayahSelect = $('#ayahReciterSelect');
    if (ayahSelect) {
      ayahSelect.innerHTML = groupsHtml;
      ayahSelect.value = String(state.ayahReciter);
    }
    const listenSelect = $('#listenReciterSelect');
    if (listenSelect) {
      listenSelect.innerHTML = groupsHtml;
      listenSelect.value = String(state.ayahReciter);
    }
    const radioSyncSelect = $('#radioSyncReciter');
    if (radioSyncSelect) {
      radioSyncSelect.innerHTML = groupsHtml;
      radioSyncSelect.value = String(state.ayahReciter);
    }
    const ruqyahSelect = $('#ruqyahReciter');
    if (ruqyahSelect) {
      ruqyahSelect.innerHTML = groupsHtml;
      ruqyahSelect.value = String(state.ayahReciter);
    }
    const select = $('#reciterSelect');
    if (!select) return;
    select.innerHTML = groupsHtml;
    select.value = String(state.reciter);
  }

  function surahFileName(n) {
    return String(n).padStart(3, '0') + '.mp3';
  }

  function surahNetworkSrc(n) {
    const rec = RECITERS[state.reciter];
    return rec ? rec.server + surahFileName(n) : '';
  }

  function releaseSurahBlob() {
    if (surahBlobUrl) {
      URL.revokeObjectURL(surahBlobUrl);
      surahBlobUrl = null;
    }
  }

  async function openAudioCache() {
    if (!('caches' in window) || !/^https?:$/.test(location.protocol)) return null;
    try {
      return await caches.open(AUDIO_CACHE);
    } catch (e) {
      return null;
    }
  }

  async function playCachedSurah(n, keepPlaying) {
    if (!surahAudio) return false;
    const src = surahNetworkSrc(n);
    if (!src) return false;
    const cache = await openAudioCache();
    if (!cache) return false;
    let res = null;
    try {
      res = await cache.match(src);
    } catch (e) {
      return false;
    }
    if (!res) return false;
    let blob = null;
    try {
      blob = await res.blob();
    } catch (e) {
      return false;
    }
    const keepTime = isFinite(surahAudio.currentTime) ? surahAudio.currentTime : 0;
    releaseSurahBlob();
    surahBlobUrl = URL.createObjectURL(blob);
    surahAudio.src = surahBlobUrl;
    surahAudio.dataset.cached = '1';
    if (keepTime > 0.5) {
      surahAudio.addEventListener(
        'loadedmetadata',
        () => {
          try {
            surahAudio.currentTime = keepTime;
          } catch (e) {
            /* قد تقصّ المنصة المدة */
          }
        },
        { once: true }
      );
    }
    if (keepPlaying) {
      const p = surahAudio.play();
      if (p && p.catch) p.catch(() => {});
    }
    return true;
  }

  async function updateCacheBtn() {
    const btn = $('#surahCacheBtn');
    if (!btn) return;
    if (btn.classList.contains('is-busy')) return;
    const rec = RECITERS[state.reciter];
    const available = rec && reciterHasSurah(rec, state.surah);
    const supported = 'caches' in window && /^https?:$/.test(location.protocol);
    btn.disabled = !available || !supported;
    if (!available || !supported) {
      btn.classList.remove('is-cached', 'is-busy');
      btn.setAttribute('aria-pressed', 'false');
      return;
    }
    let cached = false;
    const cache = await openAudioCache();
    if (cache) {
      try {
        cached = !!(await cache.match(surahNetworkSrc(state.surah)));
      } catch (e) {
        cached = false;
      }
    }
    btn.classList.toggle('is-cached', cached);
    btn.setAttribute('aria-pressed', cached ? 'true' : 'false');
    btn.setAttribute('aria-label', cached ? 'السورة محفوظة للاستماع دون إنترنت — اضغط للحذف' : 'حفظ السورة للاستماع دون إنترنت');
    btn.dataset.tip = cached ? 'السورة محفوظة — اضغط للحذف' : 'حفظ السورة للاستماع دون إنترنت';
    const cap = btn.querySelector('.btn-caption');
    if (cap) cap.textContent = cached ? 'محفوظة' : 'حفظ';
  }

  async function trimAudioCache(cache) {
    let keys = [];
    try {
      keys = await cache.keys();
    } catch (e) {
      return;
    }
    for (let i = 0; i < keys.length - AUDIO_KEEP; i++) {
      try {
        await cache.delete(keys[i]);
      } catch (e) {
        /* تجاهل */
      }
    }
  }

  async function toggleSurahCache() {
    const btn = $('#surahCacheBtn');
    const rec = RECITERS[state.reciter];
    const n = state.surah;
    const src = surahNetworkSrc(n);
    if (!btn || !src || !rec || !reciterHasSurah(rec, n)) return;
    const cache = await openAudioCache();
    if (!cache) {
      toast('حفظ السور غير مدعوم في هذا المتصفح');
      return;
    }
    let existing = null;
    try {
      existing = await cache.match(src);
    } catch (e) {
      existing = null;
    }
    if (existing) {
      try {
        await cache.delete(src);
      } catch (e) {
        /* تجاهل */
      }
      toast('حُذف الحفظ — السورة تُشغَّل الآن عبر الإنترنت');
      updateCacheBtn();
      return;
    }
    if (!navigator.onLine) {
      toast('يلزم اتصال بالإنترنت لحفظ السورة للاستماع دون إنترنت');
      return;
    }
    const meta = SURAH_META[n - 1];
    btn.classList.add('is-busy');
    btn.disabled = true;
    toast('جارٍ حفظ «سورة ' + (meta ? meta.name : n) + '» للاستماع دون إنترنت…', 5000);
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error('http ' + res.status);
      const blob = await res.blob();
      if (blob.size > 45 * 1024 * 1024) throw new Error('large');
      await cache.put(
        src,
        new Response(blob, {
          headers: {
            'Content-Type': 'audio/mpeg',
            'Content-Length': String(blob.size),
            'X-Noor-Cached': String(Date.now())
          }
        })
      );
      await trimAudioCache(cache);
      toast('تم حفظ السورة — يمكنك الاستماع إليها دون إنترنت');
    } catch (e) {
      toast('تعذر حفظ السورة — تحقق من الاتصال وحاول مجددًا');
    } finally {
      btn.classList.remove('is-busy');
      btn.disabled = false;
      updateCacheBtn();
    }
  }

  function syncOnlineState() {
    const flag = $('#offlineFlag');
    const off = !navigator.onLine;
    if (flag) flag.hidden = !off;
    document.body.classList.toggle('is-offline', off);
  }

  function initOfflineMode() {
    syncOnlineState();
    window.addEventListener('offline', () => {
      syncOnlineState();
      toast('انقطع الإنترنت — الموقع يظل مفتوحًا والتلاوات المحفوظة تعمل', 4500);
    });
    window.addEventListener('online', () => {
      syncOnlineState();
      toast('عاد الاتصال بالإنترنت');
    });
  }

  function syncSurahHeader(n) {
    const meta = SURAH_META[n - 1];
    if (!meta) return;
    const title = $('#mushafTitle');
    if (title) title.textContent = 'سورة ' + meta.name;
    const metaEl = $('#mushafMeta');
    if (metaEl) metaEl.textContent = meta.type + ' • ' + arNum(meta.count) + ' آية';
    const pos = $('#surahPosition');
    if (pos) pos.textContent = arNum(n) + ' / ' + arNum(SURAH_META.length);
    const prev = $('#prevSurah');
    const next = $('#nextSurah');
    if (prev) prev.disabled = n <= 1;
    if (next) next.disabled = n >= SURAH_META.length;
    const prevBtn = $('#prevSurahBtn');
    const nextBtn = $('#nextSurahBtn');
    if (prevBtn) prevBtn.disabled = n <= 1;
    if (nextBtn) nextBtn.disabled = n >= SURAH_META.length;
    const bismillah = $('#bismillah');
    if (bismillah) bismillah.hidden = state.quranMode === 'pages' || n === 1 || n === 9;
    syncSurahAudioName();
    renderSurahFavButton();
    $$('#surahList .surah-item').forEach((item) => {
      item.classList.toggle('active', Number(item.dataset.n) === n);
    });
  }

  function syncSurahAudioName() {
    const nameEl = $('#surahAudioName');
    if (!nameEl) return;
    const meta = SURAH_META[state.surah - 1];
    const rec = RECITERS[state.reciter];
    if (!meta || !rec) return;
    if (!reciterHasSurah(rec, state.surah)) {
      nameEl.textContent = 'سورة ' + meta.name + ' غير مسجلة عند ' + rec.name + ' — اختر قارئًا آخر';
      return;
    }
    nameEl.textContent = 'سورة ' + meta.name + ' — ' + rec.name;
  }

  async function prepareSurahAudio(n) {
    const rec = RECITERS[state.reciter];
    if (!rec || !surahAudio) return;
    const playBtn = $('#surahAudioPlay');
    const available = reciterHasSurah(rec, n);
    if (playBtn) {
      playBtn.disabled = !available;
      if (!available) {
        playBtn.classList.remove('is-playing');
        playBtn.setAttribute('aria-label', 'التلاوة غير متاحة لهذا القارئ');
      } else {
        playBtn.setAttribute('aria-label', surahAudio.paused ? 'تشغيل السورة' : 'إيقاف السورة');
      }
    }
    if (!available) {
      if (!surahAudio.paused) surahAudio.pause();
      releaseSurahBlob();
      surahAudio.dataset.netSrc = '';
      delete surahAudio.dataset.cached;
      surahAudio.removeAttribute('src');
      surahAudio.load();
      const seek = $('#surahSeek');
      if (seek) seek.value = '0';
      const time = $('#surahTime');
      if (time) time.textContent = '00:00';
      syncSurahAudioName();
      updateCacheBtn();
      return;
    }
    const src = rec.server + surahFileName(n);
    const changed = surahAudio.dataset.netSrc !== src;
    surahAudio.dataset.netSrc = src;
    if (changed) {
      releaseSurahBlob();
      delete surahAudio.dataset.cached;
      surahAudio.removeAttribute('src');
      surahAudio.load();
      const seek = $('#surahSeek');
      if (seek) seek.value = '0';
      const time = $('#surahTime');
      if (time) time.textContent = '00:00';
    }
    syncSurahAudioName();
    updateCacheBtn();
    if (!navigator.onLine) {
      if (!surahAudio.getAttribute('src')) await playCachedSurah(n, false);
    } else if (!surahAudio.getAttribute('src')) {
      surahAudio.src = src;
    }
  }

  /* ------------------------- البحث: سورة أو آية أو كلمة ------------------------- */

  const AR_DIGITS_LATIN = '٠١٢٣٤٥٦٧٨٩';
  const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  const latinDigits = (s) =>
    String(s == null ? '' : s)
      .replace(/[٠-٩]/g, (d) => String(AR_DIGITS_LATIN.indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)));

  const SEARCH_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  const searchNorm = (s) =>
    String(s || '')
      .replace(SEARCH_MARKS, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ء/g, '')
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .trim();

  const stripAl = (s) => s.replace(/^ال/, '');

  function surahNumberByName(name) {
    const q = searchNorm(name).replace(/^سوره\s+/, '').trim();
    if (!q) return 0;
    for (let i = 0; i < SURAH_META.length; i++) {
      const n = searchNorm(SURAH_META[i].name);
      if (n === q || stripAl(n) === stripAl(q)) return i + 1;
    }
    for (let i = 0; i < SURAH_META.length; i++) {
      const n = searchNorm(SURAH_META[i].name);
      if (n.startsWith(q) || stripAl(n).startsWith(stripAl(q))) return i + 1;
    }
    return 0;
  }

  function parseAyahSearch(raw) {
    const q = latinDigits(raw).trim();
    if (!q) return null;
    let m = /^(\d{1,3})\s*:\s*(\d{1,3})$/.exec(q);
    if (m) return { s: Number(m[1]), a: Number(m[2]) };
    m = /^(.+?)\s*:\s*(\d{1,3})$/.exec(q);
    if (m) {
      const s = surahNumberByName(m[1]);
      if (s) return { s, a: Number(m[2]) };
    }
    m = /^(?:سورة\s+)?(.+?)\s+(?:آية\s*)?(\d{1,3})$/.exec(q);
    if (m) {
      const s = surahNumberByName(m[1]);
      if (s) return { s, a: Number(m[2]) };
    }
    m = /^(\d{1,3})$/.exec(q);
    if (m) return { s: state.surah, a: Number(m[1]), bare: true };
    return null;
  }

  function ayahHitHtml(s, a, textHtml, isJump) {
    const surahName = (SURAH_META[s - 1] || {}).name || '';
    return (
      '<div class="ayah-hit-row">' +
        '<button class="ayah-hit' + (isJump ? ' is-jump' : '') + '" type="button" data-s="' + s + '" data-a="' + a + '">' +
          '<span class="ayah-hit-ref">' + esc(surahName) + ' • الآية ' + arNum(a) + '</span>' +
          (textHtml ? '<span class="ayah-hit-text">' + textHtml + '</span>' : '') +
        '</button>' +
        '<button class="ayah-hit-tafsir" type="button" data-s="' + s + '" data-a="' + a + '" aria-label="عرض تفسير الآية ' + arNum(a) + ' من سورة ' + esc(surahName) + '" title="عرض التفسير">' +
          '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-book"></use></svg><span>تفسير</span>' +
        '</button>' +
      '</div>'
    );
  }

  function renderAyahResults(cards, count, moreText) {
    const box = $('#ayahResults');
    if (!box) return;
    const shown = cards.length > 0 || !!moreText;
    box.hidden = !shown;
    const panel = box.closest('.surah-panel');
    if (panel) panel.classList.toggle('has-ayah-results', shown);
    const listEl = $('#ayahResultsList');
    if (listEl) listEl.innerHTML = cards.join('');
    const countEl = $('#ayahResultsCount');
    if (countEl) countEl.textContent = count > 0 ? arNum(count) + ' نتيجة' : '';
    const moreEl = $('#ayahResultsMore');
    if (moreEl) {
      moreEl.hidden = !moreText;
      moreEl.textContent = moreText || '';
    }
    if (shown) {
      const empty = $('#surahEmpty');
      if (empty) empty.hidden = true;
    }
  }

  function runAyahSearch() {
    const box = $('#ayahResults');
    if (!box) return;
    const raw = String(state.surahQuery || '').trim();
    if (raw.length < 2) {
      renderAyahResults([], 0, '');
      return;
    }
    const ref = parseAyahSearch(raw);
    if (ref) {
      const total = Number((SURAH_META[ref.s - 1] || {}).count) || 0;
      const valid = ref.s >= 1 && ref.s <= SURAH_META.length && ref.a >= 1 && ref.a <= total;
      const cards = valid
        ? [ayahHitHtml(ref.s, ref.a, 'اضغط للانتقال إلى الآية والوقوف عليها', true)]
        : ['<p class="ayah-results-more">رقم الآية ' + esc(raw) + ' غير موجود' + (SURAH_META[ref.s - 1] ? ' في سورة ' + esc(SURAH_META[ref.s - 1].name) : '') + '.</p>'];
      renderAyahResults(cards, valid ? 1 : 0, '');
      return;
    }
    const tokens = sunnahNorm(raw).split(' ').filter((w) => w.length >= 2);
    if (!tokens.length) {
      renderAyahResults([], 0, '');
      return;
    }
    const token = raw;
    renderAyahResults([], -1, 'جارٍ البحث في الآيات…');
    ensureQuran()
      .then(() => {
        if (String(state.surahQuery || '').trim() !== token) return;
        const cores = tokens.map(sunnahCores);
        const index = uniQuranIndex();
        const hits = [];
        for (let i = 0; i < index.length; i++) {
          const sc = uniScoreText(index[i].nt, cores);
          if (sc > 0) hits.push({ s: index[i].s, a: index[i].a, t: index[i].t, score: sc });
        }
        hits.sort((x, y) => y.score - x.score || x.s - y.s || x.a - y.a);
        const cards = hits.slice(0, 40).map((h) =>
          ayahHitHtml(h.s, h.a, uniSnippet(h.t, cores, 140), false)
        );
        const more = hits.length > 40
          ? 'تظهر أول ' + arNum(40) + ' نتيجة من ' + arNum(hits.length) + ' — أضف كلمة أخرى لتضييق البحث.'
          : (hits.length ? '' : 'لا توجد آية تطابق «' + raw + '».');
        renderAyahResults(cards, hits.length, more);
      })
      .catch(() => {
        if (String(state.surahQuery || '').trim() !== token) return;
        renderAyahResults([], -1, 'تعذر تحميل نص المصحف — تحقق من الاتصال.');
      });
  }

  let ayahSearchTimer = null;
  function scheduleAyahSearch() {
    clearTimeout(ayahSearchTimer);
    ayahSearchTimer = setTimeout(runAyahSearch, 240);
  }

  function jumpToAyah(surah, ayah) {
    if (!surah || !ayah) return;
    if (state.page !== 'quran') {
      try { history.replaceState(null, '', '#quran'); } catch (e) { /* تجاهل */ }
      showPage('quran');
    }
    const go = () => {
      const s = clamp(Number(surah) || 1, 1, SURAH_META.length);
      const total = Number((SURAH_META[s - 1] || {}).count) || 1;
      const a = clamp(Number(ayah) || 1, 1, total);
      state.surah = s;
      state.quranPageSurah = s;
      Store.set('lastSurah', s);
      syncSurahHeader(s);
      prepareSurahAudio(s);
      if (state.quranMode === 'pages' && window.QURAN_PAGES) {
        state.quranPage = pageOfAyah(s, a);
        renderQuranPage(state.quranPage, { keepSurah: true });
      } else {
        renderVerses();
      }
      setLastRead({ surah: s, ayah: a, page: pageOfAyah(s, a) });
      const el = document.querySelector('#verses .verse[data-s="' + s + '"][data-a="' + a + '"]');
      if (el) {
        el.classList.add('is-target');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => el.classList.remove('is-target'), 2600);
      }
      const view = $('#mushafView');
      if (!el && view) view.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (window.QURAN_TEXT) go();
    else ensureQuran().then(go).catch(() => {});
  }

  function renderSurahList() {
    const list = $('#surahList');
    if (!list) return;
    const q = searchNorm(state.surahQuery).replace(/^سوره\s+/, '');
    const num = /^\d{1,3}$/.test(q) ? Number(q) : 0;
    const items = SURAH_META.filter((m) => {
      if (!q) return true;
      if (num && m.n === num) return true;
      const n = searchNorm(m.name);
      return n.indexOf(q) > -1 || stripAl(n).indexOf(stripAl(q)) > -1;
    });
    list.innerHTML = items.map((m) => {
      const active = m.n === state.surah;
      return (
        '<button class="surah-item' + (active ? ' active' : '') + '" type="button" data-n="' + m.n + '">' +
          '<span class="surah-num"><i>' + arNum(m.n) + '</i></span>' +
          '<span class="surah-info"><strong>سورة ' + esc(m.name) + '</strong><small>' + m.type + ' • ' + arNum(m.count) + ' آية</small></span>' +
        '</button>'
      );
    }).join('');
    list.dataset.q = state.surahQuery;
    const empty = $('#surahEmpty');
    if (empty) empty.hidden = items.length > 0;
  }

  const QURAN_TOTAL_PAGES = 604;
  const QURAN_FONTS = {
    hafs: "'Uthmanic HAFS', 'Noto Naskh Arabic', 'Traditional Arabic', serif",
    noto: "'Noto Naskh Arabic', 'Traditional Arabic', serif",
    scheherazade: "'Scheherazade New', 'Noto Naskh Arabic', 'Traditional Arabic', serif"
  };

  function buildPageIndex() {
    if (state.quranPageIndex || !window.QURAN_TEXT || !window.QURAN_PAGES) return;
    const index = [];
    for (let p = 0; p <= QURAN_TOTAL_PAGES; p++) index.push([]);
    let k = 0;
    for (let s = 0; s < window.QURAN_TEXT.length && k < window.QURAN_PAGES.length; s++) {
      const ayahs = window.QURAN_TEXT[s];
      for (let i = 0; i < ayahs.length && k < window.QURAN_PAGES.length; i++) {
        const p = window.QURAN_PAGES[k++];
        if (p >= 1 && p <= QURAN_TOTAL_PAGES) index[p].push([s, i]);
      }
    }
    state.quranPageIndex = index;
  }

  function pageOfSurah(n) {
    if (!window.QURAN_TEXT || !window.QURAN_PAGES) return 1;
    let offset = 0;
    for (let s = 0; s < n - 1 && s < window.QURAN_TEXT.length; s++) offset += window.QURAN_TEXT[s].length;
    return window.QURAN_PAGES[offset] || 1;
  }

  function syncSurahFromPage(entries) {
    if (!entries.length) return;
    const counts = {};
    let bestS = entries[0][0];
    let best = 0;
    entries.forEach(([s]) => {
      counts[s] = (counts[s] || 0) + 1;
      if (counts[s] > best) {
        best = counts[s];
        bestS = s;
      }
    });
    const n = bestS + 1;
    if (n === state.surah) return;
    state.surah = n;
    Store.set('lastSurah', n);
    syncSurahHeader(n);
    prepareSurahAudio(n);
    renderSurahList();
  }

  function pageOfAyah(surah, ayah) {
    if (!window.QURAN_TEXT || !window.QURAN_PAGES) return pageOfSurah(surah);
    let offset = 0;
    for (let s = 0; s < surah - 1 && s < window.QURAN_TEXT.length; s++) offset += window.QURAN_TEXT[s].length;
    offset += clamp(Number(ayah) || 1, 1, (window.QURAN_TEXT[surah - 1] || []).length || 1) - 1;
    return window.QURAN_PAGES[offset] || pageOfSurah(surah);
  }

  function setLastRead(patch) {
    if (!patch || !patch.surah) return;
    const surah = clamp(Number(patch.surah) || 1, 1, 114);
    const ayah = clamp(Number(patch.ayah) || 1, 1, 300);
    const page = patch.page ? clamp(Number(patch.page) || 1, 1, 604) : pageOfAyah(surah, ayah);
    const prev = state.lastRead;
    const juz = window.QURAN_PAGE_JUZ && window.QURAN_PAGE_JUZ[page - 1]
      ? clamp(Number(window.QURAN_PAGE_JUZ[page - 1]) || 1, 1, 30)
      : (patch.juz || (prev && prev.juz) || null);
    if (prev && prev.surah === surah && prev.ayah === ayah && prev.page === page && prev.juz === juz) return;
    const next = { surah: surah, ayah: ayah, page: page, juz: juz, at: Date.now() };
    state.lastRead = next;
    logReading({ ayahs: !prev || prev.surah !== surah || prev.ayah !== ayah ? 1 : 0 });
    Store.set('lastSurah', surah);
    if (activeProfileId()) updateActiveProfile((p) => { p.lastRead = next; });
    else Store.set('lastRead', next);
    updateResumeUI();
    const accountPage = $('#account');
    if (accountPage && !accountPage.hidden) renderAccount();
  }

  function ayahButtonHtml(surah, ayah) {
    let marks = '';
    if (bmHas(surah, ayah)) marks += markSpanHtml('bm', surah, ayah);
    if (noteFor(surah, ayah)) marks += markSpanHtml('note', surah, ayah);
    return '<button type="button" class="ayah-num" data-s="' + surah + '" data-a="' + ayah + '" aria-label="تفسير الآية ' + arNum(ayah) + ' من سورة ' + esc((SURAH_META[surah - 1] || {}).name || '') + '" title="اضغط لعرض التفسير">' + arNum(ayah) + '</button>' + marks;
  }

  function quranVerseTitle() {
    return state.tapMode === 'ayah'
      ? 'اضغط للاستماع إلى الآية كاملة'
      : 'اضغط على أي كلمة لسماعها وحدها';
  }

  function verseWordsHtml(text) {
    return String(text || '')
      .trim()
      .split(/\s+/)
      .map((w, i) => '<span class="qword" data-w="' + (i + 1) + '">' + w + '</span>')
      .join(' ');
  }

  function renderQuranPage(page, opts) {
    const box = $('#verses');
    if (!box) return;
    buildPageIndex();
    if (!state.quranPageIndex) return;
    const p = clamp(Math.round(page) || 1, 1, QURAN_TOTAL_PAGES);
    state.quranPage = p;
    const entries = state.quranPageIndex[p] || [];
    let html = '';
    let current = -1;
    entries.forEach(([s, i]) => {
      if (s !== current) {
        if (i === 0) {
          const meta = SURAH_META[s] || { name: '', type: '', count: 0 };
          html +=
            '<div class="page-surah-head"><strong>سورة ' + esc(meta.name) + '</strong><small>' +
            esc(meta.type) + ' • ' + arNum(meta.count) + ' آية</small></div>';
          if (s !== 0 && s !== 8) html += '<div class="page-basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
        }
        current = s;
      }
      html +=
        '<span class="verse' + (s === 0 && i === 0 ? ' verse-basmala' : '') + '" data-s="' + (s + 1) + '" data-a="' + (i + 1) + '" title="' + quranVerseTitle() + '">' +
        verseWordsHtml(window.QURAN_TEXT[s][i]) + ' ' + ayahButtonHtml(s + 1, i + 1) + '</span> ';
    });
    box.classList.add('is-pages');
    box.innerHTML = html || '<p class="panel-hint">لا توجد آيات في هذه الصفحة.</p>';
    reattachAyahHighlight();
    const chrome = $('#pageChrome');
    if (chrome) {
      const juz = (window.QURAN_PAGE_JUZ && window.QURAN_PAGE_JUZ[p]) || 0;
      const hizb = (window.QURAN_PAGE_HIZB && window.QURAN_PAGE_HIZB[p]) || 0;
      const juzEl = $('#pageJuz');
      if (juzEl) juzEl.textContent = 'الجزء ' + arNum(juz || 1);
      const hizbEl = $('#pageHizb');
      if (hizbEl) hizbEl.textContent = 'الحزب ' + arNum(hizb || 1);
      const names = [];
      entries.forEach(([s]) => {
        const nm = (SURAH_META[s] || {}).name;
        if (nm && names.indexOf(nm) === -1) names.push(nm);
      });
      const namesEl = $('#pageSurahNames');
      if (namesEl) namesEl.textContent = names.map((n) => 'سورة ' + n).join(' • ');
      chrome.hidden = false;
    }
    const foot = $('#pageFoot');
    if (foot) {
      foot.hidden = false;
      const fn = $('#pageFootNum');
      if (fn) fn.textContent = arNum(p);
    }
    const bismillah = $('#bismillah');
    if (bismillah) bismillah.hidden = true;
    const bar = $('#pageBar');
    if (bar) bar.hidden = false;
    const label = $('#pageLabel');
    if (label) label.textContent = 'صفحة ' + arNum(p) + ' من ' + arNum(QURAN_TOTAL_PAGES);
    const prev = $('#prevPage');
    const next = $('#nextPage');
    if (prev) prev.disabled = p <= 1;
    if (next) next.disabled = p >= QURAN_TOTAL_PAGES;
    if (!opts || !opts.keepSurah) syncSurahFromPage(entries);
    state.quranPageSurah = state.surah;
    const firstForSurah = entries.find(([s]) => s === state.surah - 1);
    setLastRead({ surah: state.surah, ayah: firstForSurah ? firstForSurah[1] + 1 : 1, page: p });
  }

  function gotoPage(page) {
    if (!window.QURAN_PAGES) {
      toast('وضع الصفحات غير متاح — أعد تحميل الصفحة');
      return;
    }
    if (!window.QURAN_TEXT) {
      ensureQuran().then(() => gotoPage(page)).catch(() => {});
      return;
    }
    renderQuranPage(page);
    const view = $('#mushafView');
    if (view) view.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setQuranMode(mode) {
    const wantsPages = mode === 'pages';
    if (wantsPages && !window.QURAN_PAGES) {
      toast('وضع الصفحات غير متاح — أعد تحميل الصفحة');
      return;
    }
    state.quranMode = wantsPages ? 'pages' : 'scroll';
    persistSetting('quranMode', state.quranMode);
    const pages = state.quranMode === 'pages';
    const pagesBtn = $('#modePages');
    const scrollBtn = $('#modeScroll');
    if (pagesBtn) pagesBtn.setAttribute('aria-pressed', pages ? 'true' : 'false');
    if (scrollBtn) scrollBtn.setAttribute('aria-pressed', pages ? 'false' : 'true');
    const bar = $('#pageBar');
    if (bar) bar.hidden = !pages;
    const box = $('#verses');
    if (box) box.classList.toggle('is-pages', pages);
    if (!window.QURAN_TEXT) {
      ensureQuran().then(renderVerses).catch(() => {});
      return;
    }
    if (pages) {
      state.quranPage = pageOfSurah(state.surah);
      renderQuranPage(state.quranPage, { keepSurah: true });
    } else {
      renderVerses();
    }
  }

  function setQuranFontFamily(key) {
    if (!QURAN_FONTS[key]) key = 'hafs';
    state.quranFontFamily = key;
    persistSetting('quranFontFamily', key);
    ($('#quran') || document.documentElement).style.setProperty('--font-quran', QURAN_FONTS[key]);
    document.documentElement.classList.toggle('font-hafs', key === 'hafs');
    const select = $('#quranFontSelect');
    if (select) select.value = key;
    const appearance = $('#appearanceFont');
    if (appearance) appearance.value = key;
  }

  function setTapMode(mode) {
    state.tapMode = mode === 'ayah' ? 'ayah' : 'word';
    persistSetting('tapMode', state.tapMode);
    const wordBtn = $('#tapWord');
    const ayahBtn = $('#tapAyah');
    if (wordBtn) wordBtn.setAttribute('aria-pressed', state.tapMode === 'word' ? 'true' : 'false');
    if (ayahBtn) ayahBtn.setAttribute('aria-pressed', state.tapMode === 'ayah' ? 'true' : 'false');
    const box = $('#verses');
    if (box) box.classList.toggle('tap-word', state.tapMode === 'word');
    $$('#verses .verse').forEach((v) => { v.title = quranVerseTitle(); });
  }

  function renderVerses() {
    const box = $('#verses');
    if (!box) return;
    if (!window.QURAN_TEXT) {
      stopAyahPlayback();
      box.innerHTML = '<p class="panel-hint">جارٍ تحميل نص المصحف…</p>';
      return;
    }
    if (state.quranMode === 'pages' && window.QURAN_PAGES) {
      if (state.quranPageSurah !== state.surah) state.quranPage = pageOfSurah(state.surah);
      renderQuranPage(state.quranPage, { keepSurah: true });
      return;
    }
    const bar = $('#pageBar');
    if (bar) bar.hidden = true;
    box.classList.remove('is-pages');
    const chrome = $('#pageChrome');
    if (chrome) chrome.hidden = true;
    const foot = $('#pageFoot');
    if (foot) foot.hidden = true;
    const surah = window.QURAN_TEXT[state.surah - 1];
    if (!surah) return;
    box.innerHTML = surah
      .map((text, i) => '<span class="verse' + (state.surah === 1 && i === 0 ? ' verse-basmala' : '') + '" data-s="' + state.surah + '" data-a="' + (i + 1) + '" title="' + quranVerseTitle() + '">' + verseWordsHtml(text) + ' ' + ayahButtonHtml(state.surah, i + 1) + '</span>')
      .join(' ');
    reattachAyahHighlight();
    const bismillah = $('#bismillah');
    if (bismillah) bismillah.hidden = state.surah === 1 || state.surah === 9;
  }

  function ensureQuran() {
    if (window.QURAN_TEXT) return Promise.resolve(window.QURAN_TEXT);
    if (state.quranPromise) return state.quranPromise;
    const box = $('#verses');
    if (box) box.innerHTML = '<p class="panel-hint">جارٍ تحميل نص المصحف…</p>';
    state.quranPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'js/data/quran.js';
      script.async = true;
      script.onload = () => {
        if (window.QURAN_TEXT) resolve(window.QURAN_TEXT);
        else reject(new Error('empty'));
      };
      script.onerror = () => reject(new Error('load'));
      document.body.appendChild(script);
    }).catch((err) => {
      state.quranPromise = null;
      const box2 = $('#verses');
      if (box2) box2.innerHTML = '<p class="panel-hint">تعذر تحميل نص المصحف — تحقق من اتصالك بالإنترنت ثم أعد المحاولة.</p><button class="btn btn-ghost" type="button" data-quran-retry>إعادة المحاولة</button>';
      toast('تعذر تحميل نص المصحف — تحقق من اتصالك ثم أعد المحاولة');
      throw err;
    });
    return state.quranPromise;
  }

  function selectSurah(n, opts) {
    if (n < 1 || n > SURAH_META.length) return;
    const options = opts || {};
    const wasPlaying = surahAudio && !surahAudio.paused;
    if (wasPlaying) surahAudio.pause();

    state.surah = n;
    Store.set('lastSurah', n);
    if (state.quranMode === 'pages') state.quranPage = pageOfSurah(n);
    state.quranPageSurah = n;
    syncSurahHeader(n);
    prepareSurahAudio(n);
    if (state.quranMode !== 'pages') setLastRead({ surah: n, ayah: 1, page: pageOfSurah(n) });

    if (window.QURAN_TEXT) renderVerses();
    else ensureQuran().then(renderVerses).catch(() => {});

    if (wasPlaying || options.play === true) {
      const p = surahAudio.play();
      if (p && p.catch) {
        p.catch(() => {
          playCachedSurah(n, false).then((ok) => {
            if (ok) {
              const again = surahAudio.play();
              if (again && again.catch) again.catch(() => {});
              toast('تعذر الاتصال — نُشغّل النسخة المحفوظة من السورة');
            } else {
              toast('تعذر تشغيل التلاوة — جرّب قارئًا آخر');
            }
          });
        });
      }
    }
    if (options.scroll && window.innerWidth <= 720) {
      const view = $('#mushafView');
      if (view) view.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function setQuranFont(px) {
    state.quranFont = clamp(px, 20, 44);
    document.documentElement.style.setProperty('--quran-size', state.quranFont + 'px');
    persistSetting('quranFont', state.quranFont);
    const value = $('#fontSizeValue');
    if (value) value.textContent = arNum(state.quranFont);
    const minus = $('#fontMinus');
    const plus = $('#fontPlus');
    if (minus) minus.disabled = state.quranFont <= 20;
    if (plus) plus.disabled = state.quranFont >= 44;
  }

  function formatClock(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    const s = Math.floor(seconds);
    return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
  }

  async function toggleSurahAudio() {
    if (!surahAudio) return;
    const rec = RECITERS[state.reciter];
    if (!reciterHasSurah(rec, state.surah)) {
      toast('هذا القارئ لم يسجل سورة ' + ((SURAH_META[state.surah - 1] || {}).name || '') + ' — اختر سورة أخرى أو قارئًا آخر');
      return;
    }
    if (surahAudio.paused) {
      if (!navigator.onLine && surahAudio.dataset.cached !== '1') {
        const cached = await playCachedSurah(state.surah, true);
        if (!cached) toast('لا يوجد اتصال — احفظ السورة مسبقًا بزر التنزيل بجوار المشغل للاستماع دون إنترنت', 4500);
        return;
      }
      if (!surahAudio.getAttribute('src')) prepareSurahAudio(state.surah);
      const p = surahAudio.play();
      if (p && p.catch) {
        p.catch(() => {
          playCachedSurah(state.surah, true).then((ok) => {
            if (!ok) {
              toast(
                navigator.onLine
                  ? 'تعذر تشغيل التلاوة — جرّب قارئًا آخر'
                  : 'لا يوجد اتصال — احفظ السورة مسبقًا للاستماع دون إنترنت',
                4000
              );
            }
          });
        });
      }
    } else {
      surahAudio.pause();
    }
  }

  function copySurah() {
    const meta = SURAH_META[state.surah - 1];
    if (!meta) return;
    const doCopy = (text) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          () => toast('تم نسخ نص السورة'),
          () => fallbackCopy(text)
        );
      } else fallbackCopy(text);
    };
    const fallbackCopy = (text) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        toast('تم نسخ نص السورة');
      } catch (e) {
        toast('تعذر النسخ — يمكنك تحديد النص يدويًا');
      }
    };
    if (window.QURAN_TEXT) {
      const arr = window.QURAN_TEXT[state.surah - 1];
      doCopy('سورة ' + meta.name + '\n\n' + arr.map((t, i) => t + ' ﴿' + arNum(i + 1) + '﴾').join(' '));
    } else {
      ensureQuran().then(() => copySurah()).catch(() => {});
    }
  }

  /* ------------------------- استماع الآية الواحدة ------------------------- */

  let ayahAudio = null;
  let ayahActiveEl = null;
  let ayahActiveKey = '';
  let ayahFallbackNotified = '';
  let ayahSeq = 0;
  let ayahPlan = [];
  let ayahPlanIdx = 0;
  let wordActiveEl = null;
  let wordActiveKey = '';

  /* تسجيلات الكلمة الواحدة (quran.com) — الترقيم 001_001_001 */
  const WORD_AUDIO_BASES = [
    'https://audio.qurancdn.com/wbw/',
    'https://verses.quran.com/wbw/'
  ];
  /* آيات يختلف فيها تقسيم الكلمات عن نص الموقع: رقم كلمة التسجيل لكل كلمة عندنا */
  const WORD_AUDIO_MAP = {
    '2:72': [1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 10],
    '2:181': [1, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    '8:6': [1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 10, 11],
    '13:37': [1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
    '15:7': [1, 3, 4, 5, 6, 7, 8],
    '27:20': [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12],
    '36:22': [1, 3, 4, 5, 6, 7, 8],
    '37:130': [1, 2, 3, 3],
    '37:164': [1, 3, 4, 5, 6],
    '41:47': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28]
  };

  function ayahReciterSlug(rec) {
    if (!rec || !rec.server) return '';
    const m = /\/audio\/([^/]+)\//.exec(rec.server) || /mp3quran\.net\/([^/]+)\//.exec(rec.server);
    return (m && m[1]) || '';
  }

  function ayahEditionForCurrentReciter() {
    const slug = ayahReciterSlug(RECITERS[state.ayahReciter]);
    return slug ? AYAH_EDITIONS[slug] || null : null;
  }

  function ayahEveryAyahFolder() {
    const slug = ayahReciterSlug(RECITERS[state.ayahReciter]);
    return slug ? AYAH_EVERYAYAH[slug] || null : null;
  }

  function everyAyahUrl(folder, surah, ayah) {
    const pad = (n) => String(n).padStart(3, '0');
    return AYAH_EVERYAYAH_CDN + folder + '/' + pad(surah) + pad(ayah) + '.mp3';
  }

  function normalizeArabicName(s) {
    return String(s || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0600-\u06FFa-zA-Z0-9]/g, '')
      .toLowerCase();
  }

  let stationReciterMap = null;
  function reciterIndexForStation(st) {
    if (!st || !st.name) return null;
    if (!stationReciterMap) {
      stationReciterMap = new Map();
      RECITERS.forEach((rec, i) => {
        if (rec.reader && rec.reader !== rec.name) return;
        const slug = ayahReciterSlug(rec);
        if (!slug || (!AYAH_EVERYAYAH[slug] && !AYAH_EDITIONS[slug])) return;
        const key = normalizeArabicName(rec.name);
        if (key && !stationReciterMap.has(key)) stationReciterMap.set(key, i);
      });
    }
    const key = normalizeArabicName(st.name);
    if (stationReciterMap.has(key)) return stationReciterMap.get(key);
    for (const [name, idx] of stationReciterMap) {
      if (name.length > 6 && (key.includes(name) || name.includes(key))) return idx;
    }
    return null;
  }

  /* يجعل تلاوة الآيات بصوت الشيخ الذي ضغط على إذاعته إن كان له تسجيل متاح */
  function applyStationReciter(st) {
    const idx = reciterIndexForStation(st);
    if (idx == null || idx === state.ayahReciter) return false;
    state.ayahReciter = idx;
    Store.set('ayahReciter', idx);
    const rec = RECITERS[idx];
    if (rec) persistSetting('ayahReciterServer', rec.server);
    $$('#ayahReciterSelect, #listenReciterSelect, #radioSyncReciter').forEach((el) => {
      if (el && el.value !== String(idx)) el.value = String(idx);
    });
    closeReciterPanels();
    return true;
  }

  function globalAyahNumber(surah, ayah) {
    let total = 0;
    for (let s = 0; s < surah - 1 && s < SURAH_META.length; s++) {
      total += Number((SURAH_META[s] || {}).count) || 0;
    }
    return total + ayah;
  }

  function ayahAudioUrl(edition, number, bitrate) {
    return AYAH_AUDIO_CDN + bitrate + '/' + edition + '/' + number + '.mp3';
  }

  function clearAyahHighlight() {
    if (ayahActiveEl) ayahActiveEl.classList.remove('is-reciting');
    ayahActiveEl = null;
  }

  function reattachAyahHighlight() {
    if (!ayahActiveKey) return;
    const parts = ayahActiveKey.split(':');
    const box = $('#verses');
    const el = box && parts.length === 2
      ? box.querySelector('.verse[data-s="' + parts[0] + '"][data-a="' + parts[1] + '"]')
      : null;
    clearAyahHighlight();
    if (!el) {
      if (!radioSyncOn && !listenMode) stopAyahPlayback();
      return;
    }
    ayahActiveEl = el;
    el.classList.add('is-reciting');
  }

  function clearWordHighlight() {
    if (wordActiveEl) wordActiveEl.classList.remove('is-word-playing');
    wordActiveEl = null;
  }

  /* أثناء التلاوة المتصلة: اقلب صفحة المصحف إلى صفحة الآية الجارية وأبرزها */
  function followMushafPage(surah, ayah) {
    if (state.page !== 'quran' || state.quranMode !== 'pages') return;
    if (!(radioSyncOn || listenMode)) return;
    if (!window.QURAN_PAGES) return;
    const p = pageOfAyah(surah, ayah);
    const flipped = p !== state.quranPage;
    if (flipped) {
      state.quranPageSurah = surah;
      renderQuranPage(p, { keepSurah: true });
    }
    const el = document.querySelector('#verses .verse[data-s="' + surah + '"][data-a="' + ayah + '"]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (flipped || r.top < 90 || r.bottom > window.innerHeight - 40) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function stopAyahPlayback() {
    if (ayahAudio) {
      ayahAudio.pause();
      ayahAudio.removeAttribute('src');
      delete ayahAudio.dataset.key;
      try { ayahAudio.load(); } catch (e) { /* تجاهل */ }
    }
    ayahPlan = [];
    ayahPlanIdx = 0;
    clearAyahHighlight();
    clearWordHighlight();
    ayahActiveKey = '';
    wordActiveKey = '';
  }

  function playAyahSource(url) {
    const audio = ensureAyahAudio();
    const seq = ++ayahSeq;
    audio.src = url;
    const playing = audio.play();
    if (playing && playing.catch) {
      playing.catch((err) => {
        if (seq !== ayahSeq) return;
        if (err && err.name === 'AbortError') return;
        handleAyahFailure(url);
      });
    }
  }

  function notifyAyahFallback() {
    const recKey = String(state.ayahReciter);
    if (ayahFallbackNotified === recKey) return;
    ayahFallbackNotified = recKey;
    const recName = (RECITERS[state.ayahReciter] || {}).name || '';
    toast('تعذر تشغيل تلاوة ' + (recName || 'القارئ المختار') + ' — نستخدم صوت مشاري العفاسي', 3800);
  }

  function handleAyahFailure(failedUrl) {
    const activeKey = wordActiveKey || ayahActiveKey;
    if (!activeKey || !ayahAudio || ayahAudio.dataset.key !== activeKey) return;
    if (ayahPlanIdx + 1 < ayahPlan.length) {
      const next = ayahPlan[ayahPlanIdx + 1];
      if (!wordActiveKey && ayahPlan[0].indexOf('/' + DEFAULT_AYAH_EDITION + '/') === -1 && next.indexOf('/' + DEFAULT_AYAH_EDITION + '/') > -1) {
        notifyAyahFallback();
      }
      ayahPlanIdx++;
      playAyahSource(next);
      return;
    }
    if (wordActiveKey) {
      const parts = wordActiveKey.split(':');
      const ws = Number(parts[1]) || 0;
      const wa = Number(parts[2]) || 0;
      const verseEl = wordActiveEl ? wordActiveEl.closest('.verse') : null;
      stopAyahPlayback();
      if (ws && wa) {
        toast('تسجيل هذه الكلمة غير متاح — نُشغّل الآية كاملة', 3200);
        playAyah(ws, wa, verseEl, true);
      }
      return;
    }
    stopAyahPlayback();
    toast('تعذر تشغيل الآية — تحقق من الاتصال أو جرّب قارئًا آخر');
  }

  function ensureAyahAudio() {
    if (ayahAudio) return ayahAudio;
    ayahAudio = new Audio();
    ayahAudio.preload = 'none';
    ayahAudio.addEventListener('ended', () => {
      if (radioSyncOn) {
        radioSyncStep(1);
        return;
      }
      if (listenMode) {
        if (listenRepeatLeft > 1) {
          listenRepeatLeft--;
          syncListenExtraUI();
          playAyah(listenPos.surah, listenPos.ayah, null, true);
          return;
        }
        listenStep(1);
        return;
      }
      if (wordActiveKey) {
        clearWordHighlight();
        wordActiveKey = '';
        ayahActiveKey = '';
        return;
      }
      clearAyahHighlight();
      ayahActiveKey = '';
    });
    ayahAudio.addEventListener('timeupdate', syncListenProgress);
    ayahAudio.addEventListener('durationchange', syncListenProgress);
    ayahAudio.addEventListener('play', () => {
      syncListenPlayState();
      syncRadioSyncPlayState();
    });
    ayahAudio.addEventListener('pause', () => {
      syncListenPlayState();
      syncRadioSyncPlayState();
    });
    return ayahAudio;
  }

  function playAyah(surah, ayah, verseEl, force) {
    if (!surah || !ayah) return;
    if (ruqyahPlaying) ruqyahStop(false);
    const key = surah + ':' + ayah;
    if (!force && ayahActiveKey === key && ayahAudio && !ayahAudio.paused) {
      stopAyahPlayback();
      return;
    }
    if (!navigator.onLine) {
      toast('الاستماع للآية يحتاج اتصال إنترنت');
      return;
    }
    const mapped = ayahEditionForCurrentReciter();
    const folder = ayahEveryAyahFolder();
    const number = globalAyahNumber(surah, ayah);
    const plan = [];
    if (mapped === DEFAULT_AYAH_EDITION) {
      plan.push(ayahAudioUrl(mapped, number, 128), ayahAudioUrl(mapped, number, 64));
    } else {
      if (mapped) {
        if (AYAH_LOW_EDITIONS.has(mapped)) plan.push(ayahAudioUrl(mapped, number, 64));
        else plan.push(ayahAudioUrl(mapped, number, 128), ayahAudioUrl(mapped, number, 64));
      }
      if (folder) plan.push(everyAyahUrl(folder, surah, ayah));
      plan.push(ayahAudioUrl(DEFAULT_AYAH_EDITION, number, 128), ayahAudioUrl(DEFAULT_AYAH_EDITION, number, 64));
      if (!mapped && !folder) {
        const recKey = String(state.ayahReciter);
        if (ayahFallbackNotified !== recKey) {
          ayahFallbackNotified = recKey;
          const recName = (RECITERS[state.ayahReciter] || {}).name || '';
          toast('لا يتوفر تسجيل آية بآية لـ ' + (recName || 'هذا القارئ') + ' — نستخدم صوت مشاري العفاسي', 3800);
        }
      }
    }
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    stopAyahPlayback();
    ensureAyahAudio();
    ayahActiveKey = key;
    ayahActiveEl = verseEl || document.querySelector('#verses .verse[data-s="' + surah + '"][data-a="' + ayah + '"]');
    if (ayahActiveEl) ayahActiveEl.classList.add('is-reciting');
    ayahAudio.dataset.key = key;
    ayahPlan = plan;
    ayahPlanIdx = 0;
    playAyahSource(ayahPlan[0]);
    followMushafPage(surah, ayah);
  }

  function playWord(surah, ayah, word, wordEl) {
    if (!surah || !ayah || !word) return;
    if (ruqyahPlaying) ruqyahStop(false);
    const key = 'w:' + surah + ':' + ayah + ':' + word;
    if (wordActiveKey === key && ayahAudio && !ayahAudio.paused) {
      stopAyahPlayback();
      return;
    }
    if (!navigator.onLine) {
      toast('الاستماع للكلمة يحتاج اتصال إنترنت');
      return;
    }
    const map = WORD_AUDIO_MAP[surah + ':' + ayah];
    const pos = (map && map[word - 1]) || word;
    const pad = (n) => String(n).padStart(3, '0');
    const file = pad(surah) + '_' + pad(ayah) + '_' + pad(pos) + '.mp3';
    const plan = WORD_AUDIO_BASES.map((base) => base + file);
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    stopAyahPlayback();
    ensureAyahAudio();
    wordActiveKey = key;
    wordActiveEl = wordEl || null;
    if (wordActiveEl) wordActiveEl.classList.add('is-word-playing');
    ayahAudio.dataset.key = key;
    ayahPlan = plan;
    ayahPlanIdx = 0;
    playAyahSource(ayahPlan[0]);
  }

  /* ------------------------- وضع الاستماع ------------------------- */

  let listenMode = false;
  let listenPos = { surah: 1, ayah: 1 };
  let listenRepeatLeft = 0;
  let listenRange = { on: false, surah: 0, from: 1, to: 1 };

  function listenRepeatLabel(n) {
    return n === 2 ? 'مرتان' : n === 3 ? '٣ مرات' : n === 5 ? '٥ مرات' : n === 10 ? '١٠ مرات' : n + (n === 1 ? ' مرة' : ' مرات');
  }

  function clampListenRange() {
    const s = clamp(Number(listenRange.surah) || listenPos.surah, 1, SURAH_META.length);
    const count = Number((SURAH_META[s - 1] || {}).count) || 1;
    let from = clamp(Math.round(Number(listenRange.from) || 1), 1, count);
    let to = clamp(Math.round(Number(listenRange.to) || count), 1, count);
    if (from > to) {
      const tmp = from;
      from = to;
      to = tmp;
    }
    listenRange.surah = s;
    listenRange.from = from;
    listenRange.to = to;
    return listenRange;
  }

  function syncListenExtraUI() {
    const rep = $('#listenRepeat');
    if (rep && rep.value !== String(state.listenRepeat)) rep.value = String(state.listenRepeat);
    const toggle = $('#listenRangeToggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', listenRange.on ? 'true' : 'false');
      toggle.textContent = listenRange.on ? 'إلغاء تكرار المقطع' : 'تكرار مقطع';
    }
    const fromEl = $('#listenRangeFrom');
    const toEl = $('#listenRangeTo');
    const rangeActive = listenRange.on && listenRange.surah === listenPos.surah;
    if (fromEl && listenRange.surah) fromEl.value = String(rangeActive ? listenRange.from : listenRange.from || '');
    if (toEl && listenRange.surah) toEl.value = String(rangeActive ? listenRange.to : listenRange.to || '');
    if (fromEl) fromEl.placeholder = String(listenPos.ayah);
    if (toEl) toEl.placeholder = String(Math.min(Number((SURAH_META[listenPos.surah - 1] || {}).count) || 1, listenPos.ayah));
    const st = $('#listenExtraStatus');
    if (st) {
      const bits = [];
      bits.push(state.listenRepeat > 1 ? 'كل آية تُكرر: ' + listenRepeatLabel(state.listenRepeat) : 'بدون تكرار للآيات');
      if (listenRange.on && listenRange.surah) {
        const nm = (SURAH_META[listenRange.surah - 1] || {}).name || '';
        bits.push('المقطع: سورة ' + nm + ' الآيات ' + arNum(listenRange.from) + '–' + arNum(listenRange.to) + (rangeActive ? '' : ' (سيتوقف عند تغيير السورة)'));
      }
      st.textContent = bits.join(' • ');
    }
  }

  function totalAyahCount() {
    return SURAH_META.reduce((sum, m) => sum + (Number((m || {}).count) || 0), 0);
  }

  function ayahFromGlobal(n) {
    let total = 0;
    for (let s = 0; s < SURAH_META.length; s++) {
      const count = Number((SURAH_META[s] || {}).count) || 0;
      if (n <= total + count) return { surah: s + 1, ayah: Math.max(1, n - total) };
      total += count;
    }
    const last = SURAH_META.length;
    return { surah: last, ayah: Number((SURAH_META[last - 1] || {}).count) || 1 };
  }

  function listenClock(sec) {
    const t = Math.max(0, Math.floor(Number(sec) || 0));
    const s = t % 60;
    return arNum(Math.floor(t / 60)) + ':' + arNum(s < 10 ? '0' + s : String(s));
  }

  function listenKey() {
    return listenPos.surah + ':' + listenPos.ayah;
  }

  function syncListenPlayState() {
    const btn = $('#listenPlay');
    if (!btn) return;
    const active = !!(ayahAudio && ayahAudio.dataset.key === listenKey() && !ayahAudio.paused);
    btn.classList.toggle('is-playing', active);
    btn.setAttribute('aria-label', active ? 'إيقاف مؤقت' : 'تشغيل');
  }

  function syncListenProgress() {
    if (!listenMode) return;
    const fill = $('#listenFill');
    const elapsed = $('#listenElapsed');
    const totalEl = $('#listenTotal');
    const cur = ayahAudio ? Number(ayahAudio.currentTime) || 0 : 0;
    const dur = ayahAudio && isFinite(ayahAudio.duration) ? Number(ayahAudio.duration) || 0 : 0;
    if (fill) fill.style.width = dur > 0 ? Math.min(100, (cur / dur) * 100).toFixed(1) + '%' : '0%';
    if (elapsed) elapsed.textContent = listenClock(cur);
    if (totalEl) totalEl.textContent = listenClock(dur);
  }

  function syncListenUI() {
    if (!listenMode) return;
    const meta = SURAH_META[listenPos.surah - 1] || {};
    const surahEl = $('#listenSurah');
    if (surahEl) surahEl.textContent = 'سورة ' + (meta.name || '');
    const ayahEl = $('#listenAyah');
    if (ayahEl) ayahEl.textContent = 'الآية ' + arNum(listenPos.ayah) + ' من ' + arNum(meta.count || 1);
    const pick = $('#listenReciterSelect');
    if (pick && pick.value !== String(state.ayahReciter)) pick.value = String(state.ayahReciter);
    const recEl = $('#listenReciter');
    if (recEl) {
      const rec = RECITERS[state.ayahReciter];
      const mapped = ayahEditionForCurrentReciter() || ayahEveryAyahFolder();
      const note = rec && !mapped ? 'بتلاوة مشاري العفاسي' : '';
      recEl.textContent = note;
      recEl.hidden = !note;
    }
    syncListenText();
    const g = globalAyahNumber(listenPos.surah, listenPos.ayah);
    const prev = $('#listenPrev');
    if (prev) prev.disabled = g <= 1;
    const next = $('#listenNext');
    if (next) next.disabled = g >= totalAyahCount();
    syncListenPlayState();
    syncListenExtraUI();
  }

  function syncListenText() {
    const el = $('#listenText');
    if (!el) return;
    if (!listenMode) {
      el.hidden = true;
      return;
    }
    if (!window.QURAN_TEXT) {
      el.hidden = true;
      ensureQuran().then(() => { if (listenMode) syncListenText(); }).catch(() => {});
      return;
    }
    const text = (window.QURAN_TEXT[listenPos.surah - 1] || [])[listenPos.ayah - 1];
    if (!text) {
      el.textContent = '';
      el.hidden = true;
      return;
    }
    el.textContent = '﴿ ' + text + ' ﴾';
    el.hidden = false;
    el.scrollTop = 0;
  }

  function listenStart(surah, ayah) {
    const s = clamp(Number(surah) || 1, 1, SURAH_META.length);
    const count = Number((SURAH_META[s - 1] || {}).count) || 1;
    const a = clamp(Number(ayah) || 1, 1, count);
    listenPos = { surah: s, ayah: a };
    listenRepeatLeft = Math.max(1, Number(state.listenRepeat) || 1);
    if (state.surah !== s) {
      state.surah = s;
      Store.set('lastSurah', s);
      prepareSurahAudio(s);
    }
    syncSurahHeader(s);
    setLastRead({ surah: s, ayah: a, page: pageOfAyah(s, a) });
    syncListenUI();
    syncListenExtraUI();
    playAyah(s, a, null, true);
    syncListenProgress();
  }

  function listenStep(delta) {
    if (
      listenRange.on &&
      listenRange.surah === listenPos.surah &&
      listenRange.to > listenRange.from &&
      listenPos.ayah >= listenRange.from &&
      listenPos.ayah <= listenRange.to
    ) {
      if (delta > 0 && listenPos.ayah >= listenRange.to) {
        listenStart(listenPos.surah, listenRange.from);
        toast('إعادة المقطع من الآية ' + arNum(listenRange.from), 1800);
        return;
      }
      if (delta < 0 && listenPos.ayah <= listenRange.from) {
        listenStart(listenPos.surah, listenRange.to);
        toast('العودة إلى آخر آية في المقطع: ' + arNum(listenRange.to), 1800);
        return;
      }
    }
    const g = globalAyahNumber(listenPos.surah, listenPos.ayah) + delta;
    if (g < 1) return;
    if (g > totalAyahCount()) {
      stopAyahPlayback();
      syncListenPlayState();
      syncListenProgress();
      toast('وصلت إلى نهاية المصحف');
      return;
    }
    const next = ayahFromGlobal(g);
    listenStart(next.surah, next.ayah);
  }

  function listenToggle() {
    if (ayahAudio && ayahAudio.dataset.key === listenKey() && ayahAudio.src) {
      if (ayahAudio.paused) {
        const p = ayahAudio.play();
        if (p && p.catch) {
          p.catch((err) => {
            if (!(err && err.name === 'AbortError')) listenStart(listenPos.surah, listenPos.ayah);
          });
        }
      } else {
        ayahAudio.pause();
      }
      return;
    }
    listenStart(listenPos.surah, listenPos.ayah);
  }

  function enterListenMode(pos) {
    if (radioSyncOn) radioSyncStop();
    if (hifzActive) exitHifzMode(true);
    if (tadabburActive) exitTadabburMode(true);
    if (!listenMode) {
      listenMode = true;
      const section = $('#quran');
      if (section) section.classList.add('is-listening');
      const card = $('#mushafView');
      if (card) card.classList.add('is-listening');
      const panel = $('#listenMode');
      if (panel) panel.hidden = false;
      const btn = $('#modeListen');
      if (btn) btn.setAttribute('aria-pressed', 'true');
    }
    if (pos && pos.surah) {
      listenPos = { surah: pos.surah, ayah: pos.ayah };
      syncListenUI();
      syncListenProgress();
    }
    const playBtn = $('#listenPlay');
    if (playBtn) playBtn.focus({ preventScroll: true });
  }

  function exitListenMode() {
    if (!listenMode) return;
    listenMode = false;
    stopAyahPlayback();
    const section = $('#quran');
    if (section) section.classList.remove('is-listening');
    const card = $('#mushafView');
    if (card) card.classList.remove('is-listening');
    const panel = $('#listenMode');
    if (panel) panel.hidden = true;
    const btn = $('#modeListen');
    if (btn) btn.setAttribute('aria-pressed', 'false');
    const s = listenPos.surah;
    const a = listenPos.ayah;
    state.surah = s;
    Store.set('lastSurah', s);
    syncSurahHeader(s);
    if (state.quranMode === 'pages' && window.QURAN_PAGES) {
      state.quranPageSurah = s;
      state.quranPage = pageOfAyah(s, a);
      renderQuranPage(state.quranPage, { keepSurah: true });
    } else {
      renderVerses();
    }
    setLastRead({ surah: s, ayah: a, page: pageOfAyah(s, a) });
    const target = document.querySelector('.verse[data-s="' + s + '"][data-a="' + a + '"]');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setAyahReciter(idx) {
    state.ayahReciter = clamp(Number(idx) || 0, 0, RECITERS.length - 1);
    const rec = RECITERS[state.ayahReciter];
    Store.set('ayahReciter', state.ayahReciter);
    if (rec) persistSetting('ayahReciterServer', rec.server);
    const added =
      '#ayahReciterSelect, #listenReciterSelect, #radioSyncReciter, #ruqyahReciter';
    $$(added).forEach((el) => {
      if (el && el.value !== String(state.ayahReciter)) el.value = String(state.ayahReciter);
    });
    closeReciterPanels();
    if (radioSyncOn) radioSyncPlayCurrent();
    else if (listenMode) listenStart(listenPos.surah, listenPos.ayah);
    else stopAyahPlayback();
    toast('قارئ الآيات: ' + ((rec && rec.name) || ''), 2400);
  }

  /* ------------------------- وضع الحفظ ------------------------- */

  const HIFZ_KINDS = ['hide-ayah', 'hide-words', 'complete', 'listen'];
  const HIFZ_LEVELS = { easy: 5, medium: 3, hard: 2 };
  let hifzActive = false;
  let hifzRevealed = false;
  let hifzAnswered = null;
  let hifzSession = { right: 0, wrong: 0 };

  function hifzKindLabel(kind) {
    if (kind === 'hide-words') return 'إخفاء كلمات محددة';
    if (kind === 'complete') return 'إكمال الآية';
    if (kind === 'listen') return 'الاستماع ثم تحديد الآية';
    return 'إخفاء الآية كاملة';
  }

  function hifzCfg() {
    const raw = Store.get('hifz', {});
    const cfg = raw && typeof raw === 'object' ? raw : {};
    const out = {
      surah: clamp(Number(cfg.surah) || 2, 1, 114),
      from: Math.max(1, Number(cfg.from) || 1),
      to: 0,
      juz: clamp(Number(cfg.juz) || 0, 0, 30),
      kind: HIFZ_KINDS.indexOf(cfg.kind) > -1 ? cfg.kind : 'hide-ayah',
      level: HIFZ_LEVELS[cfg.level] ? cfg.level : 'medium',
      idx: Math.max(0, Number(cfg.idx) || 0)
    };
    const count = Number((SURAH_META[out.surah - 1] || {}).count) || 1;
    const rawTo = Number(cfg.to) || 0;
    out.from = clamp(out.from, 1, count);
    out.to = rawTo > 0 ? clamp(rawTo, 1, count) : count;
    if (out.from > out.to) {
      const t = out.from;
      out.from = out.to;
      out.to = t;
    }
    return out;
  }

  function hifzSave(cfg) {
    Store.set('hifz', cfg);
  }

  function hifzScope(cfg) {
    cfg = cfg || hifzCfg();
    const out = [];
    if (cfg.juz && window.QURAN_PAGE_JUZ) {
      const juzs = window.QURAN_PAGE_JUZ;
      let first = 0;
      let last = 0;
      for (let p = 1; p < juzs.length; p++) {
        if (Number(juzs[p]) === Number(cfg.juz)) {
          if (!first) first = p;
          last = p;
        }
      }
      if (first && window.QURAN_TEXT) {
        buildPageIndex();
        const list1 = state.quranPageIndex[first] || [];
        const list2 = state.quranPageIndex[last] || [];
        const e1 = list1[0];
        const e2 = list2[list2.length - 1];
        if (e1 && e2) {
          const g1 = globalAyahNumber(e1[0] + 1, e1[1] + 1);
          const g2 = globalAyahNumber(e2[0] + 1, e2[1] + 1);
          for (let g = g1; g <= g2; g++) out.push(ayahFromGlobal(g));
          return out;
        }
      }
      return out;
    }
    const count = Number((SURAH_META[cfg.surah - 1] || {}).count) || 0;
    for (let a = cfg.from; a <= cfg.to && a <= count; a++) out.push({ surah: cfg.surah, ayah: a });
    return out;
  }

  function hifzVerse(s, a) {
    return (window.QURAN_TEXT && window.QURAN_TEXT[s - 1] && window.QURAN_TEXT[s - 1][a - 1]) || '';
  }

  function hifzWords(text) {
    return String(text || '').trim().split(/\s+/).filter(Boolean);
  }

  function hifzShuffle(list, seed) {
    const arr = list.slice();
    let x = ((Math.abs(Number(seed) || 1) * 2654435761) >>> 0) || 1;
    for (let i = arr.length - 1; i > 0; i--) {
      x = (x * 1664525 + 1013904223) >>> 0;
      const j = x % (i + 1);
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function hifzOtherAyahs(s, a, need, seed) {
    const out = [];
    const seen = {};
    seen[norm(hifzVerse(s, a))] = true;
    const count = Number((SURAH_META[s - 1] || {}).count) || 0;
    const candidates = [];
    for (let i = 1; i <= count; i++) {
      if (i !== a) candidates.push({ surah: s, ayah: i, text: hifzVerse(s, i) });
    }
    if (candidates.length < need + 2) {
      for (let ss = 1; ss <= 114 && candidates.length < 80; ss++) {
        if (ss === s) continue;
        const c = Number((SURAH_META[ss - 1] || {}).count) || 0;
        for (let i = 1; i <= c && i <= 6; i++) candidates.push({ surah: ss, ayah: i, text: hifzVerse(ss, i) });
      }
    }
    const shuffled = hifzShuffle(candidates, seed + s * 131 + a * 17);
    for (let i = 0; i < shuffled.length && out.length < need; i++) {
      const item = shuffled[i];
      if (!item.text) continue;
      const key = norm(item.text);
      if (seen[key]) continue;
      seen[key] = true;
      out.push(item);
    }
    return out;
  }

  function hifzRecord(s, a, ok) {
    let prog = Store.get('hifzProgress', {});
    if (!prog || typeof prog !== 'object' || Array.isArray(prog)) prog = {};
    const key = s + ':' + a;
    const item = prog[key] && typeof prog[key] === 'object' ? prog[key] : { right: 0, wrong: 0 };
    const right = Math.max(0, Number(item.right) || 0);
    const wrong = Math.max(0, Number(item.wrong) || 0);
    prog[key] = {
      right: ok ? right + 1 : right,
      wrong: ok ? wrong : wrong + 1,
      lastOk: !!ok,
      at: Date.now()
    };
    Store.set('hifzProgress', prog);
    if (!ok) {
      let mistakes = Store.get('hifzMistakes', []);
      if (!Array.isArray(mistakes)) mistakes = [];
      const found = mistakes.find((m) => m && Number(m.s) === s && Number(m.a) === a);
      if (found) {
        found.count = (Number(found.count) || 0) + 1;
        found.at = Date.now();
      } else {
        mistakes.unshift({ s: s, a: a, count: 1, at: Date.now() });
      }
      Store.set('hifzMistakes', mistakes.slice(0, 60));
    }
    if (ok) hifzSession.right++;
    else hifzSession.wrong++;
  }

  function hifzCurrentItem() {
    const cfg = hifzCfg();
    const scope = hifzScope(cfg);
    if (!scope.length) return null;
    return scope[((cfg.idx % scope.length) + scope.length) % scope.length];
  }

  function hifzRenderMistakes() {
    const box = $('#hifzMistakes');
    const cnt = $('#hifzMistakesCount');
    if (!box) return;
    let mistakes = Store.get('hifzMistakes', []);
    if (!Array.isArray(mistakes)) mistakes = [];
    mistakes = mistakes.filter((m) => m && Number(m.s) >= 1 && Number(m.a) >= 1);
    if (cnt) cnt.textContent = mistakes.length ? arNum(mistakes.length) + ' آية' : '';
    if (!mistakes.length) {
      box.innerHTML = '<p class="panel-hint">لا توجد آيات في قائمة المراجعة بعد — ستُضاف هنا أي آية تخطئ فيها.</p>';
      return;
    }
    box.innerHTML = mistakes.map((m) => {
      const meta = SURAH_META[Number(m.s) - 1] || {};
      const key = Number(m.s) + ':' + Number(m.a);
      return '<div class="hifz-mistake">' +
        '<span class="hifz-mistake-ref">سورة ' + esc(meta.name || '') + ' — الآية ' + arNum(m.a) + '</span>' +
        '<span class="hifz-mistake-count">' + arNum(Number(m.count) || 1) + ' خطأ</span>' +
        '<button type="button" class="text-btn" data-hifz-drill="' + key + '">تدرّب</button>' +
        '<button type="button" class="text-btn" data-hifz-mistake-remove="' + key + '">إزالة</button>' +
        '</div>';
    }).join('');
  }

  function hifzPaintSide(cfg, scope) {
    cfg = cfg || hifzCfg();
    scope = scope || hifzScope(cfg);
    const prog = Store.get('hifzProgress', {}) || {};
    let mastered = 0;
    let reviewed = 0;
    scope.forEach((it) => {
      const p = prog[it.surah + ':' + it.ayah];
      if (!p) return;
      if ((Number(p.right) || 0) + (Number(p.wrong) || 0) > 0) reviewed++;
      if (p.lastOk) mastered++;
    });
    const label = cfg.juz
      ? 'الجزء ' + arNum(cfg.juz)
      : 'سورة ' + ((SURAH_META[cfg.surah - 1] || {}).name || '') + ' (' + arNum(cfg.from) + '–' + arNum(cfg.to) + ')';
    const pEl = $('#hifzProgress');
    if (pEl) {
      pEl.textContent = 'النطاق: ' + label + ' • عدد الآيات: ' + arNum(scope.length) +
        ' • أتقنت: ' + arNum(mastered) + ' • راجعت: ' + arNum(reviewed) +
        ' • هذه الجلسة: ✓ ' + arNum(hifzSession.right) + ' / ✗ ' + arNum(hifzSession.wrong);
    }
    hifzRenderMistakes();
  }

  function hifzActionsHtml(cfg) {
    if (cfg.kind === 'hide-ayah' || cfg.kind === 'hide-words') {
      if (hifzAnswered) return '<button type="button" class="btn btn-gold" id="hifzNextBtn">الآية التالية</button>';
      if (!hifzRevealed) {
        return '<button type="button" class="btn btn-gold" id="hifzReveal">إظهار الآية</button>' +
          '<button type="button" class="btn btn-ghost" id="hifzNextBtn">تخطي</button>';
      }
      return '<button type="button" class="btn btn-gold" id="hifzRight">حفظتها ✓</button>' +
        '<button type="button" class="btn btn-ghost" id="hifzWrong">أخطأت ✗</button>';
    }
    if (hifzAnswered) return '<button type="button" class="btn btn-gold" id="hifzNextBtn">الآية التالية</button>';
    return '<button type="button" class="btn btn-ghost" id="hifzNextBtn">تخطي</button>';
  }

  function hifzExerciseHtml(cfg, s, a, text, words) {
    if (cfg.kind === 'hide-ayah') {
      if (!hifzRevealed) return '<div class="hifz-veil"><span>الآية مخفية — تذكّر نصّها ثم اضغط «إظهار الآية» للتحقق</span></div>';
      return '<p class="hifz-ayah-text">﴿ ' + esc(text) + ' ﴾</p>';
    }
    if (cfg.kind === 'hide-words') {
      const step = HIFZ_LEVELS[cfg.level] || 3;
      const n = Math.max(1, Math.round(words.length / step));
      const hideSet = {};
      for (let k = 1; k <= n; k++) {
        const at = Math.min(words.length - 1, Math.max(0, Math.round((k * words.length) / (n + 1))));
        hideSet[at] = true;
      }
      if (words.length && !Object.keys(hideSet).length) hideSet[words.length - 1] = true;
      return '<p class="hifz-ayah-text">' + words.map((w, i) => {
        if (!hideSet[i]) return esc(w);
        return hifzRevealed
          ? '<span class="hifz-revealed">' + esc(w) + '</span>'
          : '<span class="hifz-blank" aria-label="كلمة مخفية">⬚</span>';
      }).join(' ') + '</p>';
    }
    if (cfg.kind === 'complete') {
      const cut = words.length >= 3 ? Math.max(1, Math.min(words.length - 1, Math.round(words.length * 0.4))) : 0;
      const shown = words.slice(0, cut).join(' ');
      const rest = words.slice(cut).join(' ');
      const others = hifzOtherAyahs(s, a, 3, 7 + cut).map((o) => {
        const ow = hifzWords(o.text);
        const ocut = ow.length >= 3 ? Math.max(1, Math.min(ow.length - 1, Math.round(ow.length * 0.4))) : 0;
        return { text: ow.slice(ocut).join(' '), ok: false };
      });
      const opts = hifzShuffle([{ text: rest, ok: true }].concat(others), s * 31 + a * 7 + cut + 1);
      return '<p class="hifz-ayah-text">﴿ ' + esc(shown) + ' <span class="hifz-blank">…</span> ﴾</p>' +
        '<div class="hifz-options" role="group" aria-label="اختر تكملة الآية">' + opts.map((o, i) =>
          '<button type="button" class="hifz-option" data-hifz-opt="' + i + '" data-ok="' + (o.ok ? '1' : '0') + '">' + esc(o.text) + '</button>').join('') +
        '</div>';
    }
    const others = hifzOtherAyahs(s, a, 3, 13 + words.length);
    const opts = hifzShuffle([{ s: s, a: a, text: text, ok: true }].concat(others.map((o) => ({ s: o.surah, a: o.ayah, text: o.text, ok: false }))), s * 53 + a * 11 + 3);
    return '<p class="hifz-sub">استمع إلى الآية ثم حدد أي آية سمعتها:</p>' +
      '<button type="button" class="btn btn-gold hifz-replay" id="hifzReplay">إعادة السماع</button>' +
      '<div class="hifz-options" role="group" aria-label="اختر الآية التي سمعتها">' + opts.map((o, i) =>
        '<button type="button" class="hifz-option" data-hifz-opt="' + i + '" data-ok="' + (o.ok ? '1' : '0') + '"><b>' +
        esc(((SURAH_META[o.s - 1] || {}).name || '') + ' — ' + arNum(o.a)) + '</b><span>' + esc(o.text) + '</span></button>').join('') +
      '</div>';
  }

  function hifzSyncControls(cfg) {
    cfg = cfg || hifzCfg();
    const surahSel = $('#hifzSurah');
    if (surahSel) {
      if (!surahSel.options.length) {
        surahSel.innerHTML = SURAH_META.map((m, i) => '<option value="' + (i + 1) + '">' + esc(arNum(i + 1) + '. سورة ' + (m.name || '')) + '</option>').join('');
      }
      surahSel.value = String(cfg.surah);
    }
    const juzSel = $('#hifzJuz');
    if (juzSel) {
      if (!juzSel.options.length) {
        let html = '<option value="0">نطاق السورة</option>';
        for (let j = 1; j <= 30; j++) html += '<option value="' + j + '">الجزء ' + arNum(j) + '</option>';
        juzSel.innerHTML = html;
      }
      juzSel.value = String(cfg.juz);
    }
    const fromEl = $('#hifzFrom');
    const toEl = $('#hifzTo');
    if (fromEl) {
      fromEl.value = String(cfg.from);
      fromEl.disabled = !!cfg.juz;
    }
    if (toEl) {
      toEl.value = String(cfg.to);
      toEl.disabled = !!cfg.juz;
    }
    const kindSel = $('#hifzKind');
    if (kindSel) kindSel.value = cfg.kind;
    const levelSel = $('#hifzLevel');
    if (levelSel) levelSel.value = cfg.level;
  }

  function renderHifzExercise(keep) {
    const stage = $('#hifzStage');
    if (!stage || !hifzActive) return;
    if (!window.QURAN_TEXT) {
      stage.innerHTML = '<p class="panel-hint">جارٍ تحميل نص المصحف…</p>';
      ensureQuran().then(() => { if (hifzActive) renderHifzExercise(keep); }).catch(() => {});
      return;
    }
    if (!keep) {
      hifzRevealed = false;
      hifzAnswered = null;
    }
    const cfg = hifzCfg();
    const scope = hifzScope(cfg);
    if (!scope.length) {
      stage.innerHTML = '<p class="panel-hint">لا توجد آيات في النطاق المحدد. اختر سورة ونطاقًا صحيحًا.</p>';
      hifzPaintSide(cfg, scope);
      return;
    }
    const idx = ((cfg.idx % scope.length) + scope.length) % scope.length;
    const item = scope[idx];
    const s = item.surah;
    const a = item.ayah;
    const text = hifzVerse(s, a);
    const words = hifzWords(text);
    const meta = SURAH_META[s - 1] || {};
    stage.innerHTML = '<div class="hifz-exercise" data-s="' + s + '" data-a="' + a + '" data-kind="' + cfg.kind + '">' +
      '<div class="hifz-exercise-head">' +
      '<span class="hifz-ref">سورة ' + esc(meta.name || '') + ' — الآية ' + arNum(a) + '</span>' +
      '<span class="hifz-kind-label">' + esc(hifzKindLabel(cfg.kind)) + '</span>' +
      '<span class="hifz-pos">' + arNum(idx + 1) + ' من ' + arNum(scope.length) + '</span>' +
      '</div>' +
      '<div class="hifz-verse notranslate" translate="no" id="hifzVerseBox">' + hifzExerciseHtml(cfg, s, a, text, words) + '</div>' +
      '<div class="hifz-feedback" id="hifzFeedback" aria-live="polite"></div>' +
      '<div class="hifz-actions">' + hifzActionsHtml(cfg) + '</div>' +
      '</div>';
    if (hifzAnswered) {
      const fb = $('#hifzFeedback');
      if (fb) {
        fb.className = 'hifz-feedback ' + (hifzAnswered === 'right' ? 'is-ok' : 'is-bad');
        fb.textContent = hifzAnswered === 'right'
          ? 'أحسنت — سُجّل حفظك لهذه الآية.'
          : 'سجّلنا الآية في قائمة المراجعة لتعود إليها.';
      }
    }
    hifzPaintSide(cfg, scope);
    if (cfg.kind === 'listen' && !keep) playAyah(s, a, null, true);
  }

  function hifzStep(delta) {
    const cfg = hifzCfg();
    const scope = hifzScope(cfg);
    if (!scope.length) return;
    const cur = ((cfg.idx % scope.length) + scope.length) % scope.length;
    let nextIdx = cur + delta;
    if (nextIdx >= scope.length) {
      nextIdx = 0;
      toast('أتممت نطاق الحفظ — نبدأ دورة جديدة من أول النطاق');
    } else if (nextIdx < 0) {
      nextIdx = scope.length - 1;
    }
    cfg.idx = nextIdx;
    hifzSave(cfg);
    stopAyahPlayback();
    renderHifzExercise();
  }

  function hifzAssess(ok) {
    const it = hifzCurrentItem();
    if (!it) return;
    hifzRecord(it.surah, it.ayah, ok);
    hifzAnswered = ok ? 'right' : 'wrong';
    renderHifzExercise(true);
  }

  function hifzChooseOption(opt) {
    if (hifzAnswered) return;
    const it = hifzCurrentItem();
    const stage = $('#hifzStage');
    if (!it || !stage) return;
    const ok = opt.dataset.ok === '1';
    hifzRecord(it.surah, it.ayah, ok);
    hifzAnswered = ok ? 'right' : 'wrong';
    $$('.hifz-option', stage).forEach((b) => {
      if (b.dataset.ok === '1') b.classList.add('is-correct');
      b.disabled = true;
    });
    if (!ok) {
      opt.classList.add('is-wrong');
      stopAyahPlayback();
    }
    const fb = $('#hifzFeedback');
    if (fb) {
      fb.className = 'hifz-feedback ' + (ok ? 'is-ok' : 'is-bad');
      fb.textContent = ok
        ? 'إجابة صحيحة — أحسنت.'
        : 'إجابة غير صحيحة — الإجابة الصحيحة معلَّمة، والآية أُضيفت لقائمة المراجعة.';
    }
    const actions = $('.hifz-actions', stage);
    if (actions) actions.innerHTML = hifzActionsHtml(hifzCfg());
    hifzPaintSide(hifzCfg(), hifzScope());
  }

  function enterHifzMode() {
    if (listenMode) exitListenMode();
    if (tadabburActive) exitTadabburMode(true);
    if (radioSyncOn) radioSyncStop();
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    stopAyahPlayback();
    hifzActive = true;
    hifzSession = { right: 0, wrong: 0 };
    const section = $('#quran');
    if (section) section.classList.add('is-hifz');
    const card = $('#mushafView');
    if (card) card.classList.add('is-hifz');
    const panel = $('#hifzMode');
    if (panel) panel.hidden = false;
    const btn = $('#modeHifz');
    if (btn) btn.setAttribute('aria-pressed', 'true');
    const cfg = hifzCfg();
    hifzSyncControls(cfg);
    renderHifzExercise();
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function exitHifzMode(skipRender) {
    if (!hifzActive) return;
    hifzActive = false;
    stopAyahPlayback();
    const section = $('#quran');
    if (section) section.classList.remove('is-hifz');
    const card = $('#mushafView');
    if (card) card.classList.remove('is-hifz');
    const panel = $('#hifzMode');
    if (panel) panel.hidden = true;
    const btn = $('#modeHifz');
    if (btn) btn.setAttribute('aria-pressed', 'false');
    if (skipRender) return;
    renderVerses();
  }

  /* ------------------------- وضع التدبر ------------------------- */

  let tadabburActive = false;
  let tadabburPos = { surah: 1, ayah: 1 };
  let tadabburRequest = 0;
  let tadabburRelatedCache = {};

  const TADABBUR_STOP = new Set(
    ('الله من في علي الي عن ان انا انت انتم انكن انها انه انهم انما اني انك انكم نحن هم هن هو هي هذا هذه هذان هؤلاء ذلك ذلكم تلك اولئك الذي التي الذين اللذين اللاتي ما لا لم لن لما لو لولا يا ايها اي ايما ماذا كيف اين متى حيث ثم او ام بل قد لقد كان كانت كانا كانوا كنت كنتم كنا يكون تكون يكونون كل كلما بعض غير بعد قبل عند بين حتي اذا اذ اذن الا اما به بها بهم له لها لهم لهن لكم لنا لك لي مع معه معهم عنه عنها عنهم عني اليها اليه اليهم الينا علينا عليه عليها عليهم عليك فيه فيها فيهم فينا منه منها منهم منا منكم مما بما كما فيما عما اليس ليس لست ليست ولا وما ومن وفي وعلي ولكي كي ربكم ربك ربنا ربي ربنا ارايت ارايتم قل قول يقول قال قالوا قيل اجل بلي نعم كلا').split(/\s+/).filter(Boolean)
  );

  function tadabburCleanTokens(text) {
    return norm(text).replace(/[^\u0621-\u064Aa-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  }

  function tadabburRelated(s, a, limit) {
    const cacheKey = s + ':' + a + ':' + (limit || 6);
    if (tadabburRelatedCache[cacheKey]) return tadabburRelatedCache[cacheKey];
    const out = [];
    if (!window.QURAN_TEXT) return out;
    const keys = [];
    const addKey = (v) => {
      if (v.length >= 3 && !TADABBUR_STOP.has(v) && keys.indexOf(v) === -1) keys.push(v);
    };
    tadabburCleanTokens(hifzVerse(s, a)).forEach((t) => {
      if (TADABBUR_STOP.has(t)) return;
      addKey(t);
      if (/^(و|ف|ب|ك|ل)/.test(t) && t.length >= 4) addKey(t.slice(1));
      if (/^ال/.test(t) && t.length >= 4) addKey(t.slice(2));
      if (/^(وال|فال|بال|كال|لل)/.test(t) && t.length >= 5) addKey(t.replace(/^(وال|فال|بال|كال|لل)/, ''));
    });
    if (!keys.length) return out;
    const keySet = new Set(keys);
    const scored = [];
    for (let si = 0; si < window.QURAN_TEXT.length; si++) {
      const ayat = window.QURAN_TEXT[si] || [];
      for (let ai = 0; ai < ayat.length; ai++) {
        if (si + 1 === s && ai + 1 === a) continue;
        const words = tadabburCleanTokens(ayat[ai]);
        let score = 0;
        const seen = {};
        words.forEach((w) => {
          if (seen[w]) return;
          let hit = keySet.has(w);
          if (!hit && /^(و|ف|ب|ك|ل)/.test(w) && w.length >= 4) hit = keySet.has(w.slice(1));
          if (!hit && /^ال/.test(w) && w.length >= 4) hit = keySet.has(w.slice(2));
          if (!hit && /^(وال|فال|بال|كال|لل)/.test(w) && w.length >= 5) hit = keySet.has(w.replace(/^(وال|فال|بال|كال|لل)/, ''));
          if (hit) {
            seen[w] = true;
            score++;
          }
        });
        if (score >= 2) scored.push({ s: si + 1, a: ai + 1, score: score, text: ayat[ai] });
      }
    }
    scored.sort((x, y) => y.score - x.score || Math.abs(x.s - s) - Math.abs(y.s - s) || x.s - y.s || x.a - y.a);
    const res = scored.slice(0, limit || 6);
    tadabburRelatedCache[cacheKey] = res;
    return res;
  }

  function fillTadabburControls() {
    const surahSel = $('#tadabburSurah');
    if (surahSel && !surahSel.options.length) {
      surahSel.innerHTML = SURAH_META.map((m, i) => '<option value="' + (i + 1) + '">' + esc(arNum(i + 1) + '. سورة ' + (m.name || '')) + '</option>').join('');
    }
    const bookSel = $('#tadabburTafsirBook');
    if (bookSel && !bookSel.options.length) {
      bookSel.innerHTML = TAFSIRS.length
        ? TAFSIRS.map((t) => '<option value="' + esc(t.slug) + '">' + esc(t.name + ' — ' + t.author) + '</option>').join('')
        : '<option value="">لا توجد كتب متاحة</option>';
    }
  }

  function renderTadabburTafsir() {
    const box = $('#tadabburTafsir');
    if (!box) return;
    const s = tadabburPos.surah;
    const a = tadabburPos.ayah;
    if (!TAFSIRS.some((t) => t.slug === state.tafsir)) state.tafsir = TAFSIRS[0] ? TAFSIRS[0].slug : '';
    const slug = state.tafsir;
    const sel = $('#tadabburTafsirBook');
    if (sel && slug && sel.value !== slug) sel.value = slug;
    if (!slug) {
      box.innerHTML = '<p class="tafsir-empty">ملف كتب التفسير غير متاح — أعد تحميل الصفحة.</p>';
      return;
    }
    const req = ++tadabburRequest;
    box.innerHTML = '<p class="tafsir-loading">جارٍ تحميل التفسير…</p>';
    fetchTafsirEdition(slug, s)
      .then((map) => {
        if (req !== tadabburRequest || !tadabburActive) return;
        const text = map[a] ? plainTafsir(map[a]) : '';
        if (!text) {
          box.innerHTML = '<p class="tafsir-empty">هذا الكتاب لا يتضمن تفسيرًا لهذه الآية. جرّب اختيار كتاب آخر من القائمة.</p>';
          return;
        }
        box.innerHTML = '';
        text.split(/\n{2,}/).forEach((part) => {
          if (!part.trim()) return;
          const p = document.createElement('p');
          p.className = 'tafsir-para';
          p.textContent = part.trim();
          box.appendChild(p);
        });
        const book = tafsirBySlug(slug);
        const src = document.createElement('p');
        src.className = 'tadabbur-source';
        src.textContent = 'المصدر: ' + ((book && book.name) || slug) + (book && book.author ? ' — ' + book.author : '');
        box.appendChild(src);
      })
      .catch(() => {
        if (req !== tadabburRequest || !tadabburActive) return;
        box.innerHTML = '<p class="tafsir-empty">تعذر تحميل التفسير. تأكد من اتصال الإنترنت ثم أعد المحاولة.</p>' +
          '<button class="btn btn-ghost" type="button" id="tadabburTafsirRetry">إعادة المحاولة</button>';
      });
  }

  function renderTadabburNuzul(s, a) {
    const box = $('#tadabburNuzul');
    if (!box) return;
    const db = window.TADABBUR_DATA && typeof window.TADABBUR_DATA === 'object' ? window.TADABBUR_DATA : {};
    const entry = db[s + ':' + a] || null;
    const parts = [];
    if (entry && entry.sabab && entry.sabab.text) {
      parts.push('<div class="tadabbur-nuzul-item"><strong>سبب النزول</strong><p>' + esc(entry.sabab.text) + '</p>' +
        (entry.sabab.source ? '<small>المصدر: ' + esc(entry.sabab.source) + '</small>' : '') + '</div>');
    }
    if (entry && Array.isArray(entry.fawaid) && entry.fawaid.length) {
      parts.push('<div class="tadabbur-nuzul-item"><strong>فوائد مستخرجة</strong><ul>' + entry.fawaid.map((f) => {
        if (typeof f === 'string') return '<li>' + esc(f) + '</li>';
        return '<li>' + esc((f && f.text) || '') + (f && f.source ? ' <small>(' + esc(f.source) + ')</small>' : '') + '</li>';
      }).join('') + '</ul></div>');
    }
    if (parts.length) {
      box.innerHTML = parts.join('');
      return;
    }
    box.innerHTML = '<p class="tafsir-empty">لم يُضَف بعد لهذه الآية سبب نزول ثابت أو فوائد موثّقة في البيانات المضمّنة، والتزامًا بعدم إيراد محتوى غير موثّق لا نعرض هنا شيئًا من عندنا. يمكنك الرجوع إلى التفسير المجاور.</p>';
  }

  function renderTadabburRelated(s, a) {
    const box = $('#tadabburRelated');
    if (!box) return;
    const list = tadabburRelated(s, a, 6);
    if (!list.length) {
      box.innerHTML = '<p class="panel-hint">لم نجد آيات أخرى تشترك مع هذه الآية في كلمات مميزة بما يكفي.</p>';
      return;
    }
    box.innerHTML = list.map((r) => {
      const nm = (SURAH_META[r.s - 1] || {}).name || '';
      return '<button type="button" class="tadabbur-related-item" data-tadabbur-go="' + r.s + ':' + r.a + '">' +
        '<span class="tadabbur-related-ref">سورة ' + esc(nm) + ' — الآية ' + arNum(r.a) + '</span>' +
        '<span class="tadabbur-related-text">﴿ ' + esc(r.text) + ' ﴾</span></button>';
    }).join('');
  }

  function renderTadabburNote(s, a) {
    const ta = $('#tadabburNote');
    const st = $('#tadabburNoteState');
    const note = noteFor(s, a);
    if (ta) ta.value = note ? note.text : '';
    if (st) st.textContent = note ? 'محفوظة — آخر تحديث ' + markDate(note.updatedAt) : '';
  }

  function saveTadabburNote() {
    const ta = $('#tadabburNote');
    if (!ta) return;
    const s = tadabburPos.surah;
    const a = tadabburPos.ayah;
    const text = ta.value.trim();
    if (!text) {
      toast('اكتب الملاحظة أولًا');
      ta.focus();
      return;
    }
    saveQuranNote(s, a, text);
    renderTadabburNote(s, a);
    toast('حُفظت ملاحظتك على ' + ayahRefLabel(s, a));
  }

  function renderTadabbur() {
    if (!tadabburActive) return;
    const s = tadabburPos.surah;
    const a = tadabburPos.ayah;
    const meta = SURAH_META[s - 1] || {};
    const sel = $('#tadabburSurah');
    if (sel && sel.value !== String(s)) sel.value = String(s);
    const title = $('#tadabburTitle');
    if (title) title.textContent = 'سورة ' + (meta.name || '') + ' — الآية ' + arNum(a) + ' من ' + arNum(meta.count || 1);
    const prev = $('#tadabburPrev');
    if (prev) prev.disabled = s <= 1 && a <= 1;
    const next = $('#tadabburNext');
    if (next) next.disabled = s >= 114 && a >= (meta.count || 1);
    if (!window.QURAN_TEXT) {
      ensureQuran().then(() => { if (tadabburActive) renderTadabbur(); }).catch(() => {});
      return;
    }
    const verse = hifzVerse(s, a);
    const vEl = $('#tadabburVerse');
    if (vEl) vEl.textContent = '﴿ ' + verse + ' ﴾';
    setLastRead({ surah: s, ayah: a, page: pageOfAyah(s, a) });
    renderTadabburTafsir();
    renderTadabburNuzul(s, a);
    renderTadabburRelated(s, a);
    renderTadabburNote(s, a);
  }

  function tadabburGo(s, a) {
    s = clamp(Number(s) || 1, 1, 114);
    const count = Number((SURAH_META[s - 1] || {}).count) || 1;
    a = clamp(Number(a) || 1, 1, count);
    tadabburPos = { surah: s, ayah: a };
    renderTadabbur();
  }

  function tadabburStep(delta) {
    if (!window.QURAN_TEXT) return;
    let s = tadabburPos.surah;
    let a = tadabburPos.ayah;
    if (delta < 0) {
      if (a > 1) a--;
      else if (s > 1) {
        s--;
        a = Number((SURAH_META[s - 1] || {}).count) || 1;
      }
    } else {
      const count = Number((SURAH_META[s - 1] || {}).count) || 1;
      if (a < count) a++;
      else if (s < 114) {
        s++;
        a = 1;
      }
    }
    tadabburGo(s, a);
  }

  function enterTadabburMode() {
    if (listenMode) exitListenMode();
    if (hifzActive) exitHifzMode(true);
    if (radioSyncOn) radioSyncStop();
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    stopAyahPlayback();
    tadabburActive = true;
    const startA = state.lastRead && state.lastRead.surah === state.surah ? state.lastRead.ayah : 1;
    tadabburPos = { surah: state.surah, ayah: startA };
    const section = $('#quran');
    if (section) section.classList.add('is-tadabbur');
    const card = $('#mushafView');
    if (card) card.classList.add('is-tadabbur');
    const panel = $('#tadabburMode');
    if (panel) panel.hidden = false;
    const btn = $('#modeTadabbur');
    if (btn) btn.setAttribute('aria-pressed', 'true');
    fillTadabburControls();
    renderTadabbur();
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function exitTadabburMode(skipRender) {
    if (!tadabburActive) return;
    tadabburActive = false;
    tadabburRequest++;
    const section = $('#quran');
    if (section) section.classList.remove('is-tadabbur');
    const card = $('#mushafView');
    if (card) card.classList.remove('is-tadabbur');
    const panel = $('#tadabburMode');
    if (panel) panel.hidden = true;
    const btn = $('#modeTadabbur');
    if (btn) btn.setAttribute('aria-pressed', 'false');
    if (skipRender) return;
    state.surah = tadabburPos.surah;
    Store.set('lastSurah', state.surah);
    syncSurahHeader(state.surah);
    if (state.quranMode === 'pages' && window.QURAN_PAGES) {
      state.quranPageSurah = state.surah;
      state.quranPage = pageOfAyah(state.surah, tadabburPos.ayah);
      renderQuranPage(state.quranPage, { keepSurah: true });
    } else {
      renderVerses();
    }
  }

  function initStudyModes() {
    const hifzBtn = $('#modeHifz');
    if (hifzBtn) hifzBtn.addEventListener('click', () => { if (hifzActive) exitHifzMode(false); else enterHifzMode(); });
    const tadaBtn = $('#modeTadabbur');
    if (tadaBtn) tadaBtn.addEventListener('click', () => { if (tadabburActive) exitTadabburMode(false); else enterTadabburMode(); });
    const hifzExit = $('#hifzExit');
    if (hifzExit) hifzExit.addEventListener('click', () => exitHifzMode(false));
    const tadaExit = $('#tadabburExit');
    if (tadaExit) tadaExit.addEventListener('click', () => exitTadabburMode(false));

    const hs = $('#hifzSurah');
    if (hs) hs.addEventListener('change', () => {
      const cfg = hifzCfg();
      cfg.surah = clamp(Number(hs.value) || 1, 1, 114);
      const count = Number((SURAH_META[cfg.surah - 1] || {}).count) || 1;
      cfg.juz = 0;
      cfg.from = 1;
      cfg.to = count;
      cfg.idx = 0;
      hifzSave(cfg);
      stopAyahPlayback();
      hifzSyncControls(cfg);
      renderHifzExercise();
    });
    const hj = $('#hifzJuz');
    if (hj) hj.addEventListener('change', () => {
      const cfg = hifzCfg();
      cfg.juz = clamp(Number(hj.value) || 0, 0, 30);
      cfg.idx = 0;
      hifzSave(cfg);
      stopAyahPlayback();
      hifzSyncControls(cfg);
      renderHifzExercise();
    });
    const applyRange = () => {
      const cfg = hifzCfg();
      const count = Number((SURAH_META[cfg.surah - 1] || {}).count) || 1;
      const fromEl = $('#hifzFrom');
      const toEl = $('#hifzTo');
      let from = clamp(parseInt(latinDigits((fromEl && fromEl.value) || ''), 10) || cfg.from, 1, count);
      let to = clamp(parseInt(latinDigits((toEl && toEl.value) || ''), 10) || cfg.to, 1, count);
      if (from > to) {
        const t = from;
        from = to;
        to = t;
      }
      cfg.from = from;
      cfg.to = to;
      cfg.juz = 0;
      cfg.idx = 0;
      hifzSave(cfg);
      stopAyahPlayback();
      hifzSyncControls(cfg);
      renderHifzExercise();
    };
    ['#hifzFrom', '#hifzTo'].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener('change', applyRange);
    });
    const hk = $('#hifzKind');
    if (hk) hk.addEventListener('change', () => {
      const cfg = hifzCfg();
      cfg.kind = HIFZ_KINDS.indexOf(hk.value) > -1 ? hk.value : 'hide-ayah';
      hifzSave(cfg);
      stopAyahPlayback();
      renderHifzExercise();
    });
    const hl = $('#hifzLevel');
    if (hl) hl.addEventListener('change', () => {
      const cfg = hifzCfg();
      cfg.level = HIFZ_LEVELS[hl.value] ? hl.value : 'medium';
      hifzSave(cfg);
      stopAyahPlayback();
      renderHifzExercise();
    });
    const hRestart = $('#hifzRestart');
    if (hRestart) hRestart.addEventListener('click', () => {
      const cfg = hifzCfg();
      cfg.idx = 0;
      hifzSave(cfg);
      hifzSession = { right: 0, wrong: 0 };
      stopAyahPlayback();
      renderHifzExercise();
      toast('بدأنا النطاق من أول آية');
    });
    const hPrev = $('#hifzPrev');
    if (hPrev) hPrev.addEventListener('click', () => hifzStep(-1));
    const hNext = $('#hifzNext');
    if (hNext) hNext.addEventListener('click', () => hifzStep(1));
    const hStage = $('#hifzStage');
    if (hStage) hStage.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#hifzReplay')) {
        const it = hifzCurrentItem();
        if (it) playAyah(it.surah, it.ayah, null, true);
        return;
      }
      if (t.closest('#hifzReveal')) {
        hifzRevealed = true;
        renderHifzExercise(true);
        return;
      }
      if (t.closest('#hifzRight')) { hifzAssess(true); return; }
      if (t.closest('#hifzWrong')) { hifzAssess(false); return; }
      if (t.closest('#hifzNextBtn')) { hifzStep(1); return; }
      const opt = t.closest('.hifz-option');
      if (opt) hifzChooseOption(opt);
    });
    const hMistakes = $('#hifzMistakes');
    if (hMistakes) hMistakes.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const drill = t.closest('[data-hifz-drill]');
      if (drill) {
        const parts = String(drill.dataset.hifzDrill || '').split(':');
        const s = clamp(Number(parts[0]) || 1, 1, 114);
        const a = Math.max(1, Number(parts[1]) || 1);
        const cfg = hifzCfg();
        cfg.juz = 0;
        cfg.surah = s;
        cfg.from = a;
        cfg.to = a;
        cfg.idx = 0;
        hifzSave(cfg);
        stopAyahPlayback();
        hifzSyncControls(cfg);
        renderHifzExercise();
        return;
      }
      const rm = t.closest('[data-hifz-mistake-remove]');
      if (rm) {
        const parts = String(rm.dataset.hifzMistakeRemove || '').split(':');
        const s = Number(parts[0]);
        const a = Number(parts[1]);
        let mistakes = Store.get('hifzMistakes', []);
        if (!Array.isArray(mistakes)) mistakes = [];
        Store.set('hifzMistakes', mistakes.filter((m) => !(m && Number(m.s) === s && Number(m.a) === a)));
        hifzRenderMistakes();
        toast('أُزيلت الآية من قائمة المراجعة');
      }
    });

    const ts = $('#tadabburSurah');
    if (ts) ts.addEventListener('change', () => tadabburGo(Number(ts.value), 1));
    const tb = $('#tadabburTafsirBook');
    if (tb) tb.addEventListener('change', () => {
      if (!tafsirBySlug(tb.value)) return;
      state.tafsir = tb.value;
      persistSetting('tafsir', state.tafsir);
      const mainSel = $('#tafsirSelect');
      if (mainSel) mainSel.value = state.tafsir;
      renderTadabburTafsir();
    });
    const tPrev = $('#tadabburPrev');
    if (tPrev) tPrev.addEventListener('click', () => tadabburStep(-1));
    const tNext = $('#tadabburNext');
    if (tNext) tNext.addEventListener('click', () => tadabburStep(1));
    const tFull = $('#tadabburOpenFull');
    if (tFull) tFull.addEventListener('click', () => openTafsir(tadabburPos.surah, tadabburPos.ayah));
    const tBox = $('#tadabburTafsir');
    if (tBox) tBox.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#tadabburTafsirRetry')) renderTadabburTafsir();
    });
    const tRel = $('#tadabburRelated');
    if (tRel) tRel.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-tadabbur-go]') : null;
      if (!btn) return;
      const parts = String(btn.dataset.tadabburGo || '').split(':');
      tadabburGo(Number(parts[0]), Number(parts[1]));
    });
    const tSave = $('#tadabburNoteSave');
    if (tSave) tSave.addEventListener('click', saveTadabburNote);
    const tDel = $('#tadabburNoteDelete');
    if (tDel) {
      tDel.addEventListener('click', () => {
        const s = tadabburPos.surah;
        const a = tadabburPos.ayah;
        if (!noteFor(s, a)) {
          toast('لا توجد ملاحظة محفوظة لهذه الآية');
          return;
        }
        deleteQuranNote(s, a);
        renderTadabburNote(s, a);
        toast('حُذفت الملاحظة');
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (document.querySelector('dialog[open]')) return;
      if (hifzActive) exitHifzMode(false);
      else if (tadabburActive) exitTadabburMode(false);
    });
  }

  /* ------------------------- متابعة الآيات مع الإذاعة ------------------------- */

  const TRANS_CDNS = [
    'https://raw.githubusercontent.com/fawazahmed0/quran-api/1/editions/',
    'https://cdn.statically.io/gh/fawazahmed0/quran-api/1/editions/'
  ];

  /* ترجمات القرآن حسب لغة الواجهة (مصدر: مشروع quran-api المفتوح) */
  const QURAN_TRANSLATIONS = {
    en: { e: 'eng_abdelhaleem', label: 'عبدالحليم — إنجليزي' },
    fr: { e: 'fra_muhammadhamidul', label: 'محمد حميد الله — فرنسي' },
    es: { e: 'spa_abdulqadermouhe', label: 'عبدالقادر مغيد — إسباني' },
    de: { e: 'deu_aburidamuhammad', label: 'أبو رضا محمد — ألماني' },
    it: { e: 'ita_hamzarobertopic', label: 'حمزة بيكاردو — إيطالي' },
    pt: { e: 'por_helminasr', label: 'حلمي نصر — برتغالي' },
    ru: { e: 'rus_elmirkuliev', label: 'إلمير كولييف — روسي' },
    tr: { e: 'tur_alibulac', label: 'علي بولاج — تركي' },
    ur: { e: 'urd_fatehmuhammadja', label: 'فتح محمد جالندري — أردي', rtl: true },
    id: { e: 'ind_muhammadquraish', label: 'قريش شهاب — إندونيسي' },
    ms: { e: 'msa_abdullahmuhamma', label: 'عبدالله محمد — ماليزي' },
    bn: { e: 'ben_muhiuddinkhan', label: 'محيي الدين خان — بنغالي' },
    fa: { e: 'fas_abdolmohammaday', label: 'عبدالمحمد آياتي — فارسي', rtl: true },
    hi: { e: 'hin_suhelfarooqkhan', label: 'سهيل فاروق خان — هندي' },
    sw: { e: 'swa_abdullahmuhamma', label: 'عبدالله محمد — سواحيلي' },
    az: { e: 'aze_alikhanmusayev', label: 'علي خان موساييف — أذري' },
    bs: { e: 'bos_korkut', label: 'بسيم كوركوت — بوسني' },
    nl: { e: 'nld_fredleemhuis', label: 'فريد ليمهاوس — هولندي' },
    sv: { e: 'swe_knutbernstrom', label: 'كنوت برنستروم — سويدي' },
    no: { e: 'nor_einarberg', label: 'أينار بيرغ — نرويجي' },
    da: { e: 'dan_vandetaal', label: 'فان دي تال — دنماركي' },
    fi: { e: 'fin_unknown', label: 'ترجمة فنلندية' },
    pl: { e: 'pol_jozefabielawski', label: 'يوزف بييلافسكي — بولندي' },
    ro: { e: 'ron_georgegrigore', label: 'جورج غريغوري — روماني' },
    cs: { e: 'ces_prekladihrbek', label: 'إيفان هربك — تشيكي' },
    iw: { e: 'heb_darusalamhousei', label: 'دار السلام — عبري', rtl: true },
    he: { e: 'heb_darusalamhousei', label: 'دار السلام — عبري', rtl: true },
    ja: { e: 'jpn_ryoichimita', label: 'ريويتشي ميتا — ياباني' },
    ko: { e: 'kor_hamidchoi', label: 'حامد تشوي — كوري' },
    zh: { e: 'zho_majian', label: 'ما جيان — صيني' },
    th: { e: 'tha_kingfahadquranc', label: 'مجمع الملك فهد — تايلاندي' },
    vi: { e: 'vie_hassanabdulkari', label: 'حسن عبدالكريم — فيتنامي' },
    ml: { e: 'mal_abdulhameedmada', label: 'عبدالحميد ماداثيل — ماليالامي' },
    ta: { e: 'tam_abdulhameedbaqa', label: 'عبدالحميد باقوي — تاميلي' },
    te: { e: 'tel_abdulraheemmoha', label: 'عبدالرحيم محمد — تيلوغوي' },
    uk: { e: 'ukr_mykhayloyakubov', label: 'ميخايلو ياكوبوف — أوكراني' },
    bg: { e: 'bul_tzvetantheophan', label: 'تسفيتان تيوفانوف — بلغاري' },
    hr: { e: 'hrv_unknown', label: 'ترجمة كرواتية' },
    sr: { e: 'srp_rowwadtranslati', label: 'رواد الترجمة — صربي' },
    sk: { e: 'slk_hadiabdollahian', label: 'هادي عبداللهيان — سلوفاكي' },
    hu: { e: 'hun_drahmedabdelrah', label: 'د. أحمد عبدالرحمن — هنغاري' },
    so: { e: 'som_abdullahhasanja', label: 'عبدالله حسن جامع — صومالي' },
    ku: { e: 'kur_burhanmuhammada', label: 'برهان محمد أمين — كردي', rtl: true },
    ps: { e: 'pus_abdulwalikhan', label: 'عبدالولي خان — بشتو', rtl: true },
    sd: { e: 'snd_tajmehmoodamrot', label: 'تاج محمود أمروتي — سندي', rtl: true },
    ug: { e: 'uig_shaykhmuhammads', label: 'الشيخ محمد صالح — أويغوري', rtl: true },
    am: { e: 'amh_muhammedsadiqan', label: 'محمد صادق — أمهري' },
    yo: { e: 'yor_shaykhaburahima', label: 'الشيخ أبو رحيمة — يوروبا' },
    ha: { e: 'hau_abubakarmahmood', label: 'أبو بكر محمود — هوسا' },
    kk: { e: 'kaz_khalifahaltai', label: 'خليفة الطائي — كازاخي' },
    uz: { e: 'uzb_alauddinmansour', label: 'علاء الدين منصور — أوزبكي' },
    tg: { e: 'tgk_khojamirov', label: 'خوجاميروف — طاجيكي' },
    km: { e: 'khm_cambodianmuslim', label: 'مسلمو كمبوديا — خميري' },
    si: { e: 'sin_naseemismailand', label: 'نسيم إسماعيل — سنهالي' },
    ne: { e: 'nep_ahlalhadithcent', label: 'مركز أهل الحديث — نيبالي' },
    as: { e: 'asm_shaykhrafeequli', label: 'رفيق الإسلام — أسامي' },
    pa: { e: 'pan_drmuhamadhabibb', label: 'د. محمد حبيب — بنجابي' },
    gu: { e: 'guj_rabilaalomari', label: 'ربيع الأعمري — غوجاراتي' },
    kn: { e: 'kan_abdussalamputhi', label: 'عبدالسلام بوتي — كنادي' },
    mr: { e: 'mar_muhammadshafiia', label: 'محمد شفيع — مراثي' },
    jv: { e: 'jav_unknown', label: 'ترجمة جاوية' },
    mt: { e: 'mlt_martinrzammitmu', label: 'مارتن زاميت — مالطي' },
    eo: { e: 'epo_hadiabdollahian', label: 'هادي عبداللهيان — إسبرانتو' },
    ber: { e: 'ber_ramdaneatmansou', label: 'رمضان عثماني — أمازيغي' },
    dv: { e: 'div_officeofthepres', label: 'مكتب الرئاسة — ديفهي', rtl: true },
    tt: { e: 'tat_yakubibnnugman', label: 'يعقوب بن نعمان — تتري' }
  };

  let radioSyncOn = false;
  let radioSyncPausedStation = false;
  let followNoticeShown = false;
  let radioSyncPos = { surah: 1, ayah: 1 };
  let radioSyncTransCache = {};
  let radioSyncTransReq = 0;
  let radioSyncTafsirReq = 0;

  function radioSyncKey() {
    return radioSyncPos.surah + ':' + radioSyncPos.ayah;
  }

  function translationForLang(code) {
    const lang = String(code || 'ar');
    if (lang === 'ar' || lang.indexOf('ar') === 0) return null;
    return QURAN_TRANSLATIONS[lang] || null;
  }

  function radioSyncTranslationChoice() {
    const chosen = state.radioSyncTransLang && QURAN_TRANSLATIONS[state.radioSyncTransLang];
    if (chosen) return chosen;
    return translationForLang(currentLang()) || QURAN_TRANSLATIONS.en;
  }

  function fillRadioSyncTransLangSelect() {
    const select = $('#radioSyncTransLang');
    if (!select) return;
    if (select.dataset.ready !== '1') {
      const seen = {};
      const opts = ['<option value="">تلقائي — حسب لغة الموقع</option>'];
      Object.keys(QURAN_TRANSLATIONS)
        .sort((a, b) => QURAN_TRANSLATIONS[a].label.localeCompare(QURAN_TRANSLATIONS[b].label, 'ar'))
        .forEach((code) => {
          const t = QURAN_TRANSLATIONS[code];
          if (seen[t.e]) return;
          seen[t.e] = true;
          opts.push('<option value="' + esc(code) + '">' + esc(t.label) + '</option>');
        });
      select.innerHTML = opts.join('');
      select.dataset.ready = '1';
    }
    select.value = QURAN_TRANSLATIONS[state.radioSyncTransLang] ? state.radioSyncTransLang : '';
  }

  function fetchVerseTranslation(key, surah, ayah) {
    const cacheKey = key + ':' + surah + ':' + ayah;
    if (radioSyncTransCache[cacheKey]) return Promise.resolve(radioSyncTransCache[cacheKey]);
    const path = key.replace(/_/g, '-') + '/' + surah + '/' + ayah + '.json';
    const tryBase = (i) => {
      if (i >= TRANS_CDNS.length) return Promise.reject(new Error('trans'));
      return fetch(TRANS_CDNS[i] + path, { cache: 'force-cache' })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('http'))))
        .then((data) => {
          const text = data && typeof data.text === 'string' ? data.text.trim() : '';
          if (!text) throw new Error('empty');
          radioSyncTransCache[cacheKey] = text;
          return text;
        })
        .catch(() => tryBase(i + 1));
    };
    return tryBase(0);
  }

  function fillRadioSyncTafsirSelect() {
    const select = $('#radioSyncTafsir');
    if (!select) return;
    if (select.dataset.ready !== '1') {
      select.innerHTML = TAFSIRS.map((t) => '<option value="' + esc(t.slug) + '">' + esc(t.name) + '</option>').join('');
      select.dataset.ready = '1';
    }
    if (state.tafsir) select.value = state.tafsir;
  }

  function loadRadioSyncTafsir() {
    const holder = $('#radioSyncTafsirBody');
    const v = radioSyncPos;
    if (!holder) return;
    const slug = state.tafsir;
    if (!slug) {
      holder.innerHTML = '<p class="tafsir-empty">اختر كتاب تفسير.</p>';
      return;
    }
    const req = ++radioSyncTafsirReq;
    holder.innerHTML = '<p class="tafsir-loading">جارٍ تحميل التفسير…</p>';
    fetchTafsirEdition(slug, v.surah)
      .then((map) => {
        if (req !== radioSyncTafsirReq) return;
        const text = map && map[v.ayah] ? plainTafsir(map[v.ayah]) : '';
        if (!text) {
          holder.innerHTML = '<p class="tafsir-empty">لا يوجد تفسير لهذه الآية في هذا الكتاب.</p>';
          return;
        }
        holder.innerHTML = '';
        text.split(/\n{2,}/).forEach((part) => {
          if (!part.trim()) return;
          const p = document.createElement('p');
          p.className = 'tafsir-para';
          p.textContent = part.trim();
          holder.appendChild(p);
        });
      })
      .catch(() => {
        if (req !== radioSyncTafsirReq) return;
        holder.innerHTML = '<p class="tafsir-empty">تعذر تحميل التفسير — تأكد من الاتصال.</p>';
      });
  }

  function loadRadioSyncTranslation() {
    const holder = $('#radioSyncTrans');
    const label = $('#radioSyncTransLabel');
    if (!holder) return;
    const req = ++radioSyncTransReq;
    const info = radioSyncTranslationChoice();
    if (label) label.textContent = info.label;
    holder.setAttribute('dir', info.rtl ? 'rtl' : 'ltr');
    holder.innerHTML = '<p class="tafsir-loading">جارٍ تحميل الترجمة…</p>';
    fetchVerseTranslation(info.e, radioSyncPos.surah, radioSyncPos.ayah)
      .then((text) => {
        if (req !== radioSyncTransReq) return;
        holder.textContent = text;
      })
      .catch(() => {
        if (req !== radioSyncTransReq) return;
        holder.innerHTML = '<p class="tafsir-empty">تعذر تحميل الترجمة الآن.</p>';
      });
  }

  function syncRadioSyncPlayState() {
    const btn = $('#radioSyncPlay');
    if (!btn) return;
    const active = !!(ayahAudio && ayahAudio.dataset.key === radioSyncKey() && !ayahAudio.paused);
    btn.classList.toggle('is-playing', active);
    btn.setAttribute('aria-label', active ? 'إيقاف مؤقت' : 'تشغيل');
  }

  function setRadioSyncTransSize(size) {
    const v = clamp(Math.round(Number(size) || 15), 13, 24);
    state.radioSyncTransSize = v;
    Store.set('radioSyncTransSize', v);
    const holder = $('#radioSyncTrans');
    if (holder) holder.style.fontSize = v + 'px';
  }

  function setRadioSyncTafsirSize(size) {
    const v = clamp(Math.round(Number(size) || 15), 13, 24);
    state.radioSyncTafsirSize = v;
    Store.set('radioSyncTafsirSize', v);
    const holder = $('#radioSyncTafsirBody');
    if (holder) holder.style.fontSize = v + 'px';
  }

  function syncRadioSyncFallbackNote() {
    const noteEl = $('#radioSyncFallback');
    if (!noteEl) return;
    const rec = RECITERS[state.ayahReciter];
    const mapped = ayahEditionForCurrentReciter() || ayahEveryAyahFolder();
    const note = rec && !mapped ? 'بتلاوة مشاري العفاسي' : '';
    noteEl.textContent = note;
    noteEl.hidden = !note;
  }

  function syncRadioSyncUI() {
    if (!radioSyncOn) return;
    const meta = SURAH_META[radioSyncPos.surah - 1] || {};
    const title = $('#radioSyncTitle');
    if (title) title.textContent = 'سورة ' + (meta.name || '') + ' — الآية ' + arNum(radioSyncPos.ayah) + ' من ' + arNum(meta.count || 1);
    const metaEl = $('#radioSyncMeta');
    if (metaEl) {
      const st = state.currentStation;
      metaEl.textContent = st
        ? 'مع إذاعة: ' + st.name + (radioSyncPausedStation ? ' — البث موقوف مؤقتًا لعرض الآيات' : '')
        : 'تلاوة متصلة من المصحف';
    }
    const pick = $('#radioSyncReciter');
    if (pick && pick.value !== String(state.ayahReciter)) pick.value = String(state.ayahReciter);
    syncRadioSyncFallbackNote();
    const textEl = $('#radioSyncText');
    if (textEl) {
      const text = window.QURAN_TEXT
        ? (window.QURAN_TEXT[radioSyncPos.surah - 1] || [])[radioSyncPos.ayah - 1]
        : '';
      textEl.textContent = text ? '﴿ ' + text + ' ﴾' : '';
      textEl.hidden = !text;
    }
    const g = globalAyahNumber(radioSyncPos.surah, radioSyncPos.ayah);
    const prev = $('#radioSyncPrev');
    if (prev) prev.disabled = g <= 1;
    const next = $('#radioSyncNext');
    if (next) next.disabled = g >= totalAyahCount();
    setLastRead({ surah: radioSyncPos.surah, ayah: radioSyncPos.ayah, page: pageOfAyah(radioSyncPos.surah, radioSyncPos.ayah) });
    syncRadioSyncPlayState();
    loadRadioSyncTafsir();
    loadRadioSyncTranslation();
  }

  function radioSyncPlayCurrent() {
    playAyah(radioSyncPos.surah, radioSyncPos.ayah, null, true);
  }

  function radioSyncStep(delta) {
    const g = globalAyahNumber(radioSyncPos.surah, radioSyncPos.ayah) + delta;
    if (g < 1 || g > totalAyahCount()) return;
    radioSyncPos = ayahFromGlobal(g);
    syncRadioSyncUI();
    radioSyncPlayCurrent();
  }

  function radioSyncTogglePlay() {
    if (!ayahAudio || ayahAudio.dataset.key !== radioSyncKey() || !ayahAudio.src) {
      radioSyncPlayCurrent();
      return;
    }
    if (ayahAudio.paused) {
      const p = ayahAudio.play();
      if (p && p.catch) {
        p.catch((err) => {
          if (!(err && err.name === 'AbortError')) radioSyncPlayCurrent();
        });
      }
    } else {
      ayahAudio.pause();
    }
  }

  function syncRadioSyncToggleState() {
    const btn = $('#radioSyncToggle');
    if (!btn) return;
    const labelText = radioSyncOn ? 'إيقاف متابعة الآيات والعودة للبث' : 'تشغيل متابعة الآيات';
    btn.setAttribute('aria-pressed', radioSyncOn ? 'true' : 'false');
    btn.setAttribute('aria-label', labelText);
    btn.setAttribute('title', labelText);
  }

  function radioSyncStart(auto) {
    const body = $('#radioSyncBody');
    if (!window.QURAN_TEXT) {
      const startBtn = $('#radioSyncStart');
      if (startBtn) startBtn.disabled = true;
      if (!auto) toast('جارٍ تجهيز نص المصحف…', 2500);
      ensureQuran()
        .then(() => {
          if (startBtn) startBtn.disabled = false;
          radioSyncStart(auto);
        })
        .catch(() => {
          if (startBtn) startBtn.disabled = false;
          toast('تعذر تحميل نص المصحف — تحقق من الاتصال ثم حاول مجددًا', 4000);
        });
      return;
    }
    if (radioSyncOn) return;
    radioSyncOn = true;
    radioSyncPausedStation = !!(state.currentStation && radio && !radio.paused);
    if (radio) radio.pause();
    if (listenMode) exitListenMode();
    const lr = state.lastRead;
    const s = clamp(Number(lr && lr.surah) || 1, 1, SURAH_META.length);
    const count = Number((SURAH_META[s - 1] || {}).count) || 1;
    const a = clamp(Number(lr && lr.ayah) || 1, 1, count);
    radioSyncPos = { surah: s, ayah: a };
    fillRadioSyncTafsirSelect();
    const startBtn = $('#radioSyncStart');
    if (startBtn) startBtn.hidden = true;
    const stopBtn = $('#radioSyncStop');
    if (stopBtn) stopBtn.hidden = false;
    if (body) body.hidden = false;
    syncRadioSyncToggleState();
    syncRadioSyncUI();
    radioSyncPlayCurrent();
    const card = $('#radioSync');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function maybeFollowStation(st) {
    if (state.page !== 'radio') return;
    const switched = applyStationReciter(st);
    if (!state.followAuto) return;
    if (radioSyncOn) {
      if (switched) {
        syncRadioSyncFallbackNote();
        radioSyncPlayCurrent();
      }
      return;
    }
    if (listenMode) return;
    radioSyncStart(true);
    if (!followNoticeShown) {
      followNoticeShown = true;
      toast('تُعرض الآيات تلقائيًا بتلاوة متصلة — البث المباشر لا يكشف الآية الحالية. اضغط «إيقاف المتابعة» للعودة للبث.', 7000);
    }
  }

  function radioSyncStop(skipResume) {
    if (!radioSyncOn) return;
    const resume = radioSyncPausedStation && state.currentStation && !skipResume && state.page === 'radio';
    radioSyncOn = false;
    radioSyncPausedStation = false;
    syncRadioSyncToggleState();
    stopAyahPlayback();
    const body = $('#radioSyncBody');
    if (body) body.hidden = true;
    const startBtn = $('#radioSyncStart');
    if (startBtn) startBtn.hidden = false;
    const stopBtn = $('#radioSyncStop');
    if (stopBtn) stopBtn.hidden = true;
    if (resume && radio) {
      state.loading = true;
      updatePlaybackUI();
      const p = radio.play();
      if (p && p.catch) {
        p.catch(() => {
          state.loading = false;
          updatePlaybackUI();
        });
      }
    }
  }

  function initRadioSync() {
    fillRadioSyncTafsirSelect();
    fillRadioSyncTransLangSelect();
    const toggle = $('#radioSyncToggle');
    if (toggle) toggle.addEventListener('click', () => {
      if (radioSyncOn) radioSyncStop();
      else radioSyncStart();
    });
    const startBtn = $('#radioSyncStart');
    if (startBtn) startBtn.addEventListener('click', () => radioSyncStart());
    const stopBtn = $('#radioSyncStop');
    if (stopBtn) stopBtn.addEventListener('click', () => radioSyncStop());
    const transLang = $('#radioSyncTransLang');
    if (transLang) {
      transLang.addEventListener('change', () => {
        state.radioSyncTransLang = QURAN_TRANSLATIONS[transLang.value] ? transLang.value : '';
        Store.set('radioSyncTransLang', state.radioSyncTransLang);
        loadRadioSyncTranslation();
      });
    }
    setRadioSyncTransSize(state.radioSyncTransSize);
    const transMinus = $('#radioSyncTransMinus');
    if (transMinus) transMinus.addEventListener('click', () => setRadioSyncTransSize(state.radioSyncTransSize - 1));
    const transPlus = $('#radioSyncTransPlus');
    if (transPlus) transPlus.addEventListener('click', () => setRadioSyncTransSize(state.radioSyncTransSize + 1));
    setRadioSyncTafsirSize(state.radioSyncTafsirSize);
    const tafsirMinus = $('#radioSyncTafsirMinus');
    if (tafsirMinus) tafsirMinus.addEventListener('click', () => setRadioSyncTafsirSize(state.radioSyncTafsirSize - 1));
    const tafsirPlus = $('#radioSyncTafsirPlus');
    if (tafsirPlus) tafsirPlus.addEventListener('click', () => setRadioSyncTafsirSize(state.radioSyncTafsirSize + 1));
    const playBtn = $('#radioSyncPlay');
    if (playBtn) playBtn.addEventListener('click', radioSyncTogglePlay);
    const prev = $('#radioSyncPrev');
    if (prev) prev.addEventListener('click', () => radioSyncStep(-1));
    const next = $('#radioSyncNext');
    if (next) next.addEventListener('click', () => radioSyncStep(1));
    const reciter = $('#radioSyncReciter');
    if (reciter) reciter.addEventListener('change', () => setAyahReciter(reciter.value));
    const auto = $('#followAuto');
    if (auto) {
      auto.checked = state.followAuto;
      auto.addEventListener('change', () => {
        state.followAuto = auto.checked;
        Store.set('followAuto', state.followAuto);
        toast(state.followAuto
          ? 'ستُعرض الآيات تلقائيًا عند تشغيل أي إذاعة'
          : 'سيُشغّل البث المباشر دون عرض الآيات — اضغط «متابعة الآيات» متى شئت');
      });
    }
    const tafsir = $('#radioSyncTafsir');
    if (tafsir) {
      tafsir.addEventListener('change', () => {
        state.tafsir = tafsir.value;
        persistSetting('tafsir', state.tafsir);
        loadRadioSyncTafsir();
      });
    }
    const reader = $('#playerReader');
    if (reader) {
      reader.addEventListener('click', () => {
        location.hash = '#radio';
        setTimeout(radioSyncStart, 120);
      });
    }
  }

  function initQuran() {
    loadReciter();
    const versesRetry = $('#verses');
    if (versesRetry) {
      versesRetry.addEventListener('click', (e) => {
        if (!e.target.closest || !e.target.closest('[data-quran-retry]')) return;
        ensureQuran().then(renderVerses).catch(() => {});
      });
    }
    syncSurahHeader(state.surah);
    prepareSurahAudio(state.surah);
    setQuranFont(state.quranFont);
    setQuranFontFamily(state.quranFontFamily);
    if (!window.QURAN_PAGES && state.quranMode === 'pages') state.quranMode = 'scroll';
    const pagesBtn = $('#modePages');
    const scrollBtn = $('#modeScroll');
    if (pagesBtn) pagesBtn.setAttribute('aria-pressed', state.quranMode === 'pages' ? 'true' : 'false');
    if (scrollBtn) scrollBtn.setAttribute('aria-pressed', state.quranMode === 'scroll' ? 'true' : 'false');
    const pageBar = $('#pageBar');
    if (pageBar) pageBar.hidden = state.quranMode !== 'pages';

    const fontFamily = $('#quranFontSelect');
    if (fontFamily) {
      fontFamily.addEventListener('change', () => setQuranFontFamily(fontFamily.value));
    }
    setTapMode(state.tapMode);
    const tapWordBtn = $('#tapWord');
    if (tapWordBtn) tapWordBtn.addEventListener('click', () => setTapMode('word'));
    const tapAyahBtn = $('#tapAyah');
    if (tapAyahBtn) tapAyahBtn.addEventListener('click', () => setTapMode('ayah'));
    if (pagesBtn) pagesBtn.addEventListener('click', () => setQuranMode('pages'));
    if (scrollBtn) scrollBtn.addEventListener('click', () => setQuranMode('scroll'));
    const prevPage = $('#prevPage');
    const nextPage = $('#nextPage');
    if (prevPage) prevPage.addEventListener('click', () => gotoPage(state.quranPage - 1));
    if (nextPage) nextPage.addEventListener('click', () => gotoPage(state.quranPage + 1));

    const pageJumpInput = $('#pageJump');
    const pageJumpBtn = $('#pageJumpBtn');
    const doPageJump = () => {
      if (!pageJumpInput) return;
      const rawP = latinDigits(pageJumpInput.value).replace(/[^\d]/g, '');
      const p = Number(rawP);
      if (!rawP || p < 1 || p > QURAN_TOTAL_PAGES) {
        toast('رقم الصفحة يجب أن يكون بين ١ و ' + arNum(QURAN_TOTAL_PAGES));
        pageJumpInput.focus();
        return;
      }
      pageJumpInput.value = '';
      if (state.quranMode !== 'pages') setQuranMode('pages');
      gotoPage(p);
    };
    if (pageJumpBtn) pageJumpBtn.addEventListener('click', doPageJump);
    if (pageJumpInput) {
      pageJumpInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          doPageJump();
        }
      });
    }
    const resumeBtn = $('#pageResumeBtn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        if (!state.lastRead) {
          toast('لم يُحفظ موضع قراءة بعد — اقرأ آية ليُحفظ موضعك');
          return;
        }
        startResume();
      });
    }

    const bmSave = $('#pageBookmarkSave');
    const bmGo = $('#pageBookmarkGo');
    const bmAll = $('#pageBookmarksBtn');
    const savedBm = Store.get('bookmark');
    state.bookmark = quranMarks.bookmarks[0] || (savedBm && savedBm.surah >= 1 && savedBm.ayah >= 1 ? savedBm : null);
    paintPageBookmarksUI();
    if (bmSave) {
      bmSave.addEventListener('click', () => {
        const lr = state.lastRead || { surah: state.surah, ayah: 1, page: state.quranPage };
        const s = clamp(Number(lr.surah) || state.surah, 1, 114);
        const a = Number(lr.ayah) || 1;
        bmAdd(s, a);
        state.bookmark = quranMarks.bookmarks[0];
        toast('تم حفظ العلامة: ' + ayahRefLabel(s, a) + ' (لديك ' + arNum(quranMarks.bookmarks.length) + ' علامة)', 2600);
      });
    }
    if (bmGo) {
      bmGo.addEventListener('click', () => {
        const bm = quranMarks.bookmarks[0] || state.bookmark;
        if (!bm) return;
        if (location.hash !== '#quran') location.hash = '#quran';
        setTimeout(() => {
          const s = clamp(Number(bm.surah) || 1, 1, SURAH_META.length);
          const count = ((window.QURAN_TEXT && window.QURAN_TEXT[s - 1]) || []).length || 1;
          jumpToAyah(s, clamp(Number(bm.ayah) || 1, 1, count));
          toast('العودة إلى العلامة المحفوظة');
        }, 60);
      });
    }
    if (bmAll) {
      bmAll.addEventListener('click', () => openMarksDialog());
    }

    /* التنقل بين الصفحات بالسحب على شاشات اللمس */
    let lastSwipeAt = 0;
    const mushafEl = $('#mushafView');
    let swipeStart = null;
    if (mushafEl) {
      mushafEl.addEventListener('touchstart', (e) => {
        if (state.page !== 'quran' || state.quranMode !== 'pages' || listenMode || hifzActive || tadabburActive || e.touches.length !== 1) {
          swipeStart = null;
          return;
        }
        const t = e.target;
        if (t && t.closest && t.closest('input, select, textarea, button, a, audio')) {
          swipeStart = null;
          return;
        }
        swipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }, { passive: true });
      mushafEl.addEventListener('touchend', (e) => {
        if (!swipeStart || !e.changedTouches || !e.changedTouches.length) {
          swipeStart = null;
          return;
        }
        const dx = e.changedTouches[0].clientX - swipeStart.x;
        const dy = e.changedTouches[0].clientY - swipeStart.y;
        swipeStart = null;
        if (Math.abs(dx) < 70 || Math.abs(dy) > 55 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        lastSwipeAt = Date.now();
        const cur = Number(state.quranPage) || 1;
        if (dx < 0) {
          if (cur < QURAN_TOTAL_PAGES) gotoPage(cur + 1);
        } else if (cur > 1) {
          gotoPage(cur - 1);
        }
      }, { passive: true });
    }

    const rateSel = $('#surahRate');
    if (rateSel) {
      const allowedRates = [0.75, 1, 1.25, 1.5];
      rateSel.value = String(state.surahRate);
      applySurahRate();
      rateSel.addEventListener('change', () => {
        const v = Number(rateSel.value);
        state.surahRate = allowedRates.indexOf(v) > -1 ? v : 1;
        persistSetting('surahRate', String(state.surahRate));
        applySurahRate();
      });
    }
    const autoNextBtn = $('#surahAutoNext');
    if (autoNextBtn) {
      const paintAuto = () => autoNextBtn.setAttribute('aria-pressed', state.surahAutoNext ? 'true' : 'false');
      paintAuto();
      autoNextBtn.addEventListener('click', () => {
        state.surahAutoNext = !state.surahAutoNext;
        persistSetting('surahAutoNext', state.surahAutoNext ? '1' : '0');
        paintAuto();
        toast(state.surahAutoNext ? 'ستُتلى السورة التالية تلقائيًا بعد انتهاء الحالية' : 'أُلغي الانتقال التلقائي بين السور');
      });
    }

    const list = $('#surahList');
    if (list) {
      list.addEventListener('click', (e) => {
        const item = e.target.closest('.surah-item');
        if (!item) return;
        selectSurah(Number(item.dataset.n), { scroll: true });
      });
    }
    const search = $('#surahSearch');
    if (search) {
      search.addEventListener('input', () => {
        state.surahQuery = search.value;
        renderSurahList();
        scheduleAyahSearch();
      });
      search.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const ref = parseAyahSearch(state.surahQuery);
        if (ref) {
          jumpToAyah(ref.s, ref.a);
          return;
        }
        const first = $('#surahList .surah-item');
        if (first) selectSurah(Number(first.dataset.n), { scroll: true });
      });
    }
    const ayahResults = $('#ayahResults');
    if (ayahResults) {
      ayahResults.addEventListener('click', (e) => {
        const tf = e.target.closest('.ayah-hit-tafsir');
        if (tf) {
          openTafsir(Number(tf.dataset.s), Number(tf.dataset.a));
          return;
        }
        const hit = e.target.closest('.ayah-hit');
        if (!hit) return;
        jumpToAyah(Number(hit.dataset.s), Number(hit.dataset.a));
      });
    }
    ['#prevSurah', '#nextSurah', '#prevSurahBtn', '#nextSurahBtn'].forEach((sel) => {
      const btn = $(sel);
      if (!btn) return;
      btn.addEventListener('click', () => selectSurah(state.surah + (sel.indexOf('next') > -1 ? 1 : -1), { scroll: true }));
    });
    const plus = $('#fontPlus');
    if (plus) plus.addEventListener('click', () => setQuranFont(state.quranFont + 2));
    const minus = $('#fontMinus');
    if (minus) minus.addEventListener('click', () => setQuranFont(state.quranFont - 2));

    const reciter = $('#reciterSelect');
    if (reciter) {
      reciter.addEventListener('change', () => {
        if (!surahAudio) return;
        const wasPlaying = !surahAudio.paused;
        state.reciter = Number(reciter.value);
        const rec = RECITERS[state.reciter];
        Store.set('reciter', state.reciter);
        if (rec) persistSetting('reciterServer', rec.server);
        prepareSurahAudio(state.surah);
        if (!reciterHasSurah(rec, state.surah)) {
          if (wasPlaying) toast('أوقفنا التلاوة — القارئ الجديد لم يسجل هذه السورة');
          return;
        }
        if (wasPlaying) {
          const p = surahAudio.play();
          if (p && p.catch) p.catch(() => toast('تعذر تشغيل التلاوة'));
        }
      });
    }

    const ayahReciter = $('#ayahReciterSelect');
    if (ayahReciter) {
      ayahReciter.addEventListener('change', () => setAyahReciter(ayahReciter.value));
    }
    const listenReciter = $('#listenReciterSelect');
    if (listenReciter) {
      listenReciter.addEventListener('change', () => setAyahReciter(listenReciter.value));
    }

    const play = $('#surahAudioPlay');
    if (play) play.addEventListener('click', toggleSurahAudio);
    const cacheBtn = $('#surahCacheBtn');
    if (cacheBtn) cacheBtn.addEventListener('click', toggleSurahCache);
    const copy = $('#copySurah');
    if (copy) copy.addEventListener('click', copySurah);
    const surahFav = $('#surahFavBtn');
    if (surahFav) surahFav.addEventListener('click', toggleSurahFav);
    const tafsirFav = $('#tafsirFavAyah');
    if (tafsirFav) {
      tafsirFav.addEventListener('click', () => {
        const v = state.tafsirView;
        if (v) toggleAyahFav(v.surah, v.ayah);
      });
    }

    const versesBox = $('#verses');
    if (versesBox) {
      versesBox.addEventListener('click', (e) => {
        if (Date.now() - lastSwipeAt < 450) return;
        const btn = e.target.closest('.ayah-num, .verse-mark');
        if (btn) {
          openTafsir(Number(btn.dataset.s), Number(btn.dataset.a));
          return;
        }
        const verse = e.target.closest('.verse');
        if (!verse) return;
        const selection = window.getSelection ? String(window.getSelection()) : '';
        if (selection.trim()) return;
        const s = Number(verse.dataset.s);
        const a = Number(verse.dataset.a);
        if (radioSyncOn) radioSyncStop();
        setLastRead({ surah: s, ayah: a, page: pageOfAyah(s, a) });
        const word = e.target.closest('.qword');
        if (state.tapMode === 'word' && word) {
          playWord(s, a, Number(word.dataset.w), word);
          return;
        }
        playAyah(s, a, verse);
        openTafsir(s, a);
      });
    }

    const listenBtn = $('#modeListen');
    if (listenBtn) {
      listenBtn.addEventListener('click', () => {
        if (listenMode) {
          exitListenMode();
          return;
        }
        const lr = state.lastRead || { surah: state.surah, ayah: 1 };
        const s = clamp(Number(lr.surah) || state.surah, 1, SURAH_META.length);
        const count = Number((SURAH_META[s - 1] || {}).count) || 1;
        const a = clamp(Number(lr.ayah) || 1, 1, count);
        enterListenMode({ surah: s, ayah: a });
        listenStart(s, a);
      });
    }
    const listenPlayBtn = $('#listenPlay');
    if (listenPlayBtn) listenPlayBtn.addEventListener('click', listenToggle);
    const listenPrevBtn = $('#listenPrev');
    if (listenPrevBtn) listenPrevBtn.addEventListener('click', () => listenStep(-1));
    const listenNextBtn = $('#listenNext');
    if (listenNextBtn) listenNextBtn.addEventListener('click', () => listenStep(1));
    const listenExitBtn = $('#listenExit');
    if (listenExitBtn) listenExitBtn.addEventListener('click', exitListenMode);
    const listenRepeatSel = $('#listenRepeat');
    if (listenRepeatSel) {
      listenRepeatSel.value = String(state.listenRepeat);
      listenRepeatSel.addEventListener('change', () => {
        const allowed = [1, 2, 3, 5, 10];
        const v = Number(listenRepeatSel.value);
        state.listenRepeat = allowed.indexOf(v) > -1 ? v : 1;
        listenRepeatLeft = state.listenRepeat;
        persistSetting('listenRepeat', String(state.listenRepeat));
        syncListenExtraUI();
        toast(state.listenRepeat > 1 ? 'سيتم تكرار كل آية ' + listenRepeatLabel(state.listenRepeat) + ' تلقائيًا' : 'أُلغي تكرار الآيات');
      });
    }
    const listenSleepSel = $('#listenSleep');
    if (listenSleepSel) {
      listenSleepSel.addEventListener('change', () => {
        const mins = Number(listenSleepSel.value) || 0;
        setSleepTimer(mins);
        if (mins > 0) toast('سيتوقف الاستماع بعد ' + arNum(mins) + ' دقيقة');
        else toast('أُلغي مؤقت الإيقاف');
      });
    }
    const surahSleepSel = $('#surahSleep');
    if (surahSleepSel) {
      surahSleepSel.addEventListener('change', () => {
        const mins = Number(surahSleepSel.value) || 0;
        setSleepTimer(mins);
        if (mins > 0) toast('سيتوقف البث بعد ' + arNum(mins) + ' دقيقة');
        else toast('تم إلغاء مؤقت النوم');
      });
    }
    const listenRangeToggle = $('#listenRangeToggle');
    if (listenRangeToggle) {
      listenRangeToggle.addEventListener('click', () => {
        if (listenRange.on) {
          listenRange.on = false;
          syncListenExtraUI();
          toast('أُلغي تكرار المقطع');
          return;
        }
        const s = listenPos.surah;
        const count = Number((SURAH_META[s - 1] || {}).count) || 1;
        const from = clamp(listenPos.ayah, 1, count);
        const to = Math.min(count, from + 2);
        listenRange = { on: true, surah: s, from, to };
        syncListenExtraUI();
        toast('سيتكرر المقطع: سورة ' + ((SURAH_META[s - 1] || {}).name || '') + ' من الآية ' + arNum(from) + ' إلى الآية ' + arNum(to), 3200);
      });
    }
    ['#listenRangeFrom', '#listenRangeTo'].forEach((sel) => {
      const input = $(sel);
      if (!input) return;
      input.addEventListener('change', () => {
        if (!listenRange.on) {
          syncListenExtraUI();
          return;
        }
        const raw = latinDigits(input.value).replace(/[^\d]/g, '');
        if (!raw) {
          syncListenExtraUI();
          toast('أدخل رقم آية صحيحًا');
          return;
        }
        if (sel === '#listenRangeFrom') listenRange.from = Number(raw);
        else listenRange.to = Number(raw);
        clampListenRange();
        syncListenExtraUI();
        toast('المقطع: من الآية ' + arNum(listenRange.from) + ' إلى الآية ' + arNum(listenRange.to));
      });
    });
    syncListenExtraUI();
    initStudyModes();
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && listenMode) exitListenMode();
    });

    let readingTimer = null;
    window.addEventListener(
      'scroll',
      () => {
        if (state.page !== 'quran' || state.quranMode !== 'scroll') return;
        clearTimeout(readingTimer);
        readingTimer = setTimeout(trackVisibleAyah, 260);
      },
      { passive: true }
    );

    if (surahAudio) {
      surahAudio.addEventListener('play', () => {
        if (radioSyncOn) radioSyncStop();
        stopAyahPlayback();
        applySurahRate();
        if (play) {
          play.classList.add('is-playing');
          play.setAttribute('aria-label', 'إيقاف السورة');
        }
      });
      surahAudio.addEventListener('pause', () => {
        if (play) {
          play.classList.remove('is-playing');
          play.setAttribute('aria-label', 'تشغيل السورة');
        }
      });
      surahAudio.addEventListener('ended', () => {
        if (play) play.classList.remove('is-playing');
        if (!state.surahAutoNext || state.page !== 'quran') return;
        const nextN = nextRecitedSurah(state.surah);
        if (nextN) {
          selectSurah(nextN, { play: true });
        } else if (state.surah < SURAH_META.length) {
          toast('انتهت آخر سورة متاحة بصوت هذا القارئ — اختر قارئًا آخر أو أوقف الانتقال التلقائي', 4000);
        }
      });
      surahAudio.addEventListener('timeupdate', () => {
        const seek = $('#surahSeek');
        const time = $('#surahTime');
        if (seek && isFinite(surahAudio.duration) && surahAudio.duration > 0) {
          seek.value = String(Math.round((surahAudio.currentTime / surahAudio.duration) * 1000));
        }
        if (time) time.textContent = formatClock(surahAudio.currentTime) + ' / ' + formatClock(surahAudio.duration);
      });
      surahAudio.addEventListener('error', () => {
        if (!surahAudio.getAttribute('src') || !surahAudio.dataset.netSrc) return;
        const wasPlaying = play ? play.classList.contains('is-playing') : false;
        if (play) play.classList.remove('is-playing');
        if (surahAudio.dataset.cached === '1') {
          toast('تعذر تشغيل النسخة المحفوظة من السورة');
          return;
        }
        playCachedSurah(state.surah, wasPlaying).then((ok) => {
          if (ok) {
            toast('تعذر الاتصال — نُشغّل النسخة المحفوظة من السورة', 3500);
          } else {
            toast(
              navigator.onLine
                ? 'تعذر تحميل تلاوة هذه السورة — جرّب قارئًا آخر'
                : 'لا يوجد اتصال — احفظ السورة مسبقًا للاستماع دون إنترنت',
              4000
            );
          }
        });
      });
      surahAudio.addEventListener('loadedmetadata', () => {
        const time = $('#surahTime');
        if (time) time.textContent = '00:00 / ' + formatClock(surahAudio.duration);
      });
    }
    const seek = $('#surahSeek');
    if (seek) {
      seek.addEventListener('input', () => {
        if (surahAudio && isFinite(surahAudio.duration) && surahAudio.duration > 0) {
          surahAudio.currentTime = (Number(seek.value) / 1000) * surahAudio.duration;
        }
      });
    }
  }

  /* ------------------------- الصلاة والقبلة ------------------------- */

  const PRAYER_ORDER = [
    ['Fajr', 'الفجر'],
    ['Dhuhr', 'الظهر'],
    ['Asr', 'العصر'],
    ['Maghrib', 'المغرب'],
    ['Isha', 'العشاء']
  ];

  function prayerName(key) {
    if (key === 'Dhuhr' && tzWeekday(new Date(), state.prayerTz) === 5) return 'الجمعة';
    const row = PRAYER_ORDER.find((p) => p[0] === key);
    return row ? row[1] : '';
  }

  function fmtTime(hhmm) {
    if (!hhmm) return '—';
    const parts = String(hhmm).split(':');
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    if (!isFinite(h)) return '—';
    const suffix = h < 12 ? 'ص' : 'م';
    const hh = h % 12 || 12;
    return arNum(hh) + ':' + arNum(pad2(m)) + ' ' + suffix;
  }

  function prayerDateObj(hhmm, addDays) {
    const parts = String(hhmm).split(':');
    const tz = state.prayerTz || TZ_FALLBACK;
    const now = tzPartsOf(new Date(), tz);
    return wallTimeInZone(tz, now.year, now.month, now.day + (addDays || 0), Number(parts[0]) || 0, Number(parts[1]) || 0);
  }

  function browserTimeZone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || TZ_FALLBACK;
    } catch (e) {
      return TZ_FALLBACK;
    }
  }

  // تاريخ "اليوم" في توقيت المدينة المستخدم للمواقيت (لا بتوقيت جهاز الزائر).
  function prayerToday() {
    const tz = state.geo ? (state.prayerTz || browserTimeZone()) : TZ_FALLBACK;
    return todayDMY(tz);
  }

  function currentCity() {
    return CITIES[state.cityIndex] || null;
  }

  function cacheKeyForPrayer() {
    if (state.geo) {
      return 'geo-' + state.geo.lat.toFixed(2) + '-' + state.geo.lng.toFixed(2) + '-' + prayerToday();
    }
    return 'city-' + state.cityIndex + '-' + prayerToday();
  }

  function setPrayerNotice(text) {
    const box = $('#prayerNotice');
    if (!box) return;
    if (!text) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    box.hidden = false;
    box.innerHTML =
      '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-info"></use></svg>' +
      '<span>' + esc(text) + '</span>' +
      '<button class="text-btn" type="button" data-prayer-retry>إعادة المحاولة</button>';
  }

  function populateCities() {
    const select = $('#citySelect');
    if (!select) return;
    state.cityIndex = clamp(Store.get('city', 0) || 0, 0, Math.max(0, CITIES.length - 1));
    select.innerHTML = CITIES.map((c, i) => '<option value="' + i + '">' + esc(c[0]) + '</option>').join('');
    select.value = String(state.cityIndex);
    select.addEventListener('change', () => {
      state.geo = null;
      Store.set('geo', null);
      state.prayerTz = TZ_FALLBACK;
      Store.set('prayerTz', TZ_FALLBACK);
      state.cityIndex = Number(select.value);
      Store.set('city', state.cityIndex);
      const c = currentCity();
      if (c) updateQibla(c[2], c[3], c[0]);
      fetchPrayer(true);
    });
    const c0 = currentCity();
    if (c0) updateQibla(c0[2], c0[3], c0[0]);
  }

  function fetchPrayer(force) {
    // إن كان هناك جلب جارٍ نعيد وعده نفسه، حتى تنتظر الصفحات (مثل رمضان) وصول المواقيت بدل العرض قبلها.
    if (!force && state.fetchingPrayer && state.prayerPending) return state.prayerPending;
    const pending = fetchPrayerRun(force);
    state.prayerPending = pending;
    return pending;
  }

  async function fetchPrayerRun(force) {
    const key = cacheKeyForPrayer();
    if (!force && state.fetchingPrayer) return;
    if (!force && state.prayerKey === key && state.prayerFetchedAt && Date.now() - state.prayerFetchedAt < 5 * 60 * 1000) return;
    // رقم طلب يميّز أحدث طلب: أي استجابة قديمة تُتجاهل بدل أن تطمس المدينة/الموقع الجديد.
    const token = (state.prayerSeq = (state.prayerSeq || 0) + 1);
    const isCurrent = () => state.prayerSeq === token;
    state.fetchingPrayer = true;
    state.prayerKey = key;

    const city = currentCity();
    const label = $('#prayerCityLabel');
    const date = prayerToday();
    let url;
    if (state.geo) {
      url =
        'https://api.aladhan.com/v1/timings/' + date +
        '?latitude=' + state.geo.lat + '&longitude=' + state.geo.lng + '&method=5';
      if (label) label.textContent = 'موقعك الحالي';
    } else if (city) {
      url =
        'https://api.aladhan.com/v1/timingsByCity/' + date +
        '?city=' + encodeURIComponent(city[1]) + '&country=Egypt&method=5';
      if (label) label.textContent = city[0] + '، مصر';
    } else {
      state.fetchingPrayer = false;
      return;
    }

    let timeout = null;
    try {
      if (navigator.onLine === false) throw new Error('offline');
      const ctrl = 'AbortController' in window ? new AbortController() : null;
      if (ctrl) timeout = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error('http ' + res.status);
      const json = await res.json();
      if (!json || !json.data || !json.data.timings) throw new Error('bad data');
      if (timeout) clearTimeout(timeout);
      if (!isCurrent()) return;

      const t = json.data.timings;
      const times = {};
      ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach((k) => {
        times[k] = String(t[k] || '').split(' ')[0];
      });
      const hijri = (json.data.date && json.data.date.hijri) || null;
      let hijriText = '';
      let hijriShort = '';
      if (hijri) {
        const day = arNum(parseInt(hijri.day, 10) || hijri.day);
        const month = (hijri.month && hijri.month.ar) || '';
        const year = arNum(hijri.year);
        hijriText = day + ' ' + month + ' ' + year + ' هـ';
        hijriShort = day + ' ' + month;
      }
      const meta = json.data.meta || {};
      const zone = validTimeZone(meta.timezone)
        ? meta.timezone
        : (state.geo ? (state.prayerTz || browserTimeZone()) : TZ_FALLBACK);
      state.prayerTz = zone;
      Store.set('prayerTz', zone);
      state.times = times;
      state.hijriText = hijriText;
      state.hijriShort = hijriShort;
      state.prayerDate = date;
      state.prayerFetchedAt = Date.now();
      state.prayerKey = key;
      state.prayerNeedsRetry = false;
      setPrayerNotice('');
      Store.set('prayerCache:' + key, {
        at: Date.now(),
        times: times,
        hijriText: hijriText,
        hijriShort: hijriShort,
        tz: zone
      });
      Store.set('prayerLast', {
        key: key,
        date: date,
        times: times,
        hijriText: hijriText,
        hijriShort: hijriShort,
        tz: zone
      });
      renderPrayerTimes();
      recalcNext();
      renderHijri();
      state.fetchingPrayer = false;
      // إن اختلف تاريخ المدينة عن التاريخ المطلوب بسبب المنطقة الزمنية نعيد الجلب ليومها الصحيح.
      if (prayerToday() !== date) return fetchPrayer(true);
    } catch (err) {
      if (timeout) clearTimeout(timeout);
      if (!isCurrent()) return;
      state.fetchingPrayer = false;
      state.prayerNeedsRetry = true;
      const offline = navigator.onLine === false;
      const placeKey = key.replace(/-\d{2}-\d{2}-\d{4}$/, '');
      const applyLocal = (data) => {
        state.times = data.times;
        state.hijriText = data.hijriText || '';
        state.hijriShort = data.hijriShort || '';
        if (validTimeZone(data.tz)) {
          state.prayerTz = data.tz;
          Store.set('prayerTz', data.tz);
        }
        state.prayerDate = date;
        state.prayerFetchedAt = Date.now();
        renderPrayerTimes();
        recalcNext();
        renderHijri();
        if (label) label.textContent = state.geo ? 'موقعك الحالي' : (city ? city[0] + '، مصر' : '—');
      };
      const cached = Store.get('prayerCache:' + key, null);
      const last = Store.get('prayerLast', null);
      if (cached && cached.times) {
        applyLocal(cached);
        setPrayerNotice(offline
          ? 'لا يوجد اتصال بالإنترنت — نعرض آخر مواقيت محفوظة لهذا اليوم.'
          : 'تعذر تحديث المواقيت من الخادم — نعرض آخر نسخة محفوظة لهذا اليوم.');
        toast('تعذر تحديث المواقيت — عرضنا آخر نسخة محفوظة');
      } else if (last && last.times && String(last.key || '').replace(/-\d{2}-\d{2}-\d{4}$/, '') === placeKey) {
        applyLocal(last);
        const parts = String(last.date || '').split('-');
        const when = parts.length === 3 ? arNum(parts[0]) + '/' + arNum(parts[1]) + '/' + arNum(parts[2]) : '';
        setPrayerNotice(offline
          ? 'لا يوجد اتصال بالإنترنت — نعرض مواقيت آخر يوم محفوظ' + (when ? ' (' + when + ')' : '') + '، وتُحدَّث تلقائيًا عند عودة الاتصال.'
          : 'تعذر جلب مواقيت اليوم من الخادم — نعرض مواقيت آخر يوم محفوظ' + (when ? ' (' + when + ')' : '') + '.');
        toast('تعذر جلب مواقيت اليوم — عرضنا آخر مواقيت محفوظة');
      } else {
        state.times = null;
        state.next = null;
        state.prayerDate = '';
        state.prayerKey = '';
        state.hijriText = '';
        state.hijriShort = '';
        $$('#timesGrid .time-cell').forEach((cell) => {
          cell.classList.remove('is-next');
          const strong = cell.querySelector('strong');
          if (strong) strong.textContent = '—';
        });
        const nextName = $('#prayerNextName');
        if (nextName) nextName.textContent = '—';
        const nextTime = $('#prayerNextTime');
        if (nextTime) nextTime.textContent = '—';
        renderHijri();
        setPrayerNotice(offline
          ? 'لا يوجد اتصال بالإنترنت — تعذر جلب مواقيت الصلاة، وسنعيد المحاولة تلقائيًا عند عودة الاتصال.'
          : 'تعذر جلب مواقيت الصلاة — تحقق من اتصال الإنترنت ثم أعد المحاولة.');
        toast('تعذر جلب مواقيت الصلاة — تحقق من اتصال الإنترنت');
        if (label) label.textContent = state.geo ? 'موقعك الحالي' : (city ? city[0] + '، مصر' : '—');
      }
    }
  }

  function ensurePrayer(force) {
    if (force) return fetchPrayer(true);
    if (!state.prayerKey || state.prayerDate !== prayerToday()) return fetchPrayer(false);
    if (Date.now() - state.prayerFetchedAt > 30 * 60 * 1000) return fetchPrayer(false);
    return Promise.resolve();
  }

  function renderPrayerTimes() {
    if (!state.times) return;
    $$('#timesGrid .time-cell').forEach((cell) => {
      const key = cell.dataset.time;
      const strong = cell.querySelector('strong');
      const span = cell.querySelector('span');
      if (strong) strong.textContent = state.times[key] ? fmtTime(state.times[key]) : '—';
      if (span && PRAYER_ORDER.some((p) => p[0] === key)) span.textContent = prayerName(key);
    });
  }

  function renderHijri() {
    const hijri = $('#prayerHijri');
    if (hijri) hijri.textContent = state.hijriText || '—';
    const greg = $('#prayerGregorian');
    if (greg) {
      try {
        greg.textContent = new Intl.DateTimeFormat('ar-EG', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: state.prayerTz || TZ_FALLBACK
        }).format(new Date());
      } catch (e) {
        greg.textContent = new Date().toLocaleDateString('ar-EG');
      }
    }
    const homeHijri = $('#homeHijri');
    if (homeHijri) homeHijri.textContent = state.hijriShort || '—';
    updateHomeNext();
    renderDashboard();
  }

  function recalcNext() {
    if (!state.times) return;
    const now = new Date();
    let found = null;
    for (let i = 0; i < PRAYER_ORDER.length; i++) {
      const key = PRAYER_ORDER[i][0];
      const name = prayerName(key);
      const t = state.times[key];
      if (!t) continue;
      const d = prayerDateObj(t);
      if (d > now) {
        found = { key: key, name: name, date: d };
        break;
      }
    }
    if (!found && state.times.Fajr) {
      found = { key: 'Fajr', name: 'الفجر', date: prayerDateObj(state.times.Fajr, 1) };
    }
    state.next = found;
    if (!found) return;

    const nextName = $('#prayerNextName');
    if (nextName) nextName.textContent = found.name;
    const nextTime = $('#prayerNextTime');
    if (nextTime) nextTime.textContent = fmtTime(state.times[found.key]);
    $$('#timesGrid .time-cell').forEach((cell) => {
      cell.classList.toggle('is-next', cell.dataset.time === found.key);
    });
    updateHomeNext();
    renderDashboard();
    updateTimers();
  }

  function updateHomeNext() {
    const name = $('#homeNextName');
    const time = $('#homeNextTime');
    if (name) name.textContent = state.next ? state.next.name : '—';
    if (time) time.textContent = state.next && state.times ? fmtTime(state.times[state.next.key]) : '—';
  }

  function updateTimers() {
    updateRamadanCountdown();
    checkPrayerNotify();
    checkChallengeReminders();
    checkAccountReminders();
    if (!state.next) {
      ['#homeCountdown', '#prayerCountdown', '#dashCountdown'].forEach((sel) => {
        const el = $(sel);
        if (el) el.textContent = '--:--:--';
      });
      return;
    }
    let diff = state.next.date.getTime() - Date.now();
    if (diff <= 0) {
      recalcNext();
      diff = state.next ? state.next.date.getTime() - Date.now() : 0;
    }
    const total = Math.max(0, Math.floor(diff / 1000));
    const txt = pad2(Math.floor(total / 3600)) + ':' + pad2(Math.floor((total % 3600) / 60)) + ':' + pad2(total % 60);
    ['#homeCountdown', '#prayerCountdown', '#dashCountdown'].forEach((sel) => {
      const el = $(sel);
      if (el) el.textContent = txt;
    });
    if (state.prayerDate && state.prayerDate !== prayerToday() && !state.fetchingPrayer &&
        Date.now() - state.prayerDayCheck > 5 * 60 * 1000) {
      state.prayerDayCheck = Date.now();
      fetchPrayer(true);
    }
  }

  function qiblaBearing(lat, lng) {
    const phi1 = rad(lat);
    const phi2 = rad(KAABA.lat);
    const dLng = rad(KAABA.lng - lng);
    const y = Math.sin(dLng);
    const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLng);
    return (deg(Math.atan2(y, x)) + 360) % 360;
  }

  function distanceToKaaba(lat, lng) {
    const R = 6371;
    const dLat = rad(KAABA.lat - lat);
    const dLng = rad(KAABA.lng - lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function rotateNeedle(degValue) {
    const needle = $('#qiblaNeedle');
    if (needle) needle.style.transform = 'translate(-50%, -50%) rotate(' + degValue + 'deg)';
  }

  const QIBLA_DIRS = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  const directionName = (b) => QIBLA_DIRS[Math.round((((b % 360) + 360) % 360) / 45) % 8];

  function updateCompassStatus(mode, accuracy, heading) {
    const el = $('#compassStatus');
    if (!el) return;
    el.className = 'compass-status';
    if (mode === 'off') {
      el.textContent = 'البوصلة متوقفة. القبلة على زاوية ' + arNum(Math.round(state.bearing)) + '° من الشمال (' + directionName(state.bearing) + ').';
      return;
    }
    if (mode === 'starting') {
      el.textContent = 'جارٍ تشغيل البوصلة… امسك الهاتف أفقيًا وحرّكه قليلًا.';
      return;
    }
    if (mode === 'nosensor') {
      el.textContent = 'لم تصل بيانات من حساس الاتجاه. تأكد أن جهازك به بوصلة، وأن الموقع يعمل عبر اتصال آمن https.';
      el.classList.add('is-warn');
      return;
    }
    if (mode === 'insecure') {
      el.textContent = 'البوصلة تحتاج اتصالًا آمنًا (https) للوصول إلى حساسات الجهاز.';
      el.classList.add('is-warn');
      return;
    }
    if (mode === 'denied') {
      el.textContent = 'لم تسمح للموقع بالوصول إلى البوصلة. اضغط «تشغيل البوصلة الحية» ثم اختر «السماح» من رسالة المتصفح.';
      el.classList.add('is-warn');
      return;
    }
    if (mode !== 'active') return;
    const diff = Math.abs((((state.bearing - heading) % 360) + 540) % 360 - 180);
    let text = diff < 8 ? 'أنت تواجه القبلة الآن — استقم على هذا الاتجاه.' : 'البوصلة تعمل — القبلة في اتجاه ' + directionName(state.bearing) + '.';
    let tone = 'is-good';
    if (typeof accuracy === 'number' && accuracy >= 0) {
      if (accuracy <= 15) text += ' الدقة ممتازة (±' + arNum(Math.round(accuracy)) + '°).';
      else if (accuracy <= 30) {
        text += ' الدقة جيدة (±' + arNum(Math.round(accuracy)) + '°).';
        tone = 'is-warn';
      } else {
        text += ' الدقة ضعيفة (±' + arNum(Math.round(accuracy)) + '°) — حرّك الهاتف على شكل ٨ لإعادة المعايرة.';
        tone = 'is-bad';
      }
    } else {
      text += ' إن لاحظت انحرافًا، حرّك الهاتف على شكل رقم ٨ لإعادة المعايرة.';
    }
    el.textContent = text;
    el.classList.add(tone);
  }

  function updateQibla(lat, lng, label) {
    if (!isFinite(lat) || !isFinite(lng)) return;
    state.bearing = qiblaBearing(lat, lng);
    const degrees = $('#qiblaDegrees');
    if (degrees) {
      degrees.textContent = arNum(Math.round(state.bearing)) + '°';
      degrees.title = 'من الشمال باتجاه ' + directionName(state.bearing);
    }
    const dist = $('#qiblaDistance');
    if (dist) dist.textContent = arNum(Math.round(distanceToKaaba(lat, lng))) + ' كم';
    const city = $('#qiblaCity');
    if (city) city.textContent = label || 'مدينتك';
    rotateNeedle(state.heading != null ? state.bearing - state.heading : state.bearing);
    if (!state.compassHandler) updateCompassStatus('off');
  }

  function setCompassButton(active) {
    const btn = $('#compassBtn');
    if (!btn) return;
    btn.classList.toggle('btn-gold', active);
    btn.classList.toggle('btn-ghost', !active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.innerHTML =
      '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-compass"></use></svg>' +
      (active ? 'إيقاف البوصلة' : 'تشغيل البوصلة الحية');
  }

  function stopCompass() {
    if (state.compassHandler) {
      window.removeEventListener('deviceorientationabsolute', state.compassHandler, true);
      window.removeEventListener('deviceorientation', state.compassHandler, true);
      state.compassHandler = null;
    }
    clearTimeout(state.compassHintTimer);
    state.heading = null;
    rotateNeedle(state.bearing);
    setCompassButton(false);
    updateCompassStatus('off');
  }

  function attachCompass() {
    let gotAbsolute = false;
    let gotAny = false;
    const onOrientation = (e) => {
      const absolute = typeof e.webkitCompassHeading === 'number' || e.absolute === true;
      if (gotAbsolute && !absolute) return;
      let heading = null;
      if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
      else if (typeof e.alpha === 'number') heading = 360 - e.alpha;
      if (heading == null || !isFinite(heading)) return;
      if (absolute) gotAbsolute = true;
      gotAny = true;
      const screenAngle =
        (screen.orientation && typeof screen.orientation.angle === 'number')
          ? screen.orientation.angle
          : typeof window.orientation === 'number'
            ? window.orientation
            : 0;
      const normalized = (heading + screenAngle + 360) % 360;
      state.heading = normalized;
      rotateNeedle(state.bearing - normalized);
      const accuracy = typeof e.webkitCompassAccuracy === 'number' && e.webkitCompassAccuracy >= 0
        ? e.webkitCompassAccuracy
        : null;
      updateCompassStatus('active', accuracy, normalized);
    };
    state.compassHandler = onOrientation;
    window.addEventListener('deviceorientationabsolute', onOrientation, true);
    window.addEventListener('deviceorientation', onOrientation, true);
    setCompassButton(true);
    updateCompassStatus('starting');
    clearTimeout(state.compassHintTimer);
    state.compassHintTimer = setTimeout(() => {
      if (!gotAny && state.compassHandler === onOrientation) {
        updateCompassStatus('nosensor');
        toast('لا تصل بيانات من حساس الاتجاه — قد لا يدعم جهازك البوصلة');
      }
    }, 3200);
  }

  function initCompass() {
    const btn = $('#compassBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (state.compassHandler) {
        stopCompass();
        return;
      }
      if (typeof DeviceOrientationEvent === 'undefined') {
        toast('جهازك لا يدعم البوصلة الحية');
        updateCompassStatus('nosensor');
        return;
      }
      if (window.isSecureContext === false) {
        updateCompassStatus('insecure');
        toast('البوصلة تحتاج اتصالًا آمنًا https');
        return;
      }
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
          .then((permission) => {
            if (permission === 'granted') attachCompass();
            else {
              toast('لم يتم السماح بالوصول إلى البوصلة');
              updateCompassStatus('denied');
            }
          })
          .catch(() => toast('تعذر تشغيل البوصلة على هذا المتصفح'));
      } else {
        attachCompass();
      }
    });
  }

  function geoErrorText(err) {
    const code = err && typeof err.code === 'number' ? err.code : 0;
    if (code === 1) return 'تعذر تحديد الموقع — لم تسمح للمتصفح بالوصول إلى موقعك، اختر مدينتك يدويًا';
    if (code === 2) return 'تعذر تحديد الموقع — خدمة الموقع غير متاحة الآن، اختر مدينتك يدويًا أو أعد المحاولة';
    if (code === 3) return 'تعذر تحديد الموقع — انتهت مهلة تحديد الموقع، أعد المحاولة أو اختر مدينتك يدويًا';
    return 'تعذر تحديد الموقع — اختر مدينتك يدويًا';
  }

  function setGeoStatus(text, warn) {
    const el = $('#geoStatus');
    if (!el) return;
    if (!text) {
      el.hidden = true;
      el.textContent = '';
      el.classList.remove('is-warn');
      return;
    }
    el.hidden = false;
    el.textContent = text;
    el.classList.toggle('is-warn', !!warn);
  }

  function setGeoBusy(busy) {
    const btn = $('#geoBtn');
    if (!btn) return;
    btn.disabled = !!busy;
    btn.classList.toggle('is-busy', !!busy);
    if (busy) btn.setAttribute('aria-busy', 'true');
    else btn.removeAttribute('aria-busy');
  }

  function initPrayer() {
    populateCities();
    if (state.geo) {
      updateQibla(state.geo.lat, state.geo.lng, 'موقعك الحالي');
      const saved = $('#prayerCityLabel');
      if (saved) saved.textContent = 'موقعك الحالي';
    }
    renderHijri();
    const refresh = $('#prayerRefresh');
    if (refresh) {
      refresh.addEventListener('click', () => {
        fetchPrayer(true);
        toast('جارٍ تحديث المواقيت…');
      });
    }
    const geo = $('#geoBtn');
    if (geo) {
      let geoTimer = null;
      geo.addEventListener('click', () => {
        if (!navigator.geolocation) {
          setGeoStatus('المتصفح لا يدعم تحديد الموقع — اختر مدينتك من القائمة يدويًا', true);
          toast('المتصفح لا يدعم تحديد الموقع — اختر مدينتك من القائمة يدويًا');
          return;
        }
        if (window.isSecureContext === false) {
          setGeoStatus('تحديد الموقع يحتاج اتصالًا آمنًا https — اختر مدينتك من القائمة يدويًا', true);
          toast('تحديد الموقع يحتاج اتصالًا آمنًا https — اختر مدينتك من القائمة يدويًا');
          return;
        }
        if (geo.disabled) return;
        setGeoBusy(true);
        setGeoStatus('جارٍ تحديد موقعك…', false);
        let settled = false;
        const finish = () => {
          settled = true;
          clearTimeout(geoTimer);
          setGeoBusy(false);
        };
        clearTimeout(geoTimer);
        geoTimer = setTimeout(() => {
          if (settled) return;
          finish();
          const msg = geoErrorText({ code: 3 });
          setGeoStatus(msg, true);
          toast(msg, 4500);
        }, 18000);
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (settled) return;
            finish();
            state.geo = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            Store.set('geo', state.geo);
            state.prayerTz = browserTimeZone();
            Store.set('prayerTz', state.prayerTz);
            updateQibla(state.geo.lat, state.geo.lng, 'موقعك الحالي');
            fetchPrayer(true);
            setGeoStatus('تم تحديد موقعك — يتم جلب المواقيت', false);
            toast('تم تحديد موقعك — يتم جلب المواقيت');
          },
          (err) => {
            if (settled) return;
            finish();
            const msg = geoErrorText(err);
            setGeoStatus(msg, true);
            toast(msg, 4500);
          },
          { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 }
        );
      });
    }
    const notice = $('#prayerNotice');
    if (notice) {
      notice.addEventListener('click', (e) => {
        if (!e.target.closest('[data-prayer-retry]')) return;
        fetchPrayer(true);
        toast('جارٍ تحديث المواقيت…');
      });
    }
    window.addEventListener('online', () => {
      if (state.prayerNeedsRetry) fetchPrayer(true);
    });
    initCompass();
    ensurePrayer(false);
  }

  /* ------------------------- التنبيهات الصوتية ------------------------- */

  const ADHAN_VOICES = [
    { id: 'default', label: 'الأذان الافتراضي', src: 'assets/audio/adhan.mp3' },
    { id: 'makkah', label: 'أذان المسجد الحرام — مكة', src: 'assets/audio/adhan/Adhan-Makkah.mp3' },
    { id: 'madinah', label: 'أذان المسجد النبوي — المدينة', src: 'assets/audio/adhan/Adhan-Madinah.mp3' },
    { id: 'aqsa', label: 'أذان المسجد الأقصى — القدس', src: 'assets/audio/adhan/Adhan-Alaqsa.mp3' },
    { id: 'egypt', label: 'أذان مصري', src: 'assets/audio/adhan/Adhan-Egypt.mp3' },
    { id: 'halab', label: 'أذان حلب', src: 'assets/audio/adhan/Adhan-Halab.mp3' },
    { id: 'basit', label: 'عبد الباسط عبد الصمد', src: 'assets/audio/adhan/Abdul-Basit.mp3' },
    { id: 'minshawi', label: 'محمد صديق المنشاوي', src: 'assets/audio/adhan/Minshawi.mp3' },
    { id: 'hussaini', label: 'الحسيني', src: 'assets/audio/adhan/Al-Hussaini.mp3' },
    { id: 'saber', label: 'صابر', src: 'assets/audio/adhan/Saber.mp3' },
    { id: 'murad', label: 'حافظ مراد', src: 'assets/audio/adhan/Hafiz-Murad.mp3' },
    { id: 'ghaffar', label: 'عبد الغفار', src: 'assets/audio/adhan/Abdul-Ghaffar.mp3' },
    { id: 'bash', label: 'باقر باش', src: 'assets/audio/adhan/Bakir-Bash.mp3' }
  ];

  function adhanVoiceId() {
    const id = Store.get('adhanVoice', 'default');
    return ADHAN_VOICES.some((v) => v.id === id) ? id : 'default';
  }

  function adhanSrc() {
    const item = ADHAN_VOICES.find((v) => v.id === adhanVoiceId());
    return (item || ADHAN_VOICES[0]).src;
  }

  function applyAdhanVoice() {
    const audio = $('#adhanAudio');
    if (!audio) return;
    const src = adhanSrc();
    if (audio.getAttribute('src') !== src) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) {}
      audio.setAttribute('src', src);
      audio.load();
    }
  }

  function fillAdhanVoices() {
    const select = $('#adhanVoice');
    if (!select) return;
    if (select.dataset.ready !== '1') {
      select.innerHTML = ADHAN_VOICES.map((v) => '<option value="' + esc(v.id) + '">' + esc(v.label) + '</option>').join('');
      select.dataset.ready = '1';
    }
    select.value = adhanVoiceId();
  }

  const SALAWAT_CLIPS = [
    { id: 'ibrahimiyyah', label: 'تلاوة: الصلاة الإبراهيمية', src: 'assets/audio/salawat/ibrahimiyyah.mp3' },
    { id: 'jawharat', label: 'تلاوة: صلاة الجوهرة الكمال', src: 'assets/audio/salawat/jawharat.mp3' }
  ];

  function fillSalawatVoices() {
    const select = $('#salawatVoice');
    if (!select) return;
    let voices = [];
    try {
      voices = window.speechSynthesis ? window.speechSynthesis.getVoices() || [] : [];
    } catch (e) {
      voices = [];
    }
    const arabic = voices.filter((v) => /^ar/i.test(v.lang));
    const others = voices.filter((v) => !/^ar/i.test(v.lang));
    let html = SALAWAT_CLIPS.map((c) => '<option value="clip:' + esc(c.id) + '">' + esc(c.label) + '</option>').join('');
    html += '<optgroup label="أصوات القراءة الآلية (حسب جهازك)">';
    html += '<option value="">صوت الجهاز التلقائي</option>';
    html += arabic.map((v) => '<option value="' + esc(v.voiceURI) + '">' + esc(v.name) + '</option>').join('');
    html += '</optgroup>';
    if (others.length) {
      html += '<optgroup label="أصوات بلغات أخرى">' +
        others.slice(0, 40).map((v) => '<option value="' + esc(v.voiceURI) + '">' + esc(v.name) + ' (' + esc(v.lang) + ')</option>').join('') +
        '</optgroup>';
    }
    const saved = Store.get('salawatVoice', '');
    select.innerHTML = html;
    const valid = SALAWAT_CLIPS.some((c) => 'clip:' + c.id === saved) || saved === '' || voices.some((v) => v.voiceURI === saved);
    select.value = valid ? saved : '';
  }

  let soundTimer = null;
  let primeTimer = null;

  function syncSoundUI() {
    const adhanToggle = $('#adhanToggle');
    if (adhanToggle) adhanToggle.setAttribute('aria-checked', state.sound.adhan ? 'true' : 'false');
    const salawatToggle = $('#salawatToggle');
    if (salawatToggle) salawatToggle.setAttribute('aria-checked', state.sound.salawat ? 'true' : 'false');
    const every = $('#salawatEvery');
    if (every) every.value = String(state.sound.every);
    fillAdhanVoices();
    fillSalawatVoices();
    applyAdhanVoice();
  }

  function primeAdhanAudio() {
    const audio = $('#adhanAudio');
    if (!audio) return;
    try {
      audio.muted = true;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
      clearTimeout(primeTimer);
      primeTimer = setTimeout(() => {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch (e) {}
        audio.muted = false;
      }, 400);
    } catch (e) {
      audio.muted = false;
    }
  }

  function speakSalawat() {
    if (!('speechSynthesis' in window)) {
      toast('متصفحك لا يدعم التذكير الصوتي');
      return false;
    }
    try {
      const utter = new SpeechSynthesisUtterance('اللهم صل على محمد وعلى آل محمد');
      utter.lang = 'ar-SA';
      utter.rate = 0.9;
      const voices = window.speechSynthesis.getVoices() || [];
      const wanted = Store.get('salawatVoice', '');
      const voice = (wanted && voices.find((v) => v.voiceURI === wanted)) || voices.find((v) => /^ar/i.test(v.lang));
      if (voice) {
        utter.voice = voice;
        if (/^ar/i.test(voice.lang)) utter.lang = voice.lang;
      }
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      return false;
    }
  }

  function playSalawat() {
    const sel = Store.get('salawatVoice', '');
    const clip = SALAWAT_CLIPS.find((c) => 'clip:' + c.id === sel);
    if (!clip) return speakSalawat();
    const audio = $('#salawatAudio');
    if (!audio) return speakSalawat();
    try {
      if (audio.getAttribute('src') !== clip.src) audio.setAttribute('src', clip.src);
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) p.catch(() => toast('اضغط أي زر في الصفحة مرة واحدة لتفعيل الصوت', 5000));
      return true;
    } catch (e) {
      return speakSalawat();
    }
  }

  function playAdhan(name) {
    const audio = $('#adhanAudio');
    if (!audio) return;
    clearTimeout(primeTimer);
    applyAdhanVoice();
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    if (radio && !radio.paused) radio.pause();
    const clipAudio = $('#salawatAudio');
    if (clipAudio && !clipAudio.paused) clipAudio.pause();
    try {
      audio.muted = false;
      audio.volume = 1;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) {
        p.catch(() => toast('اضغط أي زر في الصفحة مرة واحدة لتفعيل الصوت', 5000));
      }
    } catch (e) {}
    toast('حان الآن وقت صلاة ' + (name || '') + ' — تقبل الله', 7000);
  }

  function checkAdhan() {
    if (!state.sound.adhan || !state.times || state.prayerDate !== prayerToday()) return;
    const audio = $('#adhanAudio');
    if (audio && !audio.paused && !audio.muted) return;
    const now = Date.now();
    for (let i = 0; i < PRAYER_ORDER.length; i++) {
      const key = PRAYER_ORDER[i][0];
      const t = state.times[key];
      if (!t) continue;
      const diff = now - prayerDateObj(t).getTime();
      if (diff < 0 || diff > 90 * 1000) continue;
      const stamp = (state.prayerDate || prayerToday()) + ':' + key;
      if (Store.get('adhanLast', '') === stamp) continue;
      Store.set('adhanLast', stamp);
      playAdhan(prayerName(key));
      return;
    }
  }

  function checkSalawat() {
    if (!state.sound.salawat) return;
    if (document.visibilityState === 'hidden') return;
    const audio = $('#adhanAudio');
    if (audio && !audio.paused && !audio.muted) return;
    const clipAudio = $('#salawatAudio');
    if (clipAudio && !clipAudio.paused) return;
    if (surahAudio && !surahAudio.paused) return;
    if (radio && !radio.paused) return;
    const now = Date.now();
    if (!state.sound.lastSalawat) {
      state.sound.lastSalawat = now;
      return;
    }
    if (now - state.sound.lastSalawat < state.sound.every * 60000) return;
    state.sound.lastSalawat = now;
    playSalawat();
  }

  function setAdhan(on) {
    state.sound.adhan = !!on;
    Store.set('adhanOn', state.sound.adhan);
    if (state.sound.adhan) {
      primeAdhanAudio();
      toast('تم تفعيل الأذان عند دخول وقت الصلاة');
    } else {
      const audio = $('#adhanAudio');
      if (audio) {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch (e) {}
      }
    }
    syncSoundUI();
  }

  function setSalawat(on) {
    state.sound.salawat = !!on;
    Store.set('salawatOn', state.sound.salawat);
    state.sound.lastSalawat = Date.now();
    if (state.sound.salawat) {
      if (playSalawat()) toast('تم تفعيل التذكير بالصلاة على النبي');
    } else {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      const clipAudio = $('#salawatAudio');
      if (clipAudio) {
        try {
          clipAudio.pause();
          clipAudio.currentTime = 0;
        } catch (e) {}
      }
    }
    syncSoundUI();
  }

  function initSound() {
    syncSoundUI();
    const adhanAudio = $('#adhanAudio');
    if (adhanAudio) {
      adhanAudio.addEventListener('error', () => {
        const src = adhanAudio.getAttribute('src') || '';
        if (!src || src === ADHAN_VOICES[0].src) return;
        Store.set('adhanVoice', 'default');
        fillAdhanVoices();
        applyAdhanVoice();
        toast('تعذر تشغيل صوت الأذان المختار — استخدام الأذان الافتراضي', 4500);
      });
    }
    const adhanToggle = $('#adhanToggle');
    if (adhanToggle) {
      adhanToggle.addEventListener('click', () => setAdhan(adhanToggle.getAttribute('aria-checked') !== 'true'));
    }
    const salawatToggle = $('#salawatToggle');
    if (salawatToggle) {
      salawatToggle.addEventListener('click', () => setSalawat(salawatToggle.getAttribute('aria-checked') !== 'true'));
    }
    const every = $('#salawatEvery');
    if (every) {
      every.addEventListener('change', () => {
        const value = [15, 30, 60].indexOf(Number(every.value)) > -1 ? Number(every.value) : 30;
        state.sound.every = value;
        state.sound.lastSalawat = Date.now();
        Store.set('salawatEvery', value);
      });
    }
    const adhanVoice = $('#adhanVoice');
    if (adhanVoice) {
      adhanVoice.addEventListener('change', () => {
        const id = ADHAN_VOICES.some((v) => v.id === adhanVoice.value) ? adhanVoice.value : 'default';
        Store.set('adhanVoice', id);
        applyAdhanVoice();
        toast('تم اختيار: ' + (ADHAN_VOICES.find((v) => v.id === id) || {}).label);
      });
    }
    const salawatVoice = $('#salawatVoice');
    if (salawatVoice) {
      salawatVoice.addEventListener('change', () => {
        Store.set('salawatVoice', salawatVoice.value);
        if (salawatVoice.value) playSalawat();
      });
    }
    if ('speechSynthesis' in window) {
      const refresh = () => fillSalawatVoices();
      window.speechSynthesis.addEventListener('voiceschanged', refresh);
      setTimeout(refresh, 600);
    }
    const salawatTest = $('#salawatTest');
    if (salawatTest) {
      salawatTest.addEventListener('click', () => {
        if (!playSalawat()) toast('تعذر تشغيل التذكير — متصفحك لا يدعم الأصوات');
      });
    }
    const test = $('#soundTest');
    if (test) {
      test.addEventListener('click', () => {
        const audio = $('#adhanAudio');
        if (!audio) return;
        clearTimeout(primeTimer);
        applyAdhanVoice();
        if (surahAudio && !surahAudio.paused) surahAudio.pause();
        if (radio && !radio.paused) radio.pause();
        const clipAudio = $('#salawatAudio');
        if (clipAudio && !clipAudio.paused) clipAudio.pause();
        try {
          audio.muted = false;
          audio.volume = 0.85;
          audio.currentTime = 0;
          const p = audio.play();
          if (p && p.catch) p.catch(() => toast('تعذر تشغيل الصوت — جرّب الضغط مرة أخرى'));
          setTimeout(() => {
            try {
              audio.pause();
              audio.currentTime = 0;
            } catch (e) {}
            audio.volume = 1;
          }, 6000);
        } catch (e) {
          toast('تعذر تشغيل الصوت');
        }
      });
    }
    if (state.sound.salawat) state.sound.lastSalawat = Date.now();
    if (soundTimer) clearInterval(soundTimer);
    soundTimer = setInterval(() => {
      checkAdhan();
      checkSalawat();
    }, 15000);
  }

  /* ------------------------- الأذكار ------------------------- */

  const AZKAR_FILTERS = [
    { key: 'all', label: 'الكل' },
    { key: 'fav', label: 'المفضلة' },
    { key: 'morning', label: 'الصباح' },
    { key: 'evening', label: 'المساء' },
    { key: 'sleep', label: 'النوم' },
    { key: 'after-prayer', label: 'بعد الصلاة' },
    { key: 'wake', label: 'الاستيقاظ' },
    { key: 'dress', label: 'اللباس' },
    { key: 'home', label: 'المنزل' },
    { key: 'mosque', label: 'المسجد' },
    { key: 'food', label: 'الطعام' },
    { key: 'travel', label: 'السفر' },
    { key: 'market', label: 'السوق' },
    { key: 'khalaa', label: 'الخلاء' },
    { key: 'istikhara', label: 'الاستخارة' },
    { key: 'distress', label: 'الهم والكرب' },
    { key: 'istighfar', label: 'الاستغفار' },
    { key: 'general', label: 'عامة' }
  ];
  const AZKAR_TAG_LABELS = {
    wake: 'الاستيقاظ', dress: 'اللباس', home: 'المنزل', mosque: 'المسجد', food: 'الطعام',
    travel: 'السفر', market: 'السوق', khalaa: 'الخلاء', istikhara: 'الاستخارة',
    distress: 'الهم والكرب', istighfar: 'الاستغفار', general: 'عامة'
  };

  function azkarFavs() {
    const raw = Store.get('azkarFav', []);
    return Array.isArray(raw) ? raw.filter((k) => typeof k === 'string' && /^[a-z-]+:\d+$/.test(k)).slice(0, 400) : [];
  }

  function azkarFavHas(key) {
    return state.azkarFav.indexOf(key) > -1;
  }

  function toggleAzkarFav(key) {
    const i = state.azkarFav.indexOf(key);
    if (i > -1) state.azkarFav.splice(i, 1);
    else state.azkarFav.push(key);
    Store.set('azkarFav', state.azkarFav.slice(0, 400));
    return i === -1;
  }

  function azkarRaw() {
    const saved = Store.get('azkar', null);
    return saved && typeof saved === 'object' ? saved : null;
  }

  function initAzkarState() {
    const saved = azkarRaw();
    state.azkarFav = azkarFavs();
    state.azkarFilter = 'all';
    state.azkarHistory = saved && saved.history && typeof saved.history === 'object' ? saved.history : {};
    if (saved && saved.date === todayKey() && saved.counts) {
      state.azkarCounts = saved.counts;
      state.azkarCompleted = saved.completed && typeof saved.completed === 'object' ? saved.completed : {};
    } else {
      state.azkarCounts = {};
      state.azkarCompleted = {};
      saveAzkarProgress();
    }
    state.azkarCat = (AZKAR[0] && AZKAR[0].id) || '';
  }

  function saveAzkarProgress() {
    const history = {};
    Object.keys(state.azkarHistory || {}).sort().slice(-120).forEach((day) => {
      const list = state.azkarHistory[day];
      if (Array.isArray(list) && list.length) history[day] = list.slice(0, 20);
    });
    Store.set('azkar', {
      date: todayKey(),
      counts: state.azkarCounts,
      completed: state.azkarCompleted,
      history: history
    });
  }

  function azkarCategoryDone(catId) {
    const cat = AZKAR.find((c) => c.id === catId);
    if (!cat) return false;
    return cat.items.every((item, i) => (state.azkarCounts[zikrKey(catId, i)] || 0) >= item.repeat);
  }

  function azkarMarkDone(catId) {
    if (!catId || !azkarCategoryDone(catId)) return;
    const day = todayKey();
    state.azkarHistory[day] = Array.isArray(state.azkarHistory[day]) ? state.azkarHistory[day] : [];
    if (state.azkarHistory[day].indexOf(catId) === -1) state.azkarHistory[day].push(catId);
    if (!state.azkarCompleted[catId]) state.azkarCompleted[catId] = Date.now();
    saveAzkarProgress();
  }

  function activeAzkarCat() {
    return AZKAR.find((c) => c.id === state.azkarCat) || AZKAR[0] || null;
  }

  function zikrKey(catId, index) {
    return catId + ':' + index;
  }

  function azkarEntries() {
    const f = state.azkarFilter || 'all';
    const out = [];
    AZKAR.forEach((cat) => {
      cat.items.forEach((item, index) => {
        const key = zikrKey(cat.id, index);
        let match = false;
        if (f === 'all') match = cat.id === state.azkarCat;
        else if (f === 'fav') match = azkarFavHas(key);
        else match = cat.id === f || item.tag === f;
        if (match) out.push({ cat: cat, index: index, item: item, key: key });
      });
    });
    return out;
  }

  function renderAzkarSuggest() {
    const box = $('#azkarSuggest');
    if (!box) return;
    const h = new Date().getHours();
    let s;
    if (h >= 4 && h < 12) s = { cat: 'morning', title: 'وقت الصباح', msg: 'أذكار الصباح تُقال بعد الفجر إلى الضحى، وهي حصن للمسلم في يومه.' };
    else if (h >= 17 && h < 20) s = { cat: 'evening', title: 'وقت المساء', msg: 'أذكار المساء تُقال بعد العصر إلى المغرب، وهي حصن للمسلم في ليلته.' };
    else if (h >= 20 || h < 4) s = { cat: 'sleep', title: 'وقت الليل', msg: 'قبل النوم يُستحب الوضوء وقراءة أذكار النوم.' };
    else s = { cat: 'after-prayer', title: 'وقت الظهيرة', msg: 'أذكار ما بعد الصلاة تُقال عقب الصلوات المفروضة، ويمكنك تصفح أذكار اليوم لمناسباتك.' };
    const cat = AZKAR.find((c) => c.id === s.cat);
    if (!cat) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.innerHTML =
      '<span class="azkar-suggest-badge">اقتراح حسب وقتك</span>' +
      '<div class="azkar-suggest-copy"><strong>' + esc(s.title) + '</strong><span>' + esc(s.msg) + '</span></div>' +
      '<button class="btn btn-ghost" type="button" data-azkar-goto="' + esc(cat.id) + '">افتح ' + esc(cat.name) + '</button>';
  }

  function renderAzkarTabs() {
    const tabs = $('#azkarTabs');
    if (!tabs) return;
    const favMode = (state.azkarFilter || 'all') !== 'all';
    tabs.innerHTML = AZKAR.map((c) => {
      const active = !favMode && c.id === state.azkarCat;
      return (
        '<button class="tab' + (active ? ' active' : '') + '" type="button" role="tab" aria-selected="' + active + '" aria-controls="azkarList" tabindex="' + (active ? 0 : -1) + '" data-id="' + esc(c.id) + '">' +
          esc(c.name) +
        '</button>'
      );
    }).join('');
    tabs.dataset.cat = state.azkarCat + '|' + (state.azkarFilter || 'all');
  }

  function renderAzkarFilters() {
    const box = $('#azkarFilters');
    if (!box) return;
    const cur = state.azkarFilter || 'all';
    box.innerHTML = AZKAR_FILTERS.map((f) => {
      const on = cur === f.key;
      const extra = f.key === 'fav' ? ' <b>' + arNum(state.azkarFav.length) + '</b>' : '';
      return '<button class="azkar-filter' + (on ? ' is-active' : '') + '" type="button" data-af="' + f.key + '" aria-pressed="' + on + '">' + esc(f.label) + extra + '</button>';
    }).join('');
  }

  function zikrCardHtml(entry) {
    const item = entry.item;
    const key = entry.key;
    const count = state.azkarCounts[key] || 0;
    const pct = Math.min(100, Math.round((count / item.repeat) * 100));
    const done = count >= item.repeat;
    const fav = azkarFavHas(key);
    const tagTxt = entry.cat.id === 'daily' || entry.cat.id === 'general'
      ? (AZKAR_TAG_LABELS[item.tag] || '')
      : entry.cat.name;
    const sourceTxt = item.source || 'لم يُخرَّج بعد — راجع كتب الأذكار المعتمدة';
    return (
      '<article class="zikr-card card' + (done ? ' done' : '') + '" data-key="' + esc(key) + '" data-repeat="' + item.repeat + '">' +
        '<div class="zikr-top">' +
          (tagTxt ? '<span class="zikr-tag">' + esc(tagTxt) + '</span>' : '') +
          '<button class="fav-btn zikr-fav' + (fav ? ' is-fav' : '') + '" type="button" data-zfav aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + (fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة') + '" title="المفضلة">' +
            '<svg aria-hidden="true" focusable="false" class="icon heart-outline"><use href="#i-heart"></use></svg>' +
            '<svg aria-hidden="true" focusable="false" class="icon heart-fill"><use href="#i-heart-fill"></use></svg>' +
          '</button>' +
        '</div>' +
        '<p class="zikr-text">' + esc(item.text) + '</p>' +
        (item.fadl ? '<p class="zikr-fadl">' + esc(item.fadl) + '</p>' : '') +
        '<p class="zikr-source"><span>المصدر:</span> ' + esc(sourceTxt) + '</p>' +
        '<div class="zikr-foot">' +
          '<span class="zikr-repeat">التكرار <b>' + arNum(item.repeat) + '</b></span>' +
          '<div class="zikr-bar"><i style="width:' + pct + '%"></i></div>' +
          '<span class="zikr-count">' + arNum(count) + ' / ' + arNum(item.repeat) + '</span>' +
          '<button class="zikr-reset" type="button" data-zreset title="إعادة عدّاد هذا الذكر" aria-label="إعادة عدّاد هذا الذكر"' + (count > 0 ? '' : ' hidden') + '>↺</button>' +
          '<button class="zikr-btn" type="button">' + (done ? 'تم ✓' : 'سبّح') + '</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderAzkar() {
    const box = $('#azkarList');
    if (!box) return;
    const entries = azkarEntries();
    const f = state.azkarFilter || 'all';
    box.dataset.cat = state.azkarCat + '|' + f;
    box.dataset.fav = String(state.azkarFav.length);
    if (!entries.length) {
      const msg = f === 'fav'
        ? 'لا توجد أذكار في المفضلة بعد — اضغط على قلب أي ذكر لإضافته هنا.'
        : (f === 'all' ? 'لا توجد أذكار.' : 'لا توجد أذكار مصنّفة تحت هذا الوقت أو المناسبة.');
      box.innerHTML = '<p class="panel-hint azkar-empty">' + esc(msg) + '</p>';
      updateAzkarProgress();
      return;
    }
    box.innerHTML = entries.map(zikrCardHtml).join('');
    updateAzkarProgress();
  }

  function updateAzkarProgress() {
    const el = $('#azkarProgress');
    if (!el) return;
    const entries = azkarEntries();
    const f = state.azkarFilter || 'all';
    let done = 0;
    entries.forEach((en) => {
      if ((state.azkarCounts[en.key] || 0) >= en.item.repeat) done++;
    });
    const total = entries.length;
    let allTotal = 0;
    AZKAR.forEach((cat) => cat.items.forEach((item, i) => { allTotal += state.azkarCounts[cat.id + ':' + i] || 0; }));
    let head;
    if (f === 'all') {
      const cat = activeAzkarCat();
      head = total > 0 && done >= total
        ? 'تم بحمد الله — أكملت ' + esc(cat ? cat.name : '')
        : 'أكملت <b>' + arNum(done) + '</b> من <b>' + arNum(total) + '</b>';
    } else {
      const label = (AZKAR_FILTERS.find((x) => x.key === f) || {}).label || '';
      head = 'أكملت <b>' + arNum(done) + '</b> من <b>' + arNum(total) + '</b> — ' + esc(label);
    }
    el.innerHTML = head + ' <span class="azkar-total">· إجمالي التسبيحات اليوم: <b>' + arNum(allTotal) + '</b></span>';
  }

  function initAzkar() {
    initAzkarState();
    AZKAR.forEach((cat) => azkarMarkDone(cat.id));
    renderAzkarSuggest();
    renderAzkarTabs();
    renderAzkarFilters();
    const tabs = $('#azkarTabs');
    const openCat = (id) => {
      if (!AZKAR.some((c) => c.id === id)) return;
      state.azkarCat = id;
      state.azkarFilter = 'all';
      renderAzkarTabs();
      renderAzkarFilters();
      renderAzkar();
    };
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab');
        if (btn) openCat(btn.dataset.id);
      });
      tabKeyNav(tabs, (btn) => openCat(btn.dataset.id), '.tab.active');
    }
    const filters = $('#azkarFilters');
    if (filters) {
      filters.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-af]');
        if (!btn) return;
        state.azkarFilter = btn.dataset.af || 'all';
        renderAzkarTabs();
        renderAzkarFilters();
        renderAzkar();
      });
    }
    const suggest = $('#azkarSuggest');
    if (suggest) {
      suggest.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-azkar-goto]');
        if (btn) openCat(btn.dataset.azkarGoto);
      });
    }
    const list = $('#azkarList');
    if (list) {
      list.addEventListener('click', (e) => {
        const card = e.target.closest('.zikr-card');
        if (!card) return;
        const key = card.dataset.key;
        const repeat = Number(card.dataset.repeat);
        const catId = key.split(':')[0];
        const index = Number(key.split(':')[1]);
        const cat = AZKAR.find((c) => c.id === catId);
        if (!cat) return;
        const item = cat.items[index];
        if (!item) return;
        const favBtn = e.target.closest('[data-zfav]');
        if (favBtn) {
          const on = toggleAzkarFav(key);
          favBtn.classList.toggle('is-fav', on);
          favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
          favBtn.setAttribute('aria-label', on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة');
          renderAzkarFilters();
          toast(on ? 'أُضيف الذكر إلى المفضلة' : 'أُزيل الذكر من المفضلة');
          if (state.azkarFilter === 'fav') renderAzkar();
          return;
        }
        if (e.target.closest('[data-zreset]')) {
          state.azkarCounts[key] = 0;
          saveAzkarProgress();
          renderAzkar();
          toast('أُعيد عدّاد الذكر');
          return;
        }
        const current = state.azkarCounts[key] || 0;
        if (current >= repeat) return;
        const next = current + 1;
        state.azkarCounts[key] = next;
        saveAzkarProgress();

        const done = next >= repeat;
        card.classList.toggle('done', done);
        const bar = card.querySelector('.zikr-bar i');
        if (bar) bar.style.width = Math.min(100, Math.round((next / repeat) * 100)) + '%';
        const countEl = card.querySelector('.zikr-count');
        if (countEl) countEl.textContent = arNum(next) + ' / ' + arNum(repeat);
        const btn = card.querySelector('.zikr-btn');
        if (btn) btn.textContent = done ? 'تم ✓' : 'سبّح';
        const resetBtn = card.querySelector('[data-zreset]');
        if (resetBtn) resetBtn.hidden = false;

        updateAzkarProgress();
        if (done && azkarCategoryDone(cat.id) && !state.azkarCompleted[cat.id]) {
          azkarMarkDone(cat.id);
          renderCloudProfile();
          toast('تقبّل الله — أكملت ' + cat.name);
          if (navigator.vibrate) {
            try { navigator.vibrate(30); } catch (err) { /* تجاهل */ }
          }
        }
      });
    }
  }

  /* ------------------------- السبحة ------------------------- */

  function loadTasbihState() {
    const saved = Store.get('tasbih', null);
    if (saved && typeof saved.i === 'number') {
      state.tasbih = {
        i: clamp(saved.i, 0, Math.max(0, TASBIH_PRESETS.length - 1)),
        target: clamp(Number(saved.target) || 33, 1, 9999),
        count: Math.max(0, Number(saved.count) || 0)
      };
    }
    const select = $('#tasbihSelect');
    if (select) {
      select.innerHTML = TASBIH_PRESETS.map((p, i) => '<option value="' + i + '">' + esc(p[0]) + '</option>').join('');
      select.value = String(state.tasbih.i);
      select.addEventListener('change', () => {
        const i = Number(select.value);
        state.tasbih = { i: i, target: TASBIH_PRESETS[i][1], count: 0 };
        const targetSel = $('#tasbihTarget');
        if (targetSel) targetSel.value = String(state.tasbih.target);
        Store.set('tasbih', state.tasbih);
        renderTasbih();
      });
    }
    const target = $('#tasbihTarget');
    if (target) {
      target.value = String(state.tasbih.target);
      target.addEventListener('change', () => {
        state.tasbih.target = Math.max(1, Number(target.value) || 33);
        state.tasbih.count = Math.min(state.tasbih.count, state.tasbih.target);
        Store.set('tasbih', state.tasbih);
        renderTasbih();
      });
    }
    const reset = $('#tasbihReset');
    if (reset) {
      reset.addEventListener('click', () => {
        state.tasbih.count = 0;
        Store.set('tasbih', state.tasbih);
        renderTasbih();
        toast('تم تصفير العدّاد');
      });
    }
    const tap = $('#tasbihTap');
    if (tap) {
      tap.addEventListener('click', tapTasbih);
    }
  }

  function renderTasbih() {
    const preset = TASBIH_PRESETS[state.tasbih.i];
    if (!preset) return;
    const zikr = $('#tasbihZikr');
    if (zikr) zikr.textContent = preset[0];
    const count = $('#tasbihCount');
    if (count) count.textContent = arNum(state.tasbih.count);
    const targetLabel = $('#tasbihTargetLabel');
    if (targetLabel) targetLabel.textContent = 'من ' + arNum(state.tasbih.target);
    const ring = $('#tasbihRing');
    const pct = clamp((state.tasbih.count / state.tasbih.target) * 100, 0, 100);
    if (ring) {
      ring.style.setProperty('--p', String(Math.round(pct)));
      ring.classList.toggle('complete', state.tasbih.count >= state.tasbih.target);
    }
    const hint = $('#tasbihHint');
    if (hint) {
      hint.textContent =
        state.tasbih.count >= state.tasbih.target
          ? 'أتممت العدد — تقبّل الله. اضغط مرة أخرى لبدء دورة جديدة.'
          : 'اضغط على الدائرة أو المسافة للعد';
    }
  }

  function tapTasbih() {
    let c = state.tasbih.count;
    if (c >= state.tasbih.target) c = 0;
    state.tasbih.count = c + 1;
    Store.set('tasbih', state.tasbih);
    renderTasbih();
    if (navigator.vibrate) {
      try {
        navigator.vibrate(8);
      } catch (e) {
        /* تجاهل */
      }
    }
  }

  /* ------------------------- التفسير ------------------------- */

  function fillTafsirSelect() {
    const select = $('#tafsirSelect');
    if (!select) return;
    if (!TAFSIRS.length) {
      select.innerHTML = '<option value="">لا توجد كتب متاحة</option>';
      return;
    }
    select.innerHTML = TAFSIRS.map(
      (t) => '<option value="' + esc(t.slug) + '">' + esc(t.name) + ' — ' + esc(t.author) + '</option>'
    ).join('');
    if (!TAFSIRS.some((t) => t.slug === state.tafsir)) state.tafsir = TAFSIRS[0].slug;
    select.value = state.tafsir;
    fillTafsirCompareSelect();
    renderTafsirCompareChips();
  }

  function tafsirBySlug(slug) {
    for (let i = 0; i < TAFSIRS.length; i++) if (TAFSIRS[i].slug === slug) return TAFSIRS[i];
    return null;
  }

  function saveTafsirCompare() {
    persistSetting('tafsirCompare', state.tafsirCompare.join(','));
  }

  function compareSlugs() {
    const out = [];
    (state.tafsirCompare || []).forEach((slug) => {
      if (slug && slug !== state.tafsir && tafsirBySlug(slug) && out.indexOf(slug) === -1 && out.length < 3) out.push(slug);
    });
    return out;
  }

  function fillTafsirCompareSelect() {
    const select = $('#tafsirCompare');
    if (!select) return;
    const used = compareSlugs();
    const maxed = used.length >= 3;
    const opts = maxed ? [] : TAFSIRS.filter((t) => t.slug !== state.tafsir && used.indexOf(t.slug) === -1);
    select.innerHTML = opts.length
      ? '<option value="">اختر كتابًا…</option>' + opts.map((t) => '<option value="' + esc(t.slug) + '">' + esc(t.name) + '</option>').join('')
      : '<option value="">' + (maxed ? 'اكتمل الحد الأقصى للمقارنة (٤ كتب)' : 'لا توجد كتب أخرى متاحة') + '</option>';
    select.value = '';
    const addBtn = $('#tafsirCompareAdd');
    if (addBtn) addBtn.disabled = !opts.length;
  }

  function renderTafsirCompareChips() {
    const box = $('#tafsirCompareChips');
    if (!box) return;
    const slugs = compareSlugs();
    box.hidden = !slugs.length;
    if (!slugs.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<span class="tafsir-chips-label">المقارنة مع:</span>' + slugs.map((slug) => {
      const t = tafsirBySlug(slug) || { name: slug, author: '' };
      return '<span class="tafsir-chip">' + esc(t.name) +
        '<button type="button" class="tafsir-chip-x" data-compare-remove="' + esc(slug) + '" aria-label="إزالة ' + esc(t.name) + ' من المقارنة" title="إزالة من المقارنة"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-close"></use></svg></button></span>';
    }).join('') + '<span class="tafsir-chips-count">' + arNum(slugs.length + 1) + ' كتب</span>';
  }

  function plainTafsir(html) {
    if (!html) return '';
    const source = String(html)
      .replace(/<\s*br\s*\/?>/gi, '\n')
      .replace(/<\/\s*(p|div|li|h[1-6]|tr)\s*>/gi, '\n\n');
    const doc = new DOMParser().parseFromString(source, 'text/html');
    return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').replace(/[ \t]+\n/g, '\n').trim();
  }

  function fetchTafsirEdition(slug, surah) {
    const key = slug + ':' + surah;
    if (state.tafsirCache[key]) return Promise.resolve(state.tafsirCache[key]);
    const ctrl = 'AbortController' in window ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 18000) : null;
    const path = encodeURIComponent(slug) + '/' + surah + '.json';
    const opts = ctrl ? { signal: ctrl.signal } : undefined;
    const get = (base) =>
      fetch(base + path, opts).then((res) => {
        if (!res.ok) throw new Error('http ' + res.status);
        return res.json();
      });
    return get(TAFSIR_URL)
      .catch(() => get(TAFSIR_RAW))
      .then((json) => {
        if (timer) clearTimeout(timer);
        const list = Array.isArray(json) ? json : json && Array.isArray(json.ayahs) ? json.ayahs : [];
        const map = {};
        list.forEach((item) => {
          const n = Number(item.ayah || item.number || item.aya);
          if (n) map[n] = item.text || item.tafsir || '';
        });
        state.tafsirCache[key] = map;
        return map;
      })
      .catch((err) => {
        if (timer) clearTimeout(timer);
        throw err;
      });
  }

  function renderTafsirView() {
    const v = state.tafsirView;
    if (!v) return;
    const meta = SURAH_META[v.surah - 1] || { name: '', count: 0 };
    const title = $('#tafsirTitle');
    if (title) title.textContent = 'سورة ' + meta.name + ' — الآية ' + arNum(v.ayah);
    const label = $('#tafsirAyahLabel');
    if (label) label.textContent = 'الآية ' + arNum(v.ayah) + ' من ' + arNum(meta.count || 0);
    const prev = $('#tafsirPrev');
    const next = $('#tafsirNext');
    if (prev) prev.disabled = v.surah <= 1 && v.ayah <= 1;
    if (next) next.disabled = v.surah >= 114 && v.ayah >= (meta.count || 0);
    const body = $('#tafsirBody');
    if (!body) return;
    const verse = (window.QURAN_TEXT && window.QURAN_TEXT[v.surah - 1] && window.QURAN_TEXT[v.surah - 1][v.ayah - 1]) || '';
    const compare = compareSlugs();
    const tDialog = $('#tafsirDialog');
    if (tDialog) tDialog.classList.toggle('has-compare', compare.length > 0);
    if (!compare.length) {
      body.innerHTML = '<p class="tafsir-verse"></p><div class="tafsir-text"><p class="tafsir-loading">جارٍ تحميل التفسير…</p></div>';
    } else {
      const cols = [state.tafsir].concat(compare).map((slug) => {
        const t = tafsirBySlug(slug) || { name: slug, author: '' };
        return '<section class="tafsir-col" data-tafsir-col="' + esc(slug) + '" aria-label="' + esc(t.name) + '">' +
          '<header class="tafsir-col-head"><strong>' + esc(t.name) + '</strong><small>' + esc(t.author || '') + '</small></header>' +
          '<div class="tafsir-text" data-tafsir-slug="' + esc(slug) + '"><p class="tafsir-loading">جارٍ تحميل التفسير…</p></div></section>';
      }).join('');
      body.innerHTML = '<p class="tafsir-verse"></p><div class="tafsir-compare-grid" data-count="' + (compare.length + 1) + '">' + cols + '</div>';
    }
    const verseEl = $('.tafsir-verse', body);
    if (verseEl) verseEl.textContent = '﴿ ' + verse + ' ﴾';
    loadTafsirText();
  }

  function loadTafsirText() {
    const v = state.tafsirView;
    if (!v) return;
    const holders = $$('#tafsirBody .tafsir-text');
    if (!holders.length) return;
    const req = ++state.tafsirRequest;
    const single = holders.length === 1 && !holders[0].dataset.tafsirSlug;
    holders.forEach((holder) => {
      const slug = holder.dataset.tafsirSlug || state.tafsir;
      if (!slug) return;
      holder.innerHTML = '<p class="tafsir-loading">جارٍ تحميل التفسير…</p>';
      fetchTafsirEdition(slug, v.surah)
        .then((map) => {
          if (req !== state.tafsirRequest) return;
          const text = map[v.ayah] ? plainTafsir(map[v.ayah]) : '';
          if (!text) {
            holder.innerHTML = '<p class="tafsir-empty">هذا الكتاب لا يتضمن تفسيرًا لهذه الآية. جرّب اختيار كتاب آخر من القائمة.</p>';
            return;
          }
          holder.innerHTML = '';
          text.split(/\n{2,}/).forEach((part) => {
            if (!part.trim()) return;
            const p = document.createElement('p');
            p.className = 'tafsir-para';
            p.textContent = part.trim();
            holder.appendChild(p);
          });
        })
        .catch(() => {
          if (req !== state.tafsirRequest) return;
          holder.innerHTML =
            '<p class="tafsir-empty">تعذر تحميل التفسير. تأكد من اتصال الإنترنت ثم أعد المحاولة.</p>' +
            '<button class="btn btn-ghost" type="button"' + (single ? ' id="tafsirRetry"' : '') + ' data-tafsir-retry="' + esc(slug) + '">إعادة المحاولة</button>';
        });
    });
  }

  let tafsirSearchSeq = 0;

  function clearTafsirSearchState(hint) {
    const results = $('#tafsirSearchResults');
    const status = $('#tafsirSearchStatus');
    if (results) { results.innerHTML = ''; delete results.dataset.surah; }
    if (status) status.textContent = hint || '';
  }

  function tafsirTermVariants(t) {
    const out = [t];
    const add = (x) => {
      if (x && x.length >= 2 && out.indexOf(x) === -1) out.push(x);
    };
    if ((t.indexOf('و') === 0 || t.indexOf('ف') === 0) && t.length >= 5) add(t.slice(1));
    if ((t.indexOf('ب') === 0 || t.indexOf('ك') === 0 || t.indexOf('ل') === 0) && t.length >= 5) add(t.slice(1));
    if (t.indexOf('لل') === 0 && t.length >= 5) add(t.slice(2));
    out.slice().forEach((x) => {
      if (x.indexOf('ال') === 0 && x.length >= 4) add(x.slice(2));
    });
    return out;
  }

  function tafsirSearchTerms(tokens) {
    const out = [];
    tokens.forEach((t) => {
      tafsirTermVariants(t).forEach((x) => {
        if (out.indexOf(x) === -1) out.push(x);
      });
    });
    return out;
  }

  function runTafsirSearch() {
    const v = state.tafsirView;
    const input = $('#tafsirSearchInput');
    const status = $('#tafsirSearchStatus');
    const results = $('#tafsirSearchResults');
    if (!v || !input || !status || !results) return;
    const q = input.value.trim();
    const seq = ++tafsirSearchSeq;
    const book = tafsirBySlug(state.tafsir);
    const bookName = (book && book.name) || 'التفسير';
    const sname = (SURAH_META[v.surah - 1] || {}).name || '';
    if (!q) {
      clearTafsirSearchState('اكتب كلمة أو جملة للبحث داخل التفسير.');
      return;
    }
    const tokens = uniNormMap(q).norm.split(' ').filter((t) => t.length > 0);
    if (!tokens.length) {
      clearTafsirSearchState('اكتب كلمة صحيحة للبحث.');
      return;
    }
    const slug = state.tafsir;
    const surah = v.surah;
    const terms = tafsirSearchTerms(tokens);
    results.innerHTML = '';
    delete results.dataset.surah;
    status.textContent = 'جارٍ البحث في ' + bookName + ' داخل سورة ' + sname + '…';
    fetchTafsirEdition(slug, surah)
      .then((map) => {
        if (seq !== tafsirSearchSeq) return;
        const hits = [];
        Object.keys(map).map((n) => Number(n)).filter((n) => n > 0).sort((a, b) => a - b).forEach((n) => {
          const text = plainTafsir(map[n]);
          if (!text) return;
          const norm = uniNormMap(text).norm;
          if (tokens.every((t) => tafsirTermVariants(t).some((x) => norm.indexOf(x) > -1))) hits.push({ ayah: n, text: text });
        });
        if (!hits.length) {
          status.textContent = 'لا توجد نتائج لـ «' + q + '» في ' + bookName + ' داخل سورة ' + sname + '.';
          return;
        }
        results.dataset.surah = String(surah);
        const shown = hits.slice(0, 40);
        status.textContent = 'عدد النتائج: ' + arNum(hits.length) + ' في ' + bookName + ' — سورة ' + sname + (hits.length > shown.length ? ' (أول ' + arNum(shown.length) + ' نتيجة)' : '');
        results.innerHTML = shown.map((h) => {
          const snip = uniSnippet(h.text, [terms], 220);
          return '<button type="button" class="tafsir-hit" data-tafsir-hit="' + h.ayah + '">' +
            '<span class="tafsir-hit-ref">سورة ' + esc(sname) + ' — الآية ' + arNum(h.ayah) + '</span>' +
            '<span class="tafsir-hit-snip">' + snip + '</span></button>';
        }).join('');
      })
      .catch(() => {
        if (seq !== tafsirSearchSeq) return;
        status.textContent = 'تعذر تحميل التفسير للبحث فيه — تحقق من الاتصال بالإنترنت ثم أعد المحاولة.';
      });
  }

  function openTafsir(surah, ayah) {
    if (!TAFSIRS.length) {
      toast('ملف كتب التفسير غير موجود — أعد تحميل الصفحة');
      return;
    }
    if (!window.QURAN_TEXT) {
      ensureQuran().then(() => openTafsir(surah, ayah)).catch(() => {});
      return;
    }
    const s = clamp(Number(surah) || 1, 1, 114);
    const count = (window.QURAN_TEXT[s - 1] || []).length || 1;
    const a = clamp(Number(ayah) || 1, 1, count);
    const prevView = state.tafsirView;
    state.tafsirView = { surah: s, ayah: a };
    const searchResults = $('#tafsirSearchResults');
    if (searchResults && searchResults.dataset.surah && (!prevView || prevView.surah !== s)) clearTafsirSearchState('');
    renderTafsirFavButton();
    const notePanel = $('#tafsirNotePanel');
    if (notePanel) {
      notePanel.hidden = true;
      notePanel.dataset.key = '';
    }
    const dialog = $('#tafsirDialog');
    if (!dialog) return;
    if (!dialog.open) {
      fillTafsirSelect();
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    renderTafsirView();
    paintTafsirMarksUI();
  }

  function stepTafsir(delta) {
    const v = state.tafsirView;
    if (!v || !window.QURAN_TEXT) return;
    let s = v.surah;
    let a = v.ayah;
    if (delta < 0) {
      if (a > 1) a--;
      else if (s > 1) {
        s--;
        a = (window.QURAN_TEXT[s - 1] || []).length || 1;
      } else return;
    } else {
      const count = (window.QURAN_TEXT[s - 1] || []).length;
      if (a < count) a++;
      else if (s < 114) {
        s++;
        a = 1;
      } else return;
    }
    openTafsir(s, a);
  }

  function gotoAyahPage() {
    const v = state.tafsirView;
    if (!v) return;
    const dialog = $('#tafsirDialog');
    if (dialog) dialog.close();
    if (!window.QURAN_PAGES) {
      toast('وضع الصفحات غير متاح');
      return;
    }
    if (state.quranMode !== 'pages') setQuranMode('pages');
    if (location.hash !== '#quran') location.hash = '#quran';
    const page = pageOfAyah(v.surah, v.ayah);
    setTimeout(() => gotoPage(page), 140);
  }

  function ayahDeepLink(surah, ayah) {
    return location.origin + location.pathname + '#quran/' + surah + '/' + ayah;
  }

  function fallbackCopyText(url, done, fail) {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (ok) done();
      else fail();
    } catch (e) {
      fail();
    }
  }

  function copyAyahLink() {
    const v = state.tafsirView;
    if (!v) return;
    const url = ayahDeepLink(v.surah, v.ayah);
    const done = () => toast('تم نسخ رابط الآية');
    const fail = () => toast('تعذر نسخ الرابط — انسخه يدويًا: ' + url, 4500);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, () => fallbackCopyText(url, done, fail));
    } else {
      fallbackCopyText(url, done, fail);
    }
  }

  function initTafsir() {
    fillTafsirSelect();
    const select = $('#tafsirSelect');
    if (select) {
      select.addEventListener('change', () => {
        state.tafsir = select.value;
        persistSetting('tafsir', state.tafsir);
        const kept = compareSlugs();
        if (kept.length !== (state.tafsirCompare || []).length) {
          state.tafsirCompare = kept;
          saveTafsirCompare();
        }
        fillTafsirCompareSelect();
        renderTafsirCompareChips();
        renderTafsirView();
        const panel = $('#tafsirSearchPanel');
        const qInput = $('#tafsirSearchInput');
        if (panel && !panel.hidden && qInput && qInput.value.trim()) runTafsirSearch();
        else clearTafsirSearchState('');
      });
    }
    const cmpSelect = $('#tafsirCompare');
    const cmpAdd = $('#tafsirCompareAdd');
    if (cmpAdd) {
      cmpAdd.addEventListener('click', () => {
        const slug = cmpSelect ? cmpSelect.value : '';
        if (!slug || !tafsirBySlug(slug) || slug === state.tafsir) {
          toast('اختر كتاب تفسير مختلفًا لإضافته للمقارنة');
          return;
        }
        const cur = compareSlugs();
        if (cur.indexOf(slug) > -1) return;
        if (cur.length >= 3) {
          toast('الحد الأقصى ٤ كتب في المقارنة معًا');
          return;
        }
        state.tafsirCompare = cur.concat(slug);
        saveTafsirCompare();
        fillTafsirCompareSelect();
        renderTafsirCompareChips();
        renderTafsirView();
        toast('أُضيف ' + (tafsirBySlug(slug).name || '') + ' للمقارنة');
      });
    }
    const cmpChips = $('#tafsirCompareChips');
    if (cmpChips) {
      cmpChips.addEventListener('click', (e) => {
        const x = e.target.closest('[data-compare-remove]');
        if (!x) return;
        const slug = x.dataset.compareRemove;
        state.tafsirCompare = compareSlugs().filter((s) => s !== slug);
        saveTafsirCompare();
        fillTafsirCompareSelect();
        renderTafsirCompareChips();
        renderTafsirView();
        toast('أُزيل ' + ((tafsirBySlug(slug) || {}).name || '') + ' من المقارنة');
      });
    }
    const tfSearchBtn = $('#tafsirSearchBtn');
    const tfSearchPanel = $('#tafsirSearchPanel');
    const tfSearchInput = $('#tafsirSearchInput');
    if (tfSearchBtn && tfSearchPanel) {
      tfSearchBtn.addEventListener('click', () => {
        const willShow = tfSearchPanel.hidden;
        tfSearchPanel.hidden = !willShow;
        tfSearchBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
        if (willShow && tfSearchInput) setTimeout(() => { try { tfSearchInput.focus(); } catch (e) { /* تجاهل */ } }, 40);
      });
    }
    const tfSearchGo = $('#tafsirSearchGo');
    if (tfSearchGo) tfSearchGo.addEventListener('click', runTafsirSearch);
    if (tfSearchInput) {
      tfSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          runTafsirSearch();
        }
      });
    }
    const tfSearchResults = $('#tafsirSearchResults');
    if (tfSearchResults) {
      tfSearchResults.addEventListener('click', (e) => {
        const hit = e.target.closest('[data-tafsir-hit]');
        if (!hit) return;
        const v = state.tafsirView;
        if (!v) return;
        openTafsir(v.surah, Number(hit.dataset.tafsirHit));
      });
    }
    const prev = $('#tafsirPrev');
    const next = $('#tafsirNext');
    if (prev) prev.addEventListener('click', () => stepTafsir(-1));
    if (next) next.addEventListener('click', () => stepTafsir(1));
    const gotoBtn = $('#tafsirGotoPage');
    if (gotoBtn) gotoBtn.addEventListener('click', gotoAyahPage);
    const copyLinkBtn = $('#tafsirCopyLink');
    if (copyLinkBtn) copyLinkBtn.addEventListener('click', copyAyahLink);
    const shareAyahBtn = $('#tafsirShareAyah');
    if (shareAyahBtn) shareAyahBtn.addEventListener('click', openAyahImageDialog);
    const body = $('#tafsirBody');
    if (body) {
      body.addEventListener('click', (e) => {
        if (e.target.closest('#tafsirRetry, [data-tafsir-retry]')) loadTafsirText();
      });
    }
    const tfBm = $('#tafsirBookmarkBtn');
    if (tfBm) {
      tfBm.addEventListener('click', () => {
        const v = state.tafsirView;
        if (!v) return;
        if (bmHas(v.surah, v.ayah)) {
          bmRemove(v.surah, v.ayah);
          toast('أُزيلت العلامة المرجعية عن ' + ayahRefLabel(v.surah, v.ayah));
        } else {
          bmAdd(v.surah, v.ayah);
          toast('تم حفظ العلامة المرجعية: ' + ayahRefLabel(v.surah, v.ayah));
        }
        state.bookmark = quranMarks.bookmarks[0] || null;
      });
    }
    const tfNoteBtn = $('#tafsirNoteBtn');
    const tfNotePanel = $('#tafsirNotePanel');
    const tfNoteText = $('#tafsirNoteText');
    if (tfNoteBtn && tfNotePanel) {
      tfNoteBtn.addEventListener('click', () => {
        const v = state.tafsirView;
        if (!v) return;
        const willShow = tfNotePanel.hidden;
        tfNotePanel.hidden = !willShow;
        tfNoteBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
        if (willShow) {
          const note = noteFor(v.surah, v.ayah);
          if (tfNoteText) {
            tfNoteText.value = note ? note.text : '';
            setTimeout(() => { try { tfNoteText.focus(); } catch (e) { /* تجاهل */ } }, 40);
          }
          const del = $('#tafsirNoteDelete');
          if (del) del.hidden = !note;
        }
      });
    }
    const tfNoteSave = $('#tafsirNoteSave');
    if (tfNoteSave) {
      tfNoteSave.addEventListener('click', () => {
        const v = state.tafsirView;
        if (!v || !tfNoteText) return;
        const text = tfNoteText.value.trim();
        const msg = $('#tafsirNoteMsg');
        if (!text) {
          if (msg) msg.textContent = 'اكتب نص الملاحظة أولًا، أو احذف الملاحظة بزر الحذف.';
          tfNoteText.focus();
          return;
        }
        saveQuranNote(v.surah, v.ayah, text);
        const saved = noteFor(v.surah, v.ayah);
        if (tfNoteText && saved) tfNoteText.value = saved.text;
        if (msg) msg.textContent = 'تم حفظ الملاحظة على جهازك';
        toast('تم حفظ الملاحظة الشخصية على ' + ayahRefLabel(v.surah, v.ayah));
        setTimeout(() => { const m = $('#tafsirNoteMsg'); if (m) m.textContent = ''; }, 3200);
      });
    }
    const tfNoteDel = $('#tafsirNoteDelete');
    if (tfNoteDel) {
      tfNoteDel.addEventListener('click', () => {
        const v = state.tafsirView;
        if (!v) return;
        deleteQuranNote(v.surah, v.ayah);
        if (tfNoteText) tfNoteText.value = '';
        const msg = $('#tafsirNoteMsg');
        if (msg) msg.textContent = 'حُذفت الملاحظة';
        toast('حُذفت الملاحظة الشخصية');
        setTimeout(() => { const m = $('#tafsirNoteMsg'); if (m) m.textContent = ''; }, 2600);
      });
    }
    const tfMarksBtn = $('#tafsirMarksBtn');
    if (tfMarksBtn) {
      tfMarksBtn.addEventListener('click', () => {
        const tfDialog = $('#tafsirDialog');
        if (tfDialog && tfDialog.open) tfDialog.close();
        openMarksDialog();
      });
    }
    const marksBody = $('#marksBody');
    if (marksBody) {
      marksBody.addEventListener('click', (e) => {
        const del = e.target.closest('[data-mark-del]');
        if (del) {
          const s = Number(del.dataset.s);
          const a = Number(del.dataset.a);
          if (del.dataset.markDel === 'note') {
            deleteQuranNote(s, a);
            toast('حُذفت الملاحظة الشخصية');
          } else {
            bmRemove(s, a);
            state.bookmark = quranMarks.bookmarks[0] || null;
            toast('أُزيلت العلامة المرجعية');
          }
          renderMarksDialog();
            return;
        }
        const open = e.target.closest('[data-mark-open]');
        if (open) {
          const s = Number(open.dataset.s);
          const a = Number(open.dataset.a);
          const md = $('#marksDialog');
          if (md && md.open) md.close();
          openTafsir(s, a);
          if (noteFor(s, a)) {
            const np = $('#tafsirNotePanel');
            const nb = $('#tafsirNoteBtn');
            if (np && np.hidden) {
              np.hidden = false;
              if (nb) nb.setAttribute('aria-expanded', 'true');
              const nt = $('#tafsirNoteText');
              const n = noteFor(s, a);
              if (nt) nt.value = n ? n.text : '';
              const d = $('#tafsirNoteDelete');
              if (d) d.hidden = !n;
            }
          }
        }
      });
    }
    initAyahImageControls();
  }

  /* ------------------------- صورة الآية ومشاركتها ------------------------- */

  const AYAH_IMG_SIZES = {
    square: [1080, 1080],
    story: [1080, 1920],
    wide: [1200, 675]
  };

  const AYAH_IMG_FACES = {
    hafs: { css: '"Uthmanic HAFS", "Noto Naskh Arabic", serif', scale: 1, lh: 1.78 },
    naskh: { css: '"Noto Naskh Arabic", serif', scale: 1.18, lh: 1.75 },
    scheherazade: { css: '"Scheherazade New", "Noto Naskh Arabic", serif', scale: 1.12, lh: 1.9 },
    cairo: { css: 'Cairo, "Noto Naskh Arabic", sans-serif', scale: 1, lh: 1.7 }
  };

  let ayahImgBlob = null;

  function getAyahImageBlob(cb) {
    if (ayahImgBlob) {
      cb(ayahImgBlob);
      return;
    }
    drawAyahImage();
    const canvas = $('#ayahImgCanvas');
    if (!canvas || !canvas.toBlob) {
      cb(null);
      return;
    }
    canvas.toBlob((blob) => {
      if (blob) ayahImgBlob = blob;
      cb(blob);
    }, 'image/png');
  }

  const AYAH_IMG_STYLES = {
    emerald: {
      bg1: '#0c2a21', bg2: '#123b2d', glow: 'rgba(230,198,124,0.14)',
      frame: 'rgba(201,166,89,0.95)', hair: 'rgba(201,166,89,0.32)',
      title: '#e6c67c', text: '#f5eedb', muted: 'rgba(245,238,219,0.62)', divider: 'rgba(230,198,124,0.55)'
    },
    cream: {
      bg1: '#fdf7ea', bg2: '#f2e3c2', glow: 'rgba(178,138,60,0.18)',
      frame: 'rgba(150,112,40,0.8)', hair: 'rgba(150,112,40,0.28)',
      title: '#8a6a2f', text: '#3a3226', muted: 'rgba(58,50,38,0.6)', divider: 'rgba(150,112,40,0.5)'
    },
    night: {
      bg1: '#0c1730', bg2: '#16274a', glow: 'rgba(143,167,217,0.14)',
      frame: 'rgba(201,178,122,0.92)', hair: 'rgba(201,178,122,0.3)',
      title: '#e3c987', text: '#eef2fb', muted: 'rgba(238,242,251,0.62)', divider: 'rgba(201,178,122,0.5)'
    }
  };

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapCanvasLines(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    words.forEach((w) => {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width <= maxW || !line) line = t;
      else {
        lines.push(line);
        line = w;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function fillAyahImgCount() {
    const v = state.tafsirView;
    const sel = $('#ayahImgCount');
    if (!v || !sel) return;
    const arr = (window.QURAN_TEXT && window.QURAN_TEXT[v.surah - 1]) || [];
    const max = Math.max(1, Math.min(7, arr.length - v.ayah + 1));
    const cur = clamp(Number(state.ayahImg.count) || 1, 1, max);
    state.ayahImg.count = cur;
    if (sel.dataset.max !== String(max)) {
      let html = '';
      for (let n = 1; n <= max; n++) {
        const label = n === 1 ? 'آية واحدة' : n === 2 ? 'آيتان' : arNum(n) + ' آيات';
        html += '<option value="' + n + '">' + label + '</option>';
      }
      sel.innerHTML = html;
      sel.dataset.max = String(max);
    }
    sel.value = String(cur);
  }

  function drawAyahImage() {
    const canvas = $('#ayahImgCanvas');
    const v = state.tafsirView;
    if (!canvas || !v || !window.QURAN_TEXT) return;
    ayahImgBlob = null;
    const dims = AYAH_IMG_SIZES[state.ayahImg.size] || AYAH_IMG_SIZES.square;
    const W = dims[0];
    const H = dims[1];
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    const ctx = canvas.getContext('2d');
    const st = AYAH_IMG_STYLES[state.ayahImg.style] || AYAH_IMG_STYLES.emerald;
    const meta = SURAH_META[v.surah - 1] || { name: '', count: 0 };
    const arr = window.QURAN_TEXT[v.surah - 1] || [];
    const maxCount = Math.max(1, arr.length - v.ayah + 1);
    const count = clamp(Number(state.ayahImg.count) || 1, 1, maxCount);
    const end = v.ayah + count - 1;
    const min = Math.min(W, H);

    const bg = ctx.createLinearGradient(0, 0, W * 0.6, H);
    bg.addColorStop(0, st.bg1);
    bg.addColorStop(1, st.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, H * 0.24, 0, W / 2, H * 0.24, Math.max(W, H) * 0.8);
    glow.addColorStop(0, st.glow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const m = Math.round(min * 0.055);
    ctx.lineWidth = Math.max(2, Math.round(W / 440));
    ctx.strokeStyle = st.frame;
    roundRectPath(ctx, m, m, W - 2 * m, H - 2 * m, min * 0.028);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = st.hair;
    roundRectPath(ctx, m + 12, m + 12, W - 2 * m - 24, H - 2 * m - 24, min * 0.022);
    ctx.stroke();

    const pad = m + Math.round(W * 0.045);
    const maxW = W - 2 * pad;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const titleFs = Math.round(min * 0.033);
    ctx.fillStyle = st.title;
    ctx.font = '700 ' + titleFs + 'px Cairo, "Noto Naskh Arabic", sans-serif';
    const titleText =
      'سورة ' + (meta.name || '') +
      (count > 1 ? '  •  الآيات ' + arNum(v.ayah) + '–' + arNum(end) : '  •  الآية ' + arNum(v.ayah));
    ctx.fillText(titleText, W / 2, m + min * 0.085);

    const dy = m + min * 0.085 + titleFs * 1.5;
    const dw = Math.round(min * 0.16);
    const dg = ctx.createLinearGradient(W / 2 - dw, dy, W / 2 + dw, dy);
    dg.addColorStop(0, 'rgba(0,0,0,0)');
    dg.addColorStop(0.5, st.divider);
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = dg;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - dw, dy);
    ctx.lineTo(W / 2 + dw, dy);
    ctx.stroke();
    ctx.fillStyle = st.divider;
    ctx.save();
    ctx.translate(W / 2, dy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3, -3, 6, 6);
    ctx.restore();

    const footFs = Math.round(min * 0.021);
    const footerY = H - m - min * 0.045;
    ctx.fillStyle = st.muted;
    ctx.font = '600 ' + footFs + 'px Cairo, sans-serif';
    ctx.fillText('نور الإسلام  •  abdulrahmanelbrahim.github.io/noor-quran', W / 2, footerY);

    const contentTop = dy + min * 0.06;
    const contentBottom = footerY - min * 0.075;
    const totalH = contentBottom - contentTop;

    let tafsirText = '';
    if (state.ayahImg.tafsir) {
      const holder = $('#tafsirBody .tafsir-text');
      const paras = holder ? Array.from(holder.querySelectorAll('.tafsir-para')) : [];
      tafsirText = paras.map((p) => p.textContent.trim()).filter(Boolean).join(' ');
    }

    const ayahH = tafsirText ? totalH * 0.62 : totalH;
    const face = AYAH_IMG_FACES[state.ayahImg.face] || AYAH_IMG_FACES.hafs;
    const ayahText = arr
      .slice(v.ayah - 1, end)
      .map((t, i) => t + '  ﴿' + arNum(v.ayah + i) + '﴾')
      .join(' ');

    let fs = Math.round(clamp(Number(state.ayahImg.font) || 40, 26, 58) * (W / 700) * face.scale);
    let lines = [];
    for (; fs >= 22; fs -= 2) {
      ctx.font = '400 ' + fs + 'px ' + face.css;
      lines = wrapCanvasLines(ctx, ayahText, maxW);
      if (lines.length * fs * face.lh <= ayahH) break;
    }
    const lh = fs * face.lh;
    const maxLines = Math.max(1, Math.floor(ayahH / lh));
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, '') + ' …';
    }
    const blockH = lines.length * lh;
    const gap = min * 0.028;

    let tLines = [];
    let tfs = 0;
    const tlhRatio = 1.9;
    if (tafsirText) {
      const tMaxW = maxW * 0.94;
      const maxTafsirH = totalH - blockH - gap * 2.4;
      tfs = clamp(Math.round(fs * 0.52), 16, Math.round(min * 0.034));
      for (; tfs >= 12; tfs--) {
        ctx.font = '400 ' + tfs + 'px "Noto Naskh Arabic", "Scheherazade New", serif';
        tLines = wrapCanvasLines(ctx, tafsirText, tMaxW);
        if (tLines.length * tfs * tlhRatio <= maxTafsirH) break;
      }
      const tlh0 = tfs * tlhRatio;
      const tMaxLines = Math.max(1, Math.floor(maxTafsirH / tlh0));
      if (tLines.length > tMaxLines) {
        tLines = tLines.slice(0, tMaxLines);
        tLines[tMaxLines - 1] = tLines[tMaxLines - 1].replace(/\s+\S*$/, '') + ' …';
      }
    }

    const tlh = tfs * tlhRatio;
    const groupH = blockH + (tLines.length ? gap * 2.4 + tLines.length * tlh : 0);
    const groupTop = contentTop + Math.max(0, (totalH - groupH) / 2);

    ctx.font = '400 ' + fs + 'px ' + face.css;
    ctx.fillStyle = st.text;
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, groupTop + lh / 2 + i * lh));

    if (tLines.length) {
      const tTop = groupTop + blockH + gap * 1.6;
      ctx.strokeStyle = st.hair;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(W / 2 - dw * 0.6, tTop);
      ctx.lineTo(W / 2 + dw * 0.6, tTop);
      ctx.stroke();
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = st.text;
      ctx.font = '400 ' + tfs + 'px "Noto Naskh Arabic", "Scheherazade New", serif';
      tLines.forEach((ln, i) => ctx.fillText(ln, W / 2, tTop + min * 0.014 + tlh / 2 + i * tlh));
      ctx.globalAlpha = 1;
    }
  }

  function openAyahImageDialog() {
    const v = state.tafsirView;
    const dialog = $('#ayahImgDialog');
    if (!v || !dialog) return;
    ayahImgBlob = null;
    fillAyahImgCount();
    const sizeSel = $('#ayahImgSize');
    if (sizeSel) sizeSel.value = state.ayahImg.size;
    const styleSel = $('#ayahImgStyle');
    if (styleSel) styleSel.value = state.ayahImg.style;
    const faceSel = $('#ayahImgFace');
    if (faceSel) faceSel.value = AYAH_IMG_FACES[state.ayahImg.face] ? state.ayahImg.face : 'hafs';
    const fontInput = $('#ayahImgFont');
    if (fontInput) fontInput.value = String(state.ayahImg.font);
    const fontOut = $('#ayahImgFontOut');
    if (fontOut) fontOut.textContent = arNum(state.ayahImg.font);
    const tafsirChk = $('#ayahImgTafsir');
    if (tafsirChk) tafsirChk.checked = state.ayahImg.tafsir;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    const sample = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
    Promise.all([
      document.fonts.load('400 40px "Uthmanic HAFS"', sample),
      document.fonts.load('400 40px "Noto Naskh Arabic"', sample),
      document.fonts.load('400 20px "Noto Naskh Arabic"', sample),
      document.fonts.load('400 40px "Scheherazade New"', sample),
      document.fonts.load('700 22px Cairo', sample)
    ]).catch(() => null).then(drawAyahImage);
  }

  function initAyahImageControls() {
    const count = $('#ayahImgCount');
    if (count) {
      count.addEventListener('change', () => {
        state.ayahImg.count = Number(count.value) || 1;
        drawAyahImage();
      });
    }
    const size = $('#ayahImgSize');
    if (size) {
      size.addEventListener('change', () => {
        if (!AYAH_IMG_SIZES[size.value]) size.value = 'square';
        state.ayahImg.size = size.value;
        Store.set('ayahImgSize', state.ayahImg.size);
        drawAyahImage();
      });
    }
    const style = $('#ayahImgStyle');
    if (style) {
      style.addEventListener('change', () => {
        if (!AYAH_IMG_STYLES[style.value]) style.value = 'emerald';
        state.ayahImg.style = style.value;
        Store.set('ayahImgStyle', state.ayahImg.style);
        drawAyahImage();
      });
    }
    const face = $('#ayahImgFace');
    if (face) {
      face.addEventListener('change', () => {
        if (!AYAH_IMG_FACES[face.value]) face.value = 'hafs';
        state.ayahImg.face = face.value;
        Store.set('ayahImgFace', state.ayahImg.face);
        drawAyahImage();
      });
    }
    const font = $('#ayahImgFont');
    if (font) {
      font.addEventListener('input', () => {
        state.ayahImg.font = clamp(Number(font.value) || 40, 26, 58);
        const out = $('#ayahImgFontOut');
        if (out) out.textContent = arNum(state.ayahImg.font);
        Store.set('ayahImgFont', state.ayahImg.font);
        drawAyahImage();
      });
    }
    const tafsir = $('#ayahImgTafsir');
    if (tafsir) {
      tafsir.addEventListener('change', () => {
        state.ayahImg.tafsir = tafsir.checked;
        Store.set('ayahImgTafsir', state.ayahImg.tafsir);
        drawAyahImage();
      });
    }
    const download = $('#ayahImgDownload');
    if (download) download.addEventListener('click', downloadAyahImage);
    const share = $('#ayahImgShare');
    if (share) share.addEventListener('click', shareAyahImage);
    const copy = $('#ayahCopyText');
    if (copy) {
      copy.addEventListener('click', () => {
        const text = ayahShareText();
        if (text) copyAyahText(text);
      });
    }
    document.querySelectorAll('[data-share-image]').forEach((btn) => {
      btn.addEventListener('click', () => shareImageToPlatform(btn.dataset.shareImage));
    });
  }

  function ayahImageName() {
    const v = state.tafsirView;
    if (!v) return 'noor-quran.png';
    const arr = (window.QURAN_TEXT && window.QURAN_TEXT[v.surah - 1]) || [];
    const maxCount = Math.max(1, arr.length - v.ayah + 1);
    const count = clamp(Number(state.ayahImg.count) || 1, 1, maxCount);
    return 'noor-quran-' + v.surah + '-' + v.ayah + (count > 1 ? '-' + (v.ayah + count - 1) : '') + '.png';
  }

  function downloadAyahImage() {
    getAyahImageBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      const url = URL.createObjectURL(blob);
      a.href = url;
      a.download = ayahImageName();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast('تم تحميل صورة الآية');
    });
  }

  function shareAyahImage() {
    getAyahImageBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], ayahImageName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'آية من القرآن الكريم', text: ayahShareText() }).catch((err) => {
          if (!err || err.name !== 'AbortError') downloadAyahImage();
        });
      } else {
        toast('المشاركة غير مدعومة هنا — نُزّلت الصورة لتحميلها');
        downloadAyahImage();
      }
    });
  }

  function copyImageToClipboard(blob) {
    if (!navigator.clipboard || !navigator.clipboard.write || !window.ClipboardItem) return Promise.resolve(false);
    try {
      return navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(() => true).catch(() => false);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  const AYAH_SHARE_TARGETS = {
    whatsapp: {
      name: 'واتساب',
      tip: 'افتح محادثة في واتساب والصق الصورة (Ctrl+V)',
      url: () => 'https://web.whatsapp.com/'
    },
    telegram: {
      name: 'تلجرام',
      tip: 'افتح محادثة في تلجرام والصق الصورة (Ctrl+V)',
      url: () => 'https://web.telegram.org/k/'
    },
    x: {
      name: 'إكس',
      tip: 'الصق الصورة في نافذة التغريدة (Ctrl+V)',
      url: (text) => 'https://x.com/intent/post?text=' + encodeURIComponent(text)
    },
    facebook: {
      name: 'فيسبوك',
      tip: 'أنشئ منشورًا في فيسبوك والصق الصورة (Ctrl+V)',
      url: () => 'https://www.facebook.com/'
    }
  };

  function shareImageToPlatform(app) {
    const target = AYAH_SHARE_TARGETS[app];
    const text = ayahShareText();
    if (!target || !text) return;
    const mobile = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (mobile) {
      shareAyahImage();
      return;
    }
    window.open(target.url(text), '_blank', 'noopener');
    getAyahImageBlob((blob) => {
      if (!blob) return;
      copyImageToClipboard(blob).then((ok) => {
        if (ok) {
          toast('نُسخت الصورة — ' + target.tip);
          return;
        }
        toast('تعذّر نسخ الصورة — نُزّلت لتحميلها');
        downloadAyahImage();
      });
    });
  }

  function ayahShareText() {
    const v = state.tafsirView;
    if (!v || !window.QURAN_TEXT) return '';
    const verse = (window.QURAN_TEXT[v.surah - 1] || [])[v.ayah - 1] || '';
    const meta = SURAH_META[v.surah - 1] || {};
    return '﴿ ' + verse + ' ﴾\nسورة ' + meta.name + ' — الآية ' + arNum(v.ayah) + '\nhttps://abdulrahmanelbrahim.github.io/noor-quran/';
  }

  function copyAyahText(text) {
    const done = () => toast('تم نسخ الآية — شاركها حيث تشاء');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => legacyCopy(text, done));
      return;
    }
    legacyCopy(text, done);
  }

  function legacyCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done();
    } catch (e) {
      toast('تعذر النسخ — جرّب التحديد اليدوي');
    }
    ta.remove();
  }

  function trackVisibleAyah() {
    if (state.page !== 'quran' || state.quranMode !== 'scroll' || !window.QURAN_TEXT) return;
    const box = $('#verses');
    if (!box) return;
    const nodes = box.querySelectorAll('.verse[data-a]');
    if (!nodes.length) return;
    const header = $('#siteHeader');
    const line = (header ? header.getBoundingClientRect().height : 76) + 56;
    let found = null;
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].getBoundingClientRect().bottom > line) {
        found = nodes[i];
        break;
      }
    }
    if (!found) found = nodes[nodes.length - 1];
    const s = Number(found.dataset.s);
    const a = Number(found.dataset.a);
    if (s && a) setLastRead({ surah: s, ayah: a, page: pageOfAyah(s, a) });
  }

  /* ------------------------- الحساب والتقدم ------------------------- */

  function formatProfileDate(ts) {
    if (!ts) return '—';
    try {
      return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {
      return new Date(ts).toLocaleDateString();
    }
  }

  function readingMeta(lr) {
    if (!lr) return null;
    const meta = SURAH_META[lr.surah - 1];
    return {
      surah: meta ? meta.name : '',
      ayah: lr.ayah || 1,
      page: lr.page || null
    };
  }

  function updateResumeUI() {
    const banner = $('#resumeBanner');
    if (!banner) return;
    const lr = state.lastRead;
    if (!lr) {
      banner.hidden = true;
      return;
    }
    const info = readingMeta(lr);
    banner.hidden = false;
    const title = $('#resumeTitle');
    const meta = $('#resumeMeta');
    if (title) title.textContent = 'سورة ' + (info.surah || '') + ' — الآية ' + arNum(info.ayah);
    const p = activeProfile();
    if (meta) {
      meta.textContent =
        (info.page ? 'صفحة ' + arNum(info.page) + ' من ' + arNum(604) : 'موضعك المحفوظ') +
        (p ? ' • محفوظ في حساب ' + p.name : ' • محفوظ على هذا الجهاز');
    }
  }

  function startResume() {
    const lr = state.lastRead;
    if (!lr) return;
    if (!window.QURAN_TEXT) {
      ensureQuran().then(() => startResume()).catch(() => {});
      return;
    }
    if (location.hash !== '#quran') location.hash = '#quran';
    setTimeout(() => {
      const s = clamp(Number(lr.surah) || state.surah, 1, 114);
      const count = (window.QURAN_TEXT[s - 1] || []).length || 1;
      const ay = clamp(Number(lr.ayah) || 1, 1, count);
      jumpToAyah(s, ay);
    }, 160);
  }

  function renderProfilesList() {
    const listEl = $('#profilesList');
    if (!listEl) return;
    const list = getProfiles();
    const currentId = activeProfileId();
    const count = $('#profilesCount');
    if (count) count.textContent = arNum(list.length);
    const empty = $('#profilesEmpty');
    if (empty) empty.hidden = list.length > 0;
    listEl.innerHTML = list
      .map((p) => {
        const lr = p.lastRead;
        const info = lr ? readingMeta(lr) : null;
        const sub = info
          ? 'سورة ' + info.surah + ' • صفحة ' + arNum(info.page || 1)
          : 'لم يبدأ القراءة بعد';
        const initial = (p.name || 'ن').trim().charAt(0) || 'ن';
        const avatarUrl = safeAvatarUrl(p.avatar);
        const isCurrent = p.id === currentId;
        return (
          '<button class="profile-item' + (isCurrent ? ' is-current' : '') + '" type="button" data-id="' + esc(p.id) + '">' +
            '<span class="p-avatar" aria-hidden="true">' +
              (avatarUrl
                ? '<img src="' + esc(avatarUrl) + '" alt="" loading="lazy" referrerpolicy="no-referrer" />'
                : esc(initial)) +
            '</span>' +
            '<span class="p-info"><strong>' + esc(p.name) + (isCurrent ? ' <em class="current-tag">الحالي</em>' : '') + '</strong><small>' + esc(sub) + '</small></span>' +
            '<span class="p-pill">' + (p.provider === 'google' ? 'Google' : p.pinHash ? 'PIN' : (isCurrent ? 'مفتوح' : 'دخول')) + '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function renderAccount() {
    const p = activeProfile();
    const activeCard = $('#accountActive');
    const guestCard = $('#accountGuest');
    if (activeCard) activeCard.hidden = !p;
    if (guestCard) guestCard.hidden = !!p;
    if (p) {
      const name = $('#profileName');
      if (name) name.textContent = p.name;
      const avatar = $('#profileAvatar');
      if (avatar) {
        const avatarUrl = safeAvatarUrl(p.avatar);
        avatar.innerHTML = avatarUrl
          ? '<img src="' + esc(avatarUrl) + '" alt="" referrerpolicy="no-referrer" />'
          : esc((p.name || 'ن').trim().charAt(0) || 'ن');
      }
      const provider = $('#profileProvider');
      if (provider) {
        const viaGoogle = p.provider === 'google';
        provider.hidden = !viaGoogle;
        provider.textContent = viaGoogle ? 'مربوط بحساب Google' : '';
      }
      const since = $('#profileSince');
      if (since) {
        since.textContent = 'عضو منذ ' + formatProfileDate(p.createdAt) + (p.provider === 'google' && p.email ? ' • ' + p.email : '');
      }
      const lr = p.lastRead || null;
      const page = lr ? clamp(Number(lr.page) || pageOfAyah(lr.surah, lr.ayah), 1, 604) : 0;
      const percent = page ? clamp(Math.round((page / 604) * 100), 1, 100) : 0;
      const percentEl = $('#profilePercent');
      if (percentEl) percentEl.textContent = arNum(percent) + '٪';
      const bar = $('#profileProgressBar');
      if (bar) bar.style.width = Math.max(percent, 1.5) + '%';
      const progressText = $('#profileProgressText');
      if (progressText) {
        progressText.textContent = page
          ? 'وصلت إلى الصفحة ' + arNum(page) + ' من ' + arNum(604) + ' — تبقّى ' + arNum(Math.max(0, 604 - page)) + ' صفحة.'
          : 'لم تبدأ القراءة بعد — افتح المصحف وسنحفظ موضعك تلقائيًا.';
      }
      const lastTitle = $('#lastReadTitle');
      const lastMeta = $('#lastReadMeta');
      if (lr) {
        const info = readingMeta(lr);
        if (lastTitle) lastTitle.textContent = 'سورة ' + info.surah + ' — الآية ' + arNum(info.ayah);
        if (lastMeta) lastMeta.textContent = 'صفحة ' + arNum(info.page || 1) + ' من ' + arNum(604) + ' • ' + formatProfileDate(lr.at);
      } else {
        if (lastTitle) lastTitle.textContent = 'لم تبدأ بعد';
        if (lastMeta) lastMeta.textContent = 'افتح المصحف واقرأ آية ليُحفظ موضعك تلقائيًا.';
      }
    }
    renderProfilesList();
    renderGoogleLink();
    syncRender();
    renderAccountHero();
    renderAccountOverview();
    renderAccountFavorites();
    renderAccountReminders();
  }

  /* ------------------------- صفحة حسابي: البطاقة والتقدم والمفضلة ------------------------- */

  const ACCT_REM_KEY = 'acctReminders';
  const ACCT_REM_NOTIFIED_KEY = 'acctRemNotified';
  const ACCT_FAV_STATE = { tab: 'all', q: '' };
  let acctRemCheckAt = 0;

  function acctActiveRead() {
    const p = activeProfile();
    const lr = (p && p.lastRead) || state.lastRead || Store.get('lastRead', null);
    if (!lr || !lr.surah) return null;
    const page = clamp(Number(lr.page) || pageOfAyah(lr.surah, lr.ayah), 1, 604);
    return { surah: Number(lr.surah), ayah: Number(lr.ayah) || 1, page: page, at: lr.at || 0 };
  }

  function acctFavTotals() {
    const quran = quranFav.surahs.size + quranFav.ayat.size;
    const hadith = sunnahFavs().length;
    const azkar = azkarFavs().length;
    return { quran: quran, hadith: hadith, azkar: azkar, all: quran + hadith + azkar };
  }

  function acctAvatarHtml(url, name) {
    const safe = safeAvatarUrl(url);
    return safe
      ? '<img src="' + esc(safe) + '" alt="" referrerpolicy="no-referrer" />'
      : esc((String(name || 'ن').trim().charAt(0) || 'ن'));
  }

  function renderAccountHero() {
    const nameEl = $('#acctName');
    if (!nameEl) return;
    const p = activeProfile();
    const user = cloudUser();
    const profile = state.cloudProfile;
    const name = p ? p.name : user ? cloudDisplayName() : 'زائر نور الإسلام';
    const url = p ? p.avatar : (user && profile ? profile.avatar_url : '');
    nameEl.textContent = name;
    const avatar = $('#acctAvatar');
    if (avatar) avatar.innerHTML = acctAvatarHtml(url, name);
    const remove = $('#acctAvatarRemove');
    if (remove) remove.hidden = !(p && p.avatar);
    const rename = $('#acctRenameBtn');
    if (rename) rename.hidden = !p;

    const status = $('#acctStatus');
    if (status) {
      const text = p ? (user ? 'محلي + سحابي' : 'حساب محلي') : user ? 'حساب سحابي' : 'بدون حساب';
      status.textContent = text;
      status.classList.toggle('is-on', !!p || !!user);
    }
    const since = $('#acctSince');
    if (since) {
      const stamp = p && p.createdAt ? p.createdAt : user && profile && profile.created_at ? profile.created_at : 0;
      since.textContent = stamp ? 'عضو منذ ' + formatProfileDate(stamp) : 'زائر جديد';
      since.classList.toggle('is-muted', !stamp);
    }
    const provider = $('#acctProvider');
    if (provider) {
      const viaGoogle = (p && p.provider === 'google') || (user && user.app_metadata && user.app_metadata.provider === 'google');
      provider.hidden = !viaGoogle;
      provider.textContent = viaGoogle ? 'Google' : '';
    }
    const note = $('#acctHeroNote');
    if (note) {
      note.textContent = p
        ? (user
          ? 'حسابك المحلي مرتبط بالمزامنة السحابية. بياناتك محفوظة هنا، وتُرفع إلى حسابك السحابي عند المزامنة.'
          : 'حسابك المحلي محفوظ على هذا الجهاز. يمكنك تفعيل المزامنة السحابية الاختيارية من البطاقة أدناه لنقل تقدمك إلى أجهزتك.')
        : user
          ? 'أنت مسجّل الدخول سحابيًا. بياناتك تُزامَن مع حسابك، ويمكنك أيضًا إنشاء حساب محلي لفصل هذا الجهاز.'
          : 'أنشئ حسابًا محليًا بالأسفل ليُحفظ تقدمك على هذا الجهاز، أو سجّل دخولًا سحابيًا اختياريًا لمزامنة تقدمك بين أجهزتك.';
    }

    const t = allTotals();
    const read = acctActiveRead();
    const pct = read ? clamp(Math.round((read.page / 604) * 100), 1, 100) : 0;
    const set = (sel, txt) => { const el = $(sel); if (el) el.textContent = txt; };
    set('#acctReadPct', arNum(pct) + '٪');
    set('#acctStreak', dayWord(t.readStreak));
    set('#acctBadges', arNum(achievementList().filter((a) => a.unlocked).length));
    set('#acctFavCount', arNum(acctFavTotals().all));
  }

  function acctStat(label, value) {
    return '<div class="acct-stat"><span class="acct-stat-label">' + esc(label) + '</span><span class="acct-stat-value">' + value + '</span></div>';
  }

  function renderAccountOverview() {
    const box = $('#acctOverview');
    if (!box) return;
    const t = allTotals();
    const read = acctActiveRead();
    const plan = wirdPlan();
    const w = wirdStats(plan);
    const rows = [];
    if (read) {
      const info = readingMeta(read);
      const pct = clamp(Math.round((read.page / 604) * 100), 1, 100);
      rows.push(acctStat('تقدم المصحف', arNum(pct) + '٪ — صفحة ' + arNum(read.page) + ' من ٦٠٤'));
      rows.push(acctStat('آخر موضع', 'سورة ' + esc(info.surah) + ' — الآية ' + arNum(info.ayah)));
    } else {
      rows.push(acctStat('تقدم المصحف', '<span class="muted">لم تبدأ القراءة بعد</span>'));
    }
    rows.push(acctStat('خطة الورد والختمة',
      w.remaining
        ? 'صفحة ' + arNum(plan.currentPage) + ' • يوميًا ' + arNum(plan.daily) + ' • الإتمام المتوقع ' + new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }).format(w.finish)
        : 'اكتملت الختمة على هذه الخطة'));
    rows.push(acctStat('ورد اليوم', arNum(w.today) + ' / ' + arNum(plan.daily) + ' صفحة • ' + dayWord(w.streak) + ' متواصلة'));
    const wirdDays = Object.keys(plan.history).filter((d) => Number(plan.history[d]) >= plan.daily).length;
    rows.push(acctStat('أيام إتمام الورد', arNum(wirdDays) + ' يومًا مكتملًا' + (Object.keys(plan.history).length ? ' من ' + arNum(Object.keys(plan.history).length) + ' يومًا مسجلًا' : '')));
    const m = azkarCategoryProgress('morning');
    const e = azkarCategoryProgress('evening');
    rows.push(acctStat('أذكار الصباح والمساء', 'الصباح ' + arNum(m.done) + '/' + arNum(m.total) + ' • المساء ' + arNum(e.done) + '/' + arNum(e.total)));
    const sl = sunnahLastRead();
    rows.push(acctStat('الحديث', sl ? esc(sl.bookName || 'الحديث') + ' — الحديث ' + arNum(sl.n) : 'لم تفتح حديثًا بعد'));
    const cs = challengeState();
    const challengesDone = Object.keys(cs.items || {}).filter((id) => cs.items[id] && cs.items[id].completedAt).length;
    const badges = achievementList().filter((a) => a.unlocked).length;
    rows.push(acctStat('التحديات والشارات', arNum(challengesDone) + ' تحدٍّ مكتمل • ' + arNum(badges) + ' شارة مفتوحة'));
    rows.push(acctStat('أيام قراءة مسجلة', arNum(t.days) + ' يومًا • ' + arNum(t.ayahs) + ' آية'));
    box.innerHTML = rows.join('');
  }

  function acctFavEntries() {
    const out = [];
    Array.from(quranFav.surahs).sort((a, b) => a - b).forEach((n) => {
      const meta = SURAH_META[n - 1];
      if (!meta) return;
      out.push({ type: 'surah', sub: 'quran', id: String(n), label: 'سورة ' + meta.name, kind: 'القرآن', icon: 'i-book' });
    });
    Array.from(quranFav.ayat).forEach((ref) => {
      const parts = String(ref).split(':');
      const s = Number(parts[0]);
      const a = Number(parts[1]);
      const meta = SURAH_META[s - 1];
      if (!meta) return;
      out.push({ type: 'ayah', sub: 'quran', id: ref, label: 'سورة ' + meta.name + ' — الآية ' + arNum(a), kind: 'آية محفوظة', icon: 'i-heart' });
    });
    sunnahFavs().forEach((x) => {
      out.push({ type: 'hadith', sub: 'hadith', id: x.ref, label: (x.bookName || x.book || 'الحديث') + ' — الحديث ' + arNum(x.n), kind: 'حديث', icon: 'i-star' });
    });
    azkarFavs().forEach((key) => {
      const parts = key.split(':');
      const cat = AZKAR.find((c) => c.id === parts[0]);
      const item = cat && cat.items[Number(parts[1])];
      if (!item) return;
      const text = String(item.text || '').replace(/\s+/g, ' ').trim();
      out.push({ type: 'azkar', sub: 'azkar', id: key, label: (cat.name ? cat.name + ' — ' : '') + text.slice(0, 70), kind: 'ذكر', icon: 'i-heart' });
    });
    return out;
  }

  function renderAccountFavorites() {
    const list = $('#acctFavList');
    if (!list) return;
    const totals = acctFavTotals();
    const setCount = (sel, n) => { const el = $(sel); if (el) el.textContent = arNum(n); };
    setCount('#acctFavCountAll', totals.all);
    setCount('#acctFavCountQuran', totals.quran);
    setCount('#acctFavCountHadith', totals.hadith);
    setCount('#acctFavCountAzkar', totals.azkar);
    $$('#acctFavTabs [data-acct-fav]').forEach((btn) => {
      const on = btn.getAttribute('data-acct-fav') === ACCT_FAV_STATE.tab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const search = $('#acctFavSearch');
    if (search && document.activeElement !== search) search.value = ACCT_FAV_STATE.q;
    const q = ACCT_FAV_STATE.q.trim();
    const items = acctFavEntries().filter((x) => {
      if (ACCT_FAV_STATE.tab !== 'all' && x.sub !== ACCT_FAV_STATE.tab) return false;
      return !q || (x.label + ' ' + x.kind).indexOf(q) > -1;
    });
    list.innerHTML = items.map((x) =>
      '<div class="acct-fav-row">' +
        '<button class="acct-fav-open" type="button" data-acct-open="' + esc(x.type + '|' + x.id) + '">' +
          '<svg aria-hidden="true" focusable="false" class="icon"><use href="#' + x.icon + '"></use></svg>' +
          '<span>' + esc(x.label) + '</span><small>' + esc(x.kind) + '</small>' +
        '</button>' +
        '<button class="acct-fav-del" type="button" data-acct-del="' + esc(x.type + '|' + x.id) + '" aria-label="إزالة من المفضلة" title="إزالة من المفضلة">×</button>' +
      '</div>'
    ).join('');
    const empty = $('#acctFavEmpty');
    if (empty) {
      empty.hidden = items.length > 0;
      empty.textContent = totals.all === 0
        ? 'لا توجد محفوظات بعد — أضف سورة أو آية أو حديثًا أو ذكرًا من صفحاته.'
        : 'لا توجد نتائج مطابقة في هذا التصنيف.';
    }
  }

  function acctOpenFav(type, id) {
    if (type === 'surah') {
      location.hash = '#quran';
      selectSurah(Number(id), { scroll: true });
      return;
    }
    if (type === 'ayah') {
      const parts = String(id).split(':');
      location.hash = '#quran';
      jumpToAyah(Number(parts[0]), Number(parts[1]));
      return;
    }
    if (type === 'hadith') {
      location.hash = '#sunnah/' + id;
      return;
    }
    if (type === 'azkar') {
      const parts = String(id).split(':');
      state.azkarCat = parts[0];
      state.azkarFilter = 'all';
      location.hash = '#azkar';
      setTimeout(() => {
        const card = document.querySelector('#azkarList .zikr-card[data-key="' + id + '"]');
        if (card) card.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 220);
    }
  }

  function acctRemoveFav(type, id) {
    if (type === 'surah') {
      quranFav.surahs.delete(Number(id));
      saveQuranFav();
      renderSurahFavButton();
    } else if (type === 'ayah') {
      quranFav.ayat.delete(String(id));
      saveQuranFav();
      renderTafsirFavButton();
    } else if (type === 'hadith') {
      Store.set('sunnahFavs', sunnahFavs().filter((x) => x.ref !== String(id)));
    } else if (type === 'azkar') {
      state.azkarFav = state.azkarFav.filter((k) => k !== String(id));
      Store.set('azkarFav', state.azkarFav);
      if (document.querySelector('#azkarList')) renderAzkar();
    } else {
      return;
    }
    renderAccountHero();
    renderAccountFavorites();
    renderCloudProfile();
    toast('أُزيل من المفضلة');
  }

  function acctRemDefaults() {
    return {
      wird: { on: false, time: '20:00' },
      morning: { on: false, time: '06:30' },
      evening: { on: false, time: '18:00' },
      khatma: { on: false, time: '21:00' }
    };
  }

  function acctReminders() {
    const raw = Store.get(ACCT_REM_KEY, null);
    const def = acctRemDefaults();
    const out = {};
    ['wird', 'morning', 'evening', 'khatma'].forEach((key) => {
      const v = raw && raw[key] && typeof raw[key] === 'object' ? raw[key] : {};
      out[key] = {
        on: v.on === true,
        time: /^\d{2}:\d{2}$/.test(String(v.time || '')) ? String(v.time) : def[key].time
      };
    });
    return out;
  }

  function acctRemLabel(key) {
    return ({ wird: 'الورد اليومي', morning: 'أذكار الصباح', evening: 'أذكار المساء', khatma: 'خطة الختمة' })[key] || 'تذكير';
  }

  function acctNotifySupported() {
    return typeof Notification !== 'undefined' && notifySupported();
  }

  function acctNotify(title, body) {
    try {
      const options = { body: body, tag: 'noor-acct-reminder', icon: 'assets/icons/icon-192.png', badge: 'assets/icons/icon-192.png' };
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready.then((reg) => reg.showNotification(title, options)).catch(() => {});
      } else {
        const n = new Notification(title, options);
        n.onclick = () => { try { window.focus(); n.close(); } catch (e) {} };
      }
    } catch (e) { /* الإشعارات غير متاحة */ }
  }

  function renderAccountReminders() {
    const form = $('#acctRemForm');
    if (!form) return;
    const prefs = acctReminders();
    const bind = (key, onSel, timeSel) => {
      const on = $(onSel);
      const time = $(timeSel);
      if (on) on.checked = prefs[key].on;
      if (time) time.value = prefs[key].time;
    };
    bind('wird', '#acctRemWirdOn', '#acctRemWirdTime');
    bind('morning', '#acctRemMorningOn', '#acctRemMorningTime');
    bind('evening', '#acctRemEveningOn', '#acctRemEveningTime');
    bind('khatma', '#acctRemKhatmaOn', '#acctRemKhatmaTime');
    const perm = $('#acctRemPerm');
    if (perm) {
      const granted = acctNotifySupported() && Notification.permission === 'granted';
      perm.textContent = granted ? 'الإشعارات مفعّلة' : 'تفعيل إشعارات المتصفح';
      perm.disabled = granted || !acctNotifySupported();
    }
    const hint = $('#acctRemHint');
    if (hint) {
      if (!acctNotifySupported()) hint.textContent = 'هذا المتصفح لا يدعم إشعارات النظام؛ تُحفظ التذكيرات لكن لن يظهر إشعار حتى تستخدم متصفحًا يدعمها.';
      else if (Notification.permission === 'denied') hint.textContent = 'إشعارات المتصفح مرفوضة من إعدادات الموقع. يمكنك السماح بها من أيقونة القفل في شريط العنوان.';
      else if (Notification.permission === 'granted') hint.textContent = 'التذكيرات تعمل والموقع مفتوح أو التطبيق المثبّت؛ تُعرض مرة واحدة يوميًا عند بلوغ الوقت إن لم تُكمل الهدف.';
      else hint.textContent = 'التذكيرات تحتاج إذن إشعارات المتصفح. اضغط «تفعيل إشعارات المتصفح» وستُطلب منك الموافقة صراحة.';
    }
  }

  function checkAccountReminders() {
    const now = Date.now();
    if (now - acctRemCheckAt < 20000) return;
    acctRemCheckAt = now;
    if (!acctNotifySupported() || Notification.permission !== 'granted') return;
    const prefs = acctReminders();
    const active = ['wird', 'morning', 'evening', 'khatma'].filter((k) => prefs[k].on);
    if (!active.length) return;
    const today = todayKey();
    const map = Store.get(ACCT_REM_NOTIFIED_KEY, {}) && typeof Store.get(ACCT_REM_NOTIFIED_KEY, {}) === 'object' ? Store.get(ACCT_REM_NOTIFIED_KEY, {}) : {};
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    const plan = wirdPlan();
    const w = wirdStats(plan);
    const m = azkarCategoryProgress('morning');
    const e = azkarCategoryProgress('evening');
    let changed = false;
    active.forEach((key) => {
      const p = prefs[key];
      if (map[key] === today) return;
      const tmin = Number(p.time.slice(0, 2)) * 60 + Number(p.time.slice(3, 5));
      if (nowMin < tmin) return;
      let body = '';
      if (key === 'wird' && w.today < plan.daily) body = 'لم تُسجّل ورد اليوم بعد: ' + arNum(plan.daily) + ' صفحة مقترحة.';
      if (key === 'morning' && m.done < m.total) body = 'بقي من أذكار الصباح ' + arNum(Math.max(0, m.total - m.done)) + ' ذكرًا.';
      if (key === 'evening' && e.done < e.total) body = 'بقي من أذكار المساء ' + arNum(Math.max(0, e.total - e.done)) + ' ذكرًا.';
      if (key === 'khatma' && plan.savedAt && w.today < plan.daily) body = 'خطة الختمة: اليوم ' + arNum(w.today) + ' من ' + arNum(plan.daily) + ' صفحة، والإتمام المتوقع بعد ' + arNum(w.daysLeft) + ' يومًا.';
      map[key] = today;
      changed = true;
      if (body) acctNotify('نور الإسلام — ' + acctRemLabel(key), body);
    });
    if (changed) Store.set(ACCT_REM_NOTIFIED_KEY, map);
  }

  function acctBackupKeys() {
    const skip = { syncSession: true };
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const full = localStorage.key(i);
        if (!full || full.indexOf('noor.') !== 0) continue;
        const key = full.slice(5);
        if (skip[key]) continue;
        out[key] = localStorage.getItem(full);
      }
    } catch (e) {}
    return out;
  }

  function acctBuildBackup() {
    return {
      app: 'noor-quran',
      kind: 'full',
      version: 1,
      exportedAt: new Date().toISOString(),
      keys: acctBackupKeys()
    };
  }

  function acctDownloadFullBackup(auto) {
    try {
      const blob = new Blob([JSON.stringify(acctBuildBackup(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'noor-islam-full-backup-' + todayKey() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      if (!auto) toast('تم تصدير نسخة كاملة من بياناتك');
      return true;
    } catch (e) {
      if (!auto) toast('تعذر تصدير النسخة على هذا المتصفح');
      return false;
    }
  }

  function acctImportFullFile(file) {
    const msg = $('#acctBackupMsg');
    if (!file) return;
    if (msg) msg.textContent = '';
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        const keys = data && data.kind === 'full' && data.keys && typeof data.keys === 'object' ? data.keys : null;
        if (!keys) throw new Error('bad');
        const count = Object.keys(keys).filter((k) => typeof keys[k] === 'string').length;
        if (!count) throw new Error('empty');
        if (!window.confirm('سيُستعاد ' + arNum(count) + ' مجموعة بيانات من النسخة فوق بياناتك الحالية. سننزّل نسخة من وضعك الحالي أولًا. هل تريد المتابعة؟')) return;
        acctDownloadFullBackup(true);
        let applied = 0;
        Object.keys(keys).forEach((key) => {
          if (typeof keys[key] !== 'string' || key === 'syncSession' || key.indexOf('.') > -1) return;
          try { localStorage.setItem('noor.' + key, keys[key]); applied++; } catch (e) {}
        });
        if (msg) msg.textContent = 'تم استيراد ' + arNum(applied) + ' مجموعة بيانات. سنعيد تحميل الصفحة الآن.';
        toast('اكتمل الاستيراد — إعادة تحميل');
        setTimeout(() => location.reload(), 900);
      } catch (e) {
        if (msg) msg.textContent = 'ملف النسخة غير صالح أو ليس نسخة كاملة من نور الإسلام.';
      }
    };
    reader.onerror = () => { if (msg) msg.textContent = 'تعذر قراءة الملف.'; };
    reader.readAsText(file);
  }

  function acctResizeAvatar(file, done) {
    if (!file) return;
    if (['image/jpeg', 'image/png', 'image/webp'].indexOf(file.type) === -1) {
      done('استخدم صورة JPG أو PNG أو WebP.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      done('حجم الصورة كبير — استخدم صورة أقل من 4 ميجابايت.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const max = 320;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          let dataUrl = '';
          try { dataUrl = canvas.toDataURL('image/webp', 0.85); } catch (e) {}
          if (!dataUrl || dataUrl.indexOf('data:image/webp') !== 0) dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          if (!dataUrl || dataUrl.length > 400000) {
            done('تعذر تجهيز الصورة — جرّب صورة أصغر.');
            return;
          }
          done(null, dataUrl);
        } catch (e) {
          done('تعذر تجهيز الصورة على هذا المتصفح.');
        }
      };
      img.onerror = () => done('الملف ليس صورة صالحة.');
      img.src = String(reader.result);
    };
    reader.onerror = () => done('تعذر قراءة الملف.');
    reader.readAsDataURL(file);
  }

  function renderAcctDevice() {
    const chip = $('#acctSyncState');
    if (!chip) return;
    const text = $('#acctSyncText');
    const btn = $('#acctSyncNow');
    const session = syncSession();
    const online = navigator.onLine;
    const configured = !!syncConfig();
    if (session) {
      chip.classList.remove('is-error');
      chip.classList.toggle('is-on', online);
      chip.textContent = online ? 'متصل' : 'دون اتصال';
      const stamp = Number(Store.get('syncLastAt', 0)) || 0;
      if (text) {
        text.textContent = 'مرتبط بالحساب السحابي ' + (session.user.email || '') + ' — ' +
          (stamp ? 'آخر مزامنة: ' + new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(stamp)) : 'لم تُزامن بعد على هذا الجهاز') +
          (syncNeedsOwnerDecision ? ' — يوجد تعارض يحتاج قرارك من بطاقة المزامنة أعلاه.' : '');
      }
      if (btn) {
        btn.disabled = !online;
        btn.textContent = 'مزامنة الآن';
      }
    } else {
      chip.classList.remove('is-on', 'is-error');
      chip.textContent = 'محلي فقط';
      if (text) {
        text.textContent = configured
          ? 'لا يوجد حساب سحابي مرتبط الآن، وتقدمك محفوظ على هذا الجهاز فقط. سجّل الدخول من بطاقة المزامنة أعلاه لنقل تقدمك بين أجهزتك.'
          : 'المزامنة السحابية غير مهيأة في هذا الإصدار، وتقدمك محفوظ على هذا الجهاز فقط. النسخ الاحتياطي يعمل دائمًا.';
      }
      if (btn) {
        btn.disabled = !configured;
        btn.textContent = configured ? 'سجّل الدخول للمزامنة' : 'المزامنة غير مهيأة';
      }
    }
  }

  function initAccountExtras() {
    const avatarBtn = $('#acctAvatarBtn');
    const avatarInput = $('#acctAvatarInput');
    if (avatarBtn && avatarInput) {
      avatarBtn.addEventListener('click', () => {
        const p = activeProfile();
        if (p) { avatarInput.click(); return; }
        if (cloudUser()) { location.hash = '#profile'; toast('عدّل صورة الحساب السحابي من الملف الشخصي'); return; }
        const nameInput = $('#createName');
        if (nameInput) {
          nameInput.scrollIntoView({ block: 'center', behavior: 'smooth' });
          nameInput.focus();
        }
        toast('أنشئ حسابًا محليًا أولًا لتُحفظ صورتك على هذا الجهاز');
      });
      avatarInput.addEventListener('change', () => {
        const file = avatarInput.files && avatarInput.files[0];
        avatarInput.value = '';
        if (!file) return;
        const msg = $('#acctAvatarMsg');
        if (msg) msg.textContent = '';
        acctResizeAvatar(file, (err, dataUrl) => {
          if (err) {
            if (msg) msg.textContent = err;
            return;
          }
          updateActiveProfile((p) => { p.avatar = dataUrl; });
          renderAccount();
          toast('تم تحديث صورتك على هذا الجهاز');
        });
      });
    }
    const remove = $('#acctAvatarRemove');
    if (remove) remove.addEventListener('click', () => {
      const p = activeProfile();
      if (!p || !p.avatar) return;
      if (!window.confirm('إزالة صورتك الشخصية من هذا الجهاز؟')) return;
      updateActiveProfile((x) => { x.avatar = null; });
      renderAccount();
      toast('أُزيلت الصورة');
    });
    const rename = $('#acctRenameBtn');
    if (rename) rename.addEventListener('click', () => {
      const p = activeProfile();
      if (!p) return;
      const next = window.prompt('الاسم الظاهر في حسابك المحلي (حتى 30 حرفًا):', p.name);
      if (next === null) return;
      const name = String(next).trim().slice(0, 30);
      const msg = $('#acctAvatarMsg');
      if (!name) {
        if (msg) msg.textContent = 'أدخل اسمًا غير فارغ.';
        return;
      }
      updateActiveProfile((x) => { x.name = name; });
      if (msg) msg.textContent = '';
      renderAccount();
      toast('تم تحديث الاسم');
    });

    const tabs = $('#acctFavTabs');
    if (tabs) tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-acct-fav]');
      if (!btn) return;
      ACCT_FAV_STATE.tab = btn.getAttribute('data-acct-fav') || 'all';
      renderAccountFavorites();
    });
    const search = $('#acctFavSearch');
    if (search) search.addEventListener('input', () => {
      ACCT_FAV_STATE.q = search.value || '';
      renderAccountFavorites();
    });
    const list = $('#acctFavList');
    if (list) list.addEventListener('click', (e) => {
      const del = e.target.closest('[data-acct-del]');
      if (del) {
        const parts = del.getAttribute('data-acct-del').split('|');
        acctRemoveFav(parts[0], parts.slice(1).join('|'));
        return;
      }
      const open = e.target.closest('[data-acct-open]');
      if (open) {
        const parts = open.getAttribute('data-acct-open').split('|');
        acctOpenFav(parts[0], parts.slice(1).join('|'));
      }
    });

    const remForm = $('#acctRemForm');
    if (remForm) remForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const read = (onSel, timeSel, def) => {
        const on = $(onSel);
        const time = $(timeSel);
        return { on: !!(on && on.checked), time: time && /^\d{2}:\d{2}$/.test(time.value) ? time.value : def };
      };
      const data = {
        wird: read('#acctRemWirdOn', '#acctRemWirdTime', '20:00'),
        morning: read('#acctRemMorningOn', '#acctRemMorningTime', '06:30'),
        evening: read('#acctRemEveningOn', '#acctRemEveningTime', '18:00'),
        khatma: read('#acctRemKhatmaOn', '#acctRemKhatmaTime', '21:00')
      };
      Store.set(ACCT_REM_KEY, data);
      acctRemCheckAt = 0;
      checkAccountReminders();
      const msg = $('#acctRemMsg');
      const any = ['wird', 'morning', 'evening', 'khatma'].some((k) => data[k].on);
      if (msg) {
        msg.textContent = any && (!acctNotifySupported() || Notification.permission !== 'granted')
          ? 'حُفظت التذكيرات — فعّل إشعارات المتصفح ليصل التذكير فعلًا.'
          : 'تم حفظ التذكيرات.';
      }
      toast('تم حفظ التذكيرات');
      renderAccountReminders();
    });
    const perm = $('#acctRemPerm');
    if (perm) perm.addEventListener('click', async () => {
      const msg = $('#acctRemMsg');
      if (!acctNotifySupported()) {
        if (msg) msg.textContent = 'هذا المتصفح لا يدعم إشعارات النظام.';
        return;
      }
      try {
        const res = await Notification.requestPermission();
        if (msg) msg.textContent = res === 'granted' ? 'تم تفعيل الإشعارات — ستصل التذكيرات في وقتها.' : 'لم يُسمح بالإشعارات. يمكنك السماح بها من إعدادات الموقع.';
        acctRemCheckAt = 0;
        checkAccountReminders();
        renderAccountReminders();
      } catch (e) {
        if (msg) msg.textContent = 'تعذر طلب إذن الإشعارات.';
      }
    });

    const exportAll = $('#acctExportAll');
    if (exportAll) exportAll.addEventListener('click', () => acctDownloadFullBackup(false));
    const exportBeforeDelete = $('#acctExportBeforeDelete');
    if (exportBeforeDelete) exportBeforeDelete.addEventListener('click', () => acctDownloadFullBackup(false));
    const settingsBackup = $('#settingsBackupBeforeDelete');
    if (settingsBackup) settingsBackup.addEventListener('click', () => acctDownloadFullBackup(false));
    const importAll = $('#acctImportAll');
    const importFileAll = $('#acctImportFile');
    if (importAll && importFileAll) {
      importAll.addEventListener('click', () => importFileAll.click());
      importFileAll.addEventListener('change', () => {
        const file = importFileAll.files && importFileAll.files[0];
        importFileAll.value = '';
        acctImportFullFile(file);
      });
    }

    const syncNow = $('#acctSyncNow');
    if (syncNow) syncNow.addEventListener('click', () => {
      if (!syncSession()) {
        toast(syncConfig() ? 'سجّل الدخول السحابي من بطاقة المزامنة أعلاه' : 'المزامنة السحابية غير مهيأة في هذا الإصدار');
        return;
      }
      syncRun(true);
    });
    renderAcctDevice();
  }

  function randomSalt() {
    const bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function hashPin(pin, salt) {
    const data = salt + ':' + pin;
    try {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
        return 'sha256:' + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {
      /* المتصفح لا يدعم Web Crypto */
    }
    let h = 2166136261;
    for (let i = 0; i < data.length; i++) {
      h ^= data.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv:' + (h >>> 0).toString(16);
  }

  async function verifyPin(profile, pin) {
    if (!profile || !profile.pinHash) return true;
    const hash = await hashPin(pin, profile.pinSalt || '');
    return hash === profile.pinHash;
  }

  function requestUnlock(profile, onSuccess, options) {
    const dialog = $('#pinDialog');
    if (!dialog || !profile) return;
    state.pendingUnlock = { id: profile.id, onSuccess: onSuccess, startup: !!(options && options.startup) };
    const title = $('#pinTitle');
    if (title) title.textContent = 'فتح حساب ' + profile.name;
    const intro = $('#pinIntro');
    if (intro) intro.textContent = 'هذا الحساب محمي برمز PIN. أدخل الرمز للمتابعة.';
    const input = $('#pinInput');
    if (input) input.value = '';
    const err = $('#pinError');
    if (err) err.textContent = '';
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    setTimeout(() => {
      if (input) input.focus();
    }, 80);
  }

  function enterProfile(id) {
    Store.set('activeProfile', id);
    markProfileUnlocked(id);
    location.reload();
  }

  function exportProfiles() {
    const data = { app: 'noor-quran', version: 1, exportedAt: new Date().toISOString(), profiles: getProfiles() };
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'noor-quran-backup-' + todayKey() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast('تم تصدير نسخة احتياطية من حساباتك');
    } catch (e) {
      toast('تعذر تصدير النسخة على هذا المتصفح');
    }
  }

  function importProfiles(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        const incoming = Array.isArray(data) ? data : data && Array.isArray(data.profiles) ? data.profiles : null;
        if (!incoming) throw new Error('bad');
        const list = getProfiles();
        let added = 0;
        let skipped = 0;
        incoming.slice(0, 50).forEach((raw) => {
          if (!raw || typeof raw.name !== 'string') return;
          if (raw.id && list.some((p) => p.id === String(raw.id))) {
            skipped++;
            return;
          }
          let name = raw.name.trim().slice(0, 30);
          if (!name) return;
          if (list.some((p) => p.name === name)) name = (name + ' (مستورد)').slice(0, 30);
          const id = raw.id ? String(raw.id) : 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
          const settings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
          const favs = Array.isArray(raw.favs) ? raw.favs.filter((u) => typeof u === 'string').slice(0, 200) : [];
          const lr = raw.lastRead && typeof raw.lastRead === 'object' && raw.lastRead.surah ? raw.lastRead : null;
          const pinHash = raw.pinHash && raw.pinSalt && typeof raw.pinHash === 'string' ? raw.pinHash : null;
          list.push({
            id: id,
            name: name,
            createdAt: Number(raw.createdAt) || Date.now(),
            pinSalt: pinHash ? String(raw.pinSalt) : null,
            pinHash: pinHash,
            settings: settings,
            favs: favs,
            lastRead: lr
          });
          added++;
        });
        if (!added) {
          if (skipped) {
            toast('كل الحسابات في النسخة موجودة بالفعل');
            return;
          }
          throw new Error('empty');
        }
        saveProfiles(list);
        renderProfilesList();
        toast('تم استيراد ' + arNum(added) + ' حساب');
      } catch (e) {
        toast('ملف النسخة الاحتياطية غير صالح');
      }
    };
    reader.onerror = () => toast('تعذر قراءة الملف');
    reader.readAsText(file);
  }

  async function handleCreateProfile(e) {
    e.preventDefault();
    const nameInput = $('#createName');
    const pinInput = $('#createPin');
    const err = $('#createError');
    const name = nameInput ? nameInput.value.trim() : '';
    const pin = pinInput ? pinInput.value.trim() : '';
    if (err) err.textContent = '';
    if (name.length < 2 || name.length > 30) {
      if (err) err.textContent = 'اسم الحساب لازم يكون من حرفين إلى 30 حرفًا.';
      return;
    }
    if (getProfiles().some((p) => p.name === name)) {
      if (err) err.textContent = 'يوجد حساب بنفس الاسم — اختر اسمًا آخر.';
      return;
    }
    if (pin && !/^\d{4,8}$/.test(pin)) {
      if (err) err.textContent = 'رمز PIN لازم يكون من 4 إلى 8 أرقام.';
      return;
    }
    const profile = {
      id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: name,
      createdAt: Date.now(),
      pinSalt: null,
      pinHash: null,
      settings: {
        theme: document.documentElement.dataset.theme || 'dark',
        accent: state.accent,
        quranFont: state.quranFont,
        quranFontFamily: state.quranFontFamily,
        quranMode: state.quranMode,
        tapMode: state.tapMode,
        surahRate: state.surahRate,
        surahAutoNext: state.surahAutoNext ? '1' : '0',
        tafsir: state.tafsir,
        reciterServer: (RECITERS[state.reciter] || {}).server || null,
        ayahReciterServer: (RECITERS[state.ayahReciter] || {}).server || null
      },
      favs: Array.from(favorites),
      lastRead: state.lastRead || null
    };
    if (pin) {
      profile.pinSalt = randomSalt();
      profile.pinHash = await hashPin(pin, profile.pinSalt);
    }
    const list = getProfiles();
    list.push(profile);
    saveProfiles(list);
    Store.set('activeProfile', profile.id);
    markProfileUnlocked(profile.id);
    toast('تم إنشاء الحساب — جارٍ فتحه');
    setTimeout(() => location.reload(), 350);
  }

  function handlePinSubmit(e) {
    e.preventDefault();
    const pending = state.pendingUnlock;
    if (!pending) return;
    const input = $('#pinInput');
    const err = $('#pinError');
    const pin = input ? input.value.trim() : '';
    if (!/^\d{4,8}$/.test(pin)) {
      if (err) err.textContent = 'أدخل رمزًا من 4 إلى 8 أرقام.';
      return;
    }
    const profile = getProfiles().find((p) => p.id === pending.id);
    if (!profile) {
      if (err) err.textContent = 'الحساب لم يعد موجودًا.';
      return;
    }
    verifyPin(profile, pin).then((ok) => {
      if (!ok) {
        if (err) err.textContent = 'الرمز غير صحيح — حاول مرة أخرى.';
        if (input) {
          input.value = '';
          input.focus();
        }
        return;
      }
      markProfileUnlocked(profile.id);
      const cb = pending.onSuccess;
      state.pendingUnlock = null;
      const dialog = $('#pinDialog');
      if (dialog) dialog.close();
      if (typeof cb === 'function') cb();
    });
  }

  function deleteActiveProfile() {
    const p = activeProfile();
    if (!p) return;
    if (!window.confirm('حذف حساب «' + p.name + '» نهائيًا من هذا الجهاز؟ سننزّل نسخة احتياطية كاملة تلقائيًا قبل الحذف.')) return;
    acctDownloadFullBackup(true);
    saveProfiles(getProfiles().filter((x) => x.id !== p.id));
    Store.set('activeProfile', null);
    location.reload();
  }

  function logoutProfile() {
    Store.set('activeProfile', null);
    location.reload();
  }

  function initAccount() {
    const createForm = $('#createForm');
    if (createForm) createForm.addEventListener('submit', handleCreateProfile);

    const pinForm = $('#pinForm');
    if (pinForm) pinForm.addEventListener('submit', handlePinSubmit);

    const pinDialog = $('#pinDialog');
    if (pinDialog) {
      pinDialog.addEventListener('close', () => {
        const pending = state.pendingUnlock;
        if (!pending) return;
        state.pendingUnlock = null;
        if (pending.startup) {
          Store.set('activeProfile', null);
          location.reload();
        }
      });
    }

    const profilesList = $('#profilesList');
    if (profilesList) {
      profilesList.addEventListener('click', (e) => {
        const item = e.target.closest('.profile-item');
        if (!item) return;
        const id = item.dataset.id;
        const p = getProfiles().find((x) => x.id === id);
        if (!p) return;
        if (id === activeProfileId()) {
          toast('أنت داخل هذا الحساب الآن');
          return;
        }
        if (p.pinHash) requestUnlock(p, () => enterProfile(p.id));
        else enterProfile(p.id);
      });
    }

    const continueBtn = $('#continueBtn');
    if (continueBtn) continueBtn.addEventListener('click', startResume);
    const resumeBtn = $('#resumeBtn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        startResume();
      });
    }
    const logout = $('#logoutBtn');
    if (logout) logout.addEventListener('click', logoutProfile);
    const del = $('#deleteBtn');
    if (del) del.addEventListener('click', deleteActiveProfile);
    const exp = $('#exportBtn');
    if (exp) exp.addEventListener('click', exportProfiles);
    const exp2 = $('#exportBtn2');
    if (exp2) exp2.addEventListener('click', exportProfiles);
    const appearance = $('#profileAppearance');
    if (appearance) appearance.addEventListener('click', openAppearance);
    const googleUnlink = $('#googleUnlink');
    if (googleUnlink) googleUnlink.addEventListener('click', unlinkGoogle);
    const importBtn = $('#importBtn');
    const importFile = $('#importFile');
    if (importBtn && importFile) {
      importBtn.addEventListener('click', () => importFile.click());
      importFile.addEventListener('change', () => {
        const file = importFile.files && importFile.files[0];
        importProfiles(file);
        importFile.value = '';
      });
    }

    initAccountExtras();
    renderAccount();
    updateResumeUI();

    const p = activeProfile();
    if (p && p.pinHash && !isProfileUnlocked(p.id)) {
      requestUnlock(p, () => {
        renderAccount();
        toast('مرحبًا ' + p.name);
      }, { startup: true });
    }
  }

  /* ------------------------- تسجيل الدخول بحساب جوجل ------------------------- */

  const NOOR_CONFIG = window.NOOR_CONFIG || {};
  const GOOGLE_GSI_SRC = 'https://accounts.google.com/gsi/client';

  function googleClientId() {
    const id = typeof NOOR_CONFIG.googleClientId === 'string' ? NOOR_CONFIG.googleClientId.trim() : '';
    return /^[\w-]+\.apps\.googleusercontent\.com$/.test(id) ? id : '';
  }

  function safeAvatarUrl(url) {
    const u = String(url || '').trim();
    if (/^https:\/\/[a-z0-9.-]+\.supabase\.co\/storage\/v1\/object\/public\/avatars\//i.test(u)) return u;
    if (/^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//i.test(u)) return u;
    if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u) && u.length <= 400000) return u;
    return '';
  }

  function googleError(message) {
    const el = $('#googleError');
    if (el) el.textContent = message;
    toast(message, 3600);
  }

  function decodeIdToken(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    try {
      let b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      b64 += '='.repeat((4 - (b64.length % 4)) % 4);
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      return null;
    }
  }

  function handleGoogleCredential(response) {
    const errEl = $('#googleError');
    if (errEl) errEl.textContent = '';
    const payload = decodeIdToken(response && response.credential);
    const clientId = googleClientId();
    if (!payload || !payload.sub || !payload.email) {
      googleError('تعذر قراءة بيانات حساب جوجل — حاول مرة أخرى.');
      return;
    }
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (aud.indexOf(clientId) === -1) {
      googleError('استجابة جوجل غير صالحة لهذا الموقع — أعد المحاولة.');
      return;
    }
    if (Number(payload.exp) * 1000 < Date.now()) {
      googleError('انتهت صلاحية تسجيل الدخول — أعد المحاولة.');
      return;
    }

    const sub = String(payload.sub);
    const email = String(payload.email).trim().slice(0, 90);
    const picture = safeAvatarUrl(payload.picture);
    const givenName = String(payload.name || email.split('@')[0] || 'حساب جوجل').trim().slice(0, 30);

    if (activeProfile()) {
      linkGoogleToProfile(sub, email, picture);
      return;
    }

    const list = getProfiles();
    let profile = list.find((p) => p.googleId === sub);
    if (!profile && email) {
      profile = list.find((p) => p.email && p.email.toLowerCase() === email.toLowerCase());
    }

    if (profile) {
      profile.googleId = sub;
      profile.provider = 'google';
      profile.email = email;
      if (picture) profile.avatar = picture;
      if (!profile.name) profile.name = givenName || 'حساب جوجل';
      saveProfiles(list);
    } else {
      let name = givenName.length >= 2 ? givenName : 'حساب جوجل';
      while (list.some((p) => p.name === name)) name = (name + ' جوجل').slice(0, 30);
      profile = {
        id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        name: name,
        createdAt: Date.now(),
        provider: 'google',
        googleId: sub,
        email: email,
        avatar: picture,
        pinSalt: null,
        pinHash: null,
        settings: {
          theme: document.documentElement.dataset.theme || 'dark',
          accent: state.accent,
          quranFont: state.quranFont,
          quranFontFamily: state.quranFontFamily,
          quranMode: state.quranMode,
          tapMode: state.tapMode,
          surahRate: state.surahRate,
          surahAutoNext: state.surahAutoNext ? '1' : '0',
          tafsir: state.tafsir,
          reciterServer: (RECITERS[state.reciter] || {}).server || null,
        ayahReciterServer: (RECITERS[state.ayahReciter] || {}).server || null
        },
        favs: Array.from(favorites),
        lastRead: state.lastRead || null
      };
      list.push(profile);
      saveProfiles(list);
    }

    if (profile.id === activeProfileId()) {
      toast('أنت داخل هذا الحساب بالفعل');
      return;
    }
    const proceed = () => {
      if (window.google && google.accounts && google.accounts.id) {
        try { google.accounts.id.disableAutoSelect(); } catch (e) { /* تجاهل */ }
      }
      Store.set('activeProfile', profile.id);
      markProfileUnlocked(profile.id);
      toast('تم تسجيل الدخول باسم ' + (profile.name || 'حسابك'));
      setTimeout(() => location.reload(), 450);
    };
    if (profile.pinHash && !isProfileUnlocked(profile.id)) requestUnlock(profile, proceed);
    else proceed();
  }

  function linkGoogleToProfile(sub, email, picture) {
    const current = activeProfile();
    if (!current) return;
    const list = getProfiles();
    const other = list.find((p) => p.id !== current.id && (p.googleId === sub || (email && p.email && p.email.toLowerCase() === email.toLowerCase())));
    if (other) {
      googleError('حساب جوجل هذا مربوط بالفعل بحساب آخر على هذا الجهاز: ' + other.name);
      return;
    }
    const target = list.find((p) => p.id === current.id);
    if (!target) {
      googleError('تعذر العثور على الحساب الحالي — أعد تحميل الصفحة.');
      return;
    }
    target.googleId = sub;
    target.provider = 'google';
    target.email = email;
    if (picture) target.avatar = picture;
    saveProfiles(list);
    renderAccount();
    toast('تم ربط حسابك بجوجل بنجاح');
  }

  function unlinkGoogle() {
    const p = activeProfile();
    if (!p || p.provider !== 'google') return;
    if (!window.confirm('إلغاء ربط جوجل عن حساب «' + p.name + '»؟ يبقى الحساب وتقدمك كما هو.')) return;
    updateActiveProfile((profile) => {
      profile.googleId = null;
      profile.provider = null;
      profile.email = null;
      profile.avatar = null;
    });
    renderAccount();
    toast('تم إلغاء ربط جوجل');
  }

  function renderGoogleLink() {
    const box = $('#googleLinkBox');
    const mount = $('#googleLinkMount');
    const unlink = $('#googleUnlink');
    const title = $('#googleLinkTitle');
    const text = $('#googleLinkText');
    const p = activeProfile();
    if (!box || !mount) return;
    if (!p || !googleClientId()) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const linked = p.provider === 'google' && !!p.googleId;
    if (unlink) unlink.hidden = !linked;
    if (title) title.textContent = linked ? 'حسابك مربوط بجوجل' : 'اربط حسابك بجوجل';
    if (text) {
      text.textContent = linked
        ? (p.email ? 'البريد: ' + p.email + ' — يمكنك إلغاء الربط في أي وقت.' : 'يمكنك إلغاء الربط في أي وقت.')
        : 'تربط صورة وبريد جوجل بحسابك الحالي مع الاحتفاظ بتقدمك على هذا الجهاز.';
    }
    if (linked) {
      mount.innerHTML = '';
      mount.hidden = true;
      return;
    }
    mount.hidden = false;
    renderGoogleButtonInto(mount, () => {
      box.hidden = true;
    });
  }

  let googleScriptPromise = null;
  let googleReady = false;

  function loadGoogleScript() {
    if (window.google && window.google.accounts && window.google.accounts.id) return Promise.resolve(true);
    if (googleScriptPromise) return googleScriptPromise;
    googleScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = GOOGLE_GSI_SRC;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(true);
      script.onerror = () => reject(new Error('google-script'));
      document.head.appendChild(script);
    });
    return googleScriptPromise;
  }

  function ensureGoogleReady() {
    const clientId = googleClientId();
    if (!clientId) return Promise.reject(new Error('no-client'));
    return loadGoogleScript().then(() => {
      if (!(window.google && window.google.accounts && window.google.accounts.id)) throw new Error('google-missing');
      if (!googleReady) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleCredential,
          ux_mode: 'popup',
          auto_select: false,
          cancel_on_tap_outside: true
        });
        googleReady = true;
      }
      return true;
    });
  }

  function renderGoogleButtonInto(mount, onError) {
    if (!mount) return;
    ensureGoogleReady()
      .then(() => {
        mount.innerHTML = '';
        const light = document.documentElement.dataset.theme === 'light';
        const width = Math.min(320, Math.max(200, Math.round(mount.clientWidth || 280)));
        window.google.accounts.id.renderButton(mount, {
          type: 'standard',
          theme: light ? 'outline' : 'filled_black',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          logo_alignment: 'start',
          locale: 'ar',
          width: width
        });
      })
      .catch(() => {
        if (typeof onError === 'function') onError();
      });
  }

  function mountGoogleButton() {
    const wrap = $('#googleSignin');
    const mount = $('#googleBtnMount');
    if (!wrap || !mount) return;
    if (!googleClientId() || activeProfile()) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    renderGoogleButtonInto(mount, () => {
      const hint = $('#googleHint');
      if (hint) hint.textContent = 'تعذر تحميل تسجيل الدخول بجوجل — تحقق من اتصال الإنترنت، أو أنشئ حسابًا بالاسم.';
      mount.hidden = true;
    });
  }

  /* ------------------------- عدد الزوار ------------------------- */

  const COUNTER_API = 'https://abacus.jasoncameron.dev';
  const VISIT_HIT_KEY = 'noor.visitHit';

  // الخدمة الخارجية قد تتعطل أو تتأخر؛ نقطع الطلب بمهلة حتى لا تعلق الواجهة.
  function counterFetch(url, ms) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), ms || 7000) : null;
    return fetch(url, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  function counterConfig() {
    const c = NOOR_CONFIG.visitorCounter || {};
    if (!c.enabled) return null;
    const ns = String(c.namespace || '').trim();
    const key = String(c.key || '').trim();
    if (!ns || !key) return null;
    return { ns: ns, key: key, label: String(c.label || 'زيارة للموقع') };
  }

  function renderVisits(value) {
    const count = $('#visitorCount');
    const label = $('#visitorLabel');
    const cfg = counterConfig();
    if (count && Number.isFinite(value)) count.textContent = arNum(Math.max(0, Math.round(value)));
    if (label && cfg) label.textContent = cfg.label;
  }

  function initVisitorStats() {
    const card = $('#visitorCard');
    const cfg = counterConfig();
    if (!cfg) {
      if (card) card.hidden = true;
      return;
    }
    if (card) card.hidden = false;
    const cached = Number(Store.get('visits', 0)) || 0;
    if (cached > 0) renderVisits(cached);
    const note = $('#visitorNote');
    if (!navigator.onLine) {
      if (note) note.textContent = 'لا يوجد اتصال — نعرض آخر عدد محفوظ من الزيارات.';
      return;
    }
    let counted = '';
    try { counted = sessionStorage.getItem(VISIT_HIT_KEY) || ''; } catch (e) { /* تجاهل */ }
    const mode = counted ? 'get' : 'hit';
    const url = COUNTER_API + '/' + mode + '/' + encodeURIComponent(cfg.ns) + '/' + encodeURIComponent(cfg.key);
    counterFetch(url, 8000)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const value = data && Number(data.value);
        if (!Number.isFinite(value)) {
          if (note) note.textContent = 'تعذر جلب عدد الزيارات الآن — سيُحدّث عند توفر الخدمة.';
          return;
        }
        Store.set('visits', value);
        renderVisits(value);
        if (!counted) {
          try { sessionStorage.setItem(VISIT_HIT_KEY, '1'); } catch (e) { /* تجاهل */ }
        }
      })
      .catch(() => {
        if (note) note.textContent = 'تعذر جلب عدد الزيارات الآن — سيُحدّث عند توفر الاتصال.';
      });
  }

  /* ------------------------- لوحة إدارة الزيارات ------------------------- */

  const ADMIN_PAGES = ['home', 'dashboard', 'library', 'radio', 'quran', 'sunnah', 'prayer', 'azkar', 'ruqyah', 'tasbih', 'wird', 'quiz', 'zakat', 'ramadan', 'challenges', 'content', 'more', 'account', 'profile', 'settings', 'download'];
  const ADMIN_PAGE_AR = {
    home: 'يومي',
    dashboard: 'لوحتي',
    library: 'المكتبة',
    radio: 'الإذاعات',
    quran: 'المصحف',
    sunnah: 'السنة النبوية',
    prayer: 'الصلاة',
    azkar: 'الأذكار',
    ruqyah: 'الرقية',
    tasbih: 'السبحة',
    wird: 'الورد',
    quiz: 'الاختبار',
    zakat: 'الزكاة',
    ramadan: 'رمضان',
    challenges: 'التحديات',
    content: 'المحتوى',
    more: 'المزيد',
    account: 'الحساب',
    profile: 'الملف الشخصي',
    settings: 'الإعدادات',
    admin: 'الإدارة',
    download: 'التحميل'
  };

  function dayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + pad2(x.getMonth() + 1) + pad2(x.getDate());
  }

  function weekKey(d) {
    const x = new Date((d || new Date()).getTime());
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() + 3 - ((x.getDay() + 6) % 7));
    const week1 = new Date(x.getFullYear(), 0, 4);
    const n = 1 + Math.round(((x - week1) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
    return x.getFullYear() + 'w' + pad2(n);
  }

  function monthKey(d) {
    const x = d || new Date();
    return x.getFullYear() + 'm' + pad2(x.getMonth() + 1);
  }

  const ADMIN_COUNTRIES = [
    ['SA', 'السعودية'], ['EG', 'مصر'], ['AE', 'الإمارات'], ['KW', 'الكويت'], ['QA', 'قطر'],
    ['BH', 'البحرين'], ['OM', 'عُمان'], ['JO', 'الأردن'], ['PS', 'فلسطين'], ['IQ', 'العراق'],
    ['YE', 'اليمن'], ['SD', 'السودان'], ['LY', 'ليبيا'], ['TN', 'تونس'], ['DZ', 'الجزائر'],
    ['MA', 'المغرب'], ['MR', 'موريتانيا'], ['SO', 'الصومال'], ['DJ', 'جيبوتي'], ['KM', 'جزر القمر'],
    ['LB', 'لبنان'], ['SY', 'سوريا'], ['TR', 'تركيا'], ['PK', 'باكستان'], ['IN', 'الهند'],
    ['BD', 'بنغلاديش'], ['ID', 'إندونيسيا'], ['MY', 'ماليزيا'], ['NG', 'نيجيريا'], ['US', 'الولايات المتحدة'],
    ['CA', 'كندا'], ['GB', 'المملكة المتحدة'], ['FR', 'فرنسا'], ['DE', 'ألمانيا'], ['NL', 'هولندا'],
    ['SE', 'السويد'], ['AU', 'أستراليا']
  ];
  const ADMIN_NAME_MAP = ADMIN_COUNTRIES.reduce((m, e) => { m[e[0]] = e[1]; return m; }, {});
  const ADMIN_ISO = ['AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AQ', 'AR', 'AS', 'AT', 'AU', 'AW', 'AX', 'AZ', 'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BL', 'BM', 'BN', 'BO', 'BQ', 'BR', 'BS', 'BT', 'BV', 'BW', 'BY', 'BZ', 'CA', 'CC', 'CD', 'CF', 'CG', 'CH', 'CI', 'CK', 'CL', 'CM', 'CN', 'CO', 'CR', 'CU', 'CV', 'CW', 'CX', 'CY', 'CZ', 'DE', 'DJ', 'DK', 'DM', 'DO', 'DZ', 'EC', 'EE', 'EG', 'EH', 'ER', 'ES', 'ET', 'FI', 'FJ', 'FK', 'FM', 'FO', 'FR', 'GA', 'GB', 'GD', 'GE', 'GF', 'GG', 'GH', 'GI', 'GL', 'GM', 'GN', 'GP', 'GQ', 'GR', 'GS', 'GT', 'GU', 'GW', 'GY', 'HK', 'HM', 'HN', 'HR', 'HT', 'HU', 'ID', 'IE', 'IL', 'IM', 'IN', 'IO', 'IQ', 'IR', 'IS', 'IT', 'JE', 'JM', 'JO', 'JP', 'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ', 'LA', 'LB', 'LC', 'LI', 'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY', 'MA', 'MC', 'MD', 'ME', 'MF', 'MG', 'MH', 'MK', 'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS', 'MT', 'MU', 'MV', 'MW', 'MX', 'MY', 'MZ', 'NA', 'NC', 'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP', 'NR', 'NU', 'NZ', 'OM', 'PA', 'PE', 'PF', 'PG', 'PH', 'PK', 'PL', 'PM', 'PN', 'PR', 'PS', 'PT', 'PW', 'PY', 'QA', 'RE', 'RO', 'RS', 'RU', 'RW', 'SA', 'SB', 'SC', 'SD', 'SE', 'SG', 'SH', 'SI', 'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS', 'ST', 'SV', 'SX', 'SY', 'SZ', 'TC', 'TD', 'TF', 'TG', 'TH', 'TJ', 'TK', 'TL', 'TM', 'TN', 'TO', 'TR', 'TT', 'TV', 'TW', 'TZ', 'UA', 'UG', 'UM', 'US', 'UY', 'UZ', 'VA', 'VC', 'VE', 'VG', 'VI', 'VN', 'VU', 'WF', 'WS', 'YE', 'YT', 'ZA', 'ZM', 'ZW'];
  const ADMIN_CITIES = {
    EG: [['cairo', 'القاهرة'], ['alexandria', 'الإسكندرية'], ['giza', 'الجيزة'], ['mansoura', 'المنصورة', 'el mansoura', 'al mansurah'], ['tanta', 'طنطا'], ['asyut', 'أسيوط', 'assiut'], ['port-said', 'بورسعيد', 'portsaid'], ['suez', 'السويس']],
    SA: [['riyadh', 'الرياض'], ['jeddah', 'جدة'], ['makkah', 'مكة المكرمة', 'mecca'], ['madinah', 'المدينة المنورة', 'medina', 'al madinah'], ['dammam', 'الدمام'], ['khobar', 'الخبر', 'al khobar'], ['taif', 'الطائف', 'at taif'], ['tabuk', 'تبوك']],
    AE: [['dubai', 'دبي'], ['abu-dhabi', 'أبوظبي', 'abudhabi'], ['sharjah', 'الشارقة'], ['al-ain', 'العين', 'alain'], ['ajman', 'عجمان'], ['ras-al-khaimah', 'رأس الخيمة'], ['fujairah', 'الفجيرة']],
    KW: [['kuwait-city', 'مدينة الكويت', 'kuwait'], ['hawalli', 'حولي'], ['salmiya', 'السالمية'], ['ahmadi', 'الأحمدي', 'al ahmadi'], ['farwaniya', 'الفروانية'], ['jahra', 'الجهراء', 'al jahra']],
    QA: [['doha', 'الدوحة'], ['al-rayyan', 'الريان', 'rayyan'], ['al-wakrah', 'الوكرة', 'wakrah'], ['al-khor', 'الخور', 'khor'], ['lusail', 'لوسيل'], ['umm-salal', 'أم صلال']],
    BH: [['manama', 'المنامة'], ['riffa', 'الرفاع', 'ar rifa'], ['muharraq', 'المحرق', 'al muharraq'], ['hamad-town', 'مدينة حمد'], ['isa-town', 'مدينة عيسى'], ['sitra', 'سترة']],
    OM: [['muscat', 'مسقط', 'masqat'], ['seeb', 'السيب', 'as sib'], ['salalah', 'صلالة'], ['sohar', 'صحار'], ['nizwa', 'نزوى'], ['sur', 'صور']],
    JO: [['amman', 'عمّان'], ['zarqa', 'الزرقاء', 'az zarqa'], ['irbid', 'إربد'], ['aqaba', 'العقبة'], ['madaba', 'مادبا'], ['salt', 'السلط', 'as salt']],
    PS: [['gaza', 'غزة'], ['hebron', 'الخليل', 'al khalil'], ['nablus', 'نابلس'], ['ramallah', 'رام الله'], ['jenin', 'جنين'], ['khan-yunis', 'خان يونس', 'khan younis']],
    IQ: [['baghdad', 'بغداد'], ['basra', 'البصرة', 'basrah'], ['mosul', 'الموصل'], ['erbil', 'أربيل', 'arbil', 'hawler'], ['najaf', 'النجف'], ['karbala', 'كربلاء'], ['kirkuk', 'كركوك'], ['sulaymaniyah', 'السليمانية']],
    YE: [['sanaa', 'صنعاء'], ['aden', 'عدن'], ['taiz', 'تعز'], ['hodeidah', 'الحديدة', 'al hudaydah'], ['ibb', 'إب'], ['mukalla', 'المكلا']],
    SD: [['khartoum', 'الخرطوم'], ['omdurman', 'أم درمان'], ['port-sudan', 'بورتسودان'], ['kassala', 'كسلا'], ['nyala', 'نيالا'], ['el-obeid', 'الأبيض', 'el obeid']],
    LY: [['tripoli', 'طرابلس'], ['benghazi', 'بنغازي'], ['misrata', 'مصراتة', 'misratah'], ['sabha', 'سبها'], ['bayda', 'البيضاء', 'al bayda'], ['zawiya', 'الزاوية', 'az zawiyah']],
    TN: [['tunis', 'تونس'], ['sfax', 'صفاقس'], ['sousse', 'سوسة', 'susah'], ['kairouan', 'القيروان'], ['bizerte', 'بنزرت'], ['gabes', 'قابس']],
    DZ: [['algiers', 'الجزائر', 'alger'], ['oran', 'وهران'], ['constantine', 'قسنطينة'], ['annaba', 'عنابة'], ['setif', 'سطيف'], ['batna', 'باتنة']],
    MA: [['casablanca', 'الدار البيضاء'], ['rabat', 'الرباط'], ['marrakesh', 'مراكش', 'marrakech'], ['fes', 'فاس', 'fez'], ['tangier', 'طنجة', 'tanger'], ['agadir', 'أكادير'], ['meknes', 'مكناس']],
    MR: [['nouakchott', 'نواكشوط'], ['nouadhibou', 'نواذيبو'], ['kiffa', 'كيفة'], ['rosso', 'روسو'], ['atar', 'أطار']],
    SO: [['mogadishu', 'مقديشو', 'muqdisho'], ['hargeisa', 'هرجيسا'], ['bosaso', 'بوصاصو'], ['kismayo', 'كيسمايو'], ['baidoa', 'بيدوا']],
    DJ: [['djibouti', 'جيبوتي'], ['ali-sabieh', 'علي صبيح'], ['tadjoura', 'تاجورة'], ['obock', 'أبوك'], ['dikhil', 'ديخيل']],
    KM: [['moroni', 'موروني'], ['mutsamudu', 'موتسامودو'], ['fomboni', 'فومبوني'], ['domoni', 'دوموني']],
    LB: [['beirut', 'بيروت', 'bayrut'], ['sidon', 'صيدا', 'sayda'], ['tyre', 'صور', 'sur'], ['zahle', 'زحلة'], ['jounieh', 'جونية']],
    SY: [['damascus', 'دمشق', 'dimashq'], ['aleppo', 'حلب', 'halab'], ['homs', 'حمص'], ['hama', 'حماة'], ['latakia', 'اللاذقية', 'al ladhiqiyah'], ['deir-ezzor', 'دير الزور', 'deir ez zor']],
    TR: [['istanbul', 'إسطنبول'], ['ankara', 'أنقرة'], ['izmir', 'إزمير', 'smyrna'], ['bursa', 'بورصة'], ['antalya', 'أنطاليا'], ['konya', 'قونية'], ['gaziantep', 'غازي عنتاب'], ['adana', 'أضنة']],
    PK: [['karachi', 'كراتشي'], ['lahore', 'لاهور'], ['islamabad', 'إسلام آباد'], ['rawalpindi', 'راولبندي'], ['faisalabad', 'فيصل آباد'], ['peshawar', 'بيشاور'], ['multan', 'ملتان'], ['quetta', 'كويتا']],
    IN: [['mumbai', 'مومباي', 'bombay'], ['delhi', 'دلهي', 'new delhi'], ['bengaluru', 'بنغالورو', 'bangalore'], ['hyderabad', 'حيدر آباد'], ['chennai', 'تشيناي', 'madras'], ['kolkata', 'كولكاتا', 'calcutta'], ['pune', 'بونه'], ['ahmedabad', 'أحمد آباد']],
    BD: [['dhaka', 'دكا'], ['chittagong', 'شيتاغونغ', 'chattogram'], ['khulna', 'خولنا'], ['rajshahi', 'راجشاهي'], ['sylhet', 'سيلهيت'], ['barisal', 'باريزال']],
    ID: [['jakarta', 'جاكرتا'], ['surabaya', 'سورابايا'], ['bandung', 'باندونغ'], ['medan', 'ميدان'], ['semarang', 'سمارانغ'], ['makassar', 'ماكاسار'], ['palembang', 'باليمبانغ'], ['denpasar', 'دنباسار']],
    MY: [['kuala-lumpur', 'كوالالمبور'], ['george-town', 'جورج تاون', 'penang'], ['johor-bahru', 'جوهور بهرو'], ['ipoh', 'إيبوه'], ['shah-alam', 'شاه عالم'], ['kota-kinabalu', 'كوتا كينابالو'], ['kuching', 'كوتشينغ']],
    NG: [['lagos', 'لاغوس'], ['abuja', 'أبوجا'], ['kano', 'كانو'], ['ibadan', 'إبادان'], ['port-harcourt', 'بورت هاركورت'], ['benin-city', 'بنين سيتي'], ['kaduna', 'كادونا'], ['enugu', 'إينوغو']],
    US: [['new-york', 'نيويورك'], ['los-angeles', 'لوس أنجلوس'], ['chicago', 'شيكاغو'], ['houston', 'هيوستن'], ['miami', 'ميامي'], ['washington', 'واشنطن'], ['dallas', 'دالاس'], ['san-francisco', 'سان فرانسيسكو'], ['seattle', 'سياتل'], ['boston', 'بوسطن'], ['atlanta', 'أتلانتا'], ['detroit', 'ديترويت']],
    CA: [['toronto', 'تورونتو'], ['montreal', 'مونتريال'], ['vancouver', 'فانكوفر'], ['calgary', 'كالجاري'], ['ottawa', 'أوتاوا'], ['edmonton', 'إدمونتون'], ['winnipeg', 'وينيبيغ'], ['quebec', 'كيبيك']],
    GB: [['london', 'لندن'], ['birmingham', 'برمنغهام'], ['manchester', 'مانشستر'], ['glasgow', 'غلاسكو'], ['liverpool', 'ليفربول'], ['leeds', 'ليدز'], ['edinburgh', 'إدنبرة'], ['bristol', 'بريستول'], ['cardiff', 'كارديف'], ['newcastle', 'نيوكاسل']],
    FR: [['paris', 'باريس'], ['marseille', 'مرسيليا'], ['lyon', 'ليون'], ['toulouse', 'تولوز'], ['nice', 'نيس'], ['nantes', 'نانت'], ['strasbourg', 'ستراسبورغ'], ['bordeaux', 'بوردو'], ['lille', 'ليل'], ['montpellier', 'مونبلييه']],
    DE: [['berlin', 'برلين'], ['hamburg', 'هامبورغ'], ['munich', 'ميونخ', 'munchen'], ['cologne', 'كولونيا', 'koln'], ['frankfurt', 'فرانكفورت'], ['stuttgart', 'شتوتغارت'], ['dusseldorf', 'دوسلدورف'], ['dortmund', 'دورتموند'], ['essen', 'إيسن'], ['leipzig', 'لايبزيغ']],
    NL: [['amsterdam', 'أمستردام'], ['rotterdam', 'روتردام'], ['the-hague', 'لاهاي', 'den haag', 'hague'], ['utrecht', 'أوترخت'], ['eindhoven', 'آيندهوفن'], ['groningen', 'خرونينغن'], ['tilburg', 'تيلبورغ']],
    SE: [['stockholm', 'ستوكهولم'], ['gothenburg', 'غوتنبرغ', 'goteborg'], ['malmo', 'مالمو'], ['uppsala', 'أوبسالا'], ['vasteras', 'فاستيروس'], ['orebro', 'أوربرو'], ['linkoping', 'لينشوبينغ']],
    AU: [['sydney', 'سيدني'], ['melbourne', 'ملبورن'], ['brisbane', 'بريزبين'], ['perth', 'بيرث'], ['adelaide', 'أديلايد'], ['canberra', 'كانبرا'], ['gold-coast', 'غولد كوست'], ['hobart', 'هوبارت']]
  };

  let adminGeoCache = null;
  let adminGeoAt = 0;
  let adminGeoSeq = 0;
  let adminCityCache = {};
  let adminCitySeq = 0;
  let adminDbLast = null;
  const cityMapCache = {};
  const ADMIN_GEO_STORE = 'adminGeoExtra';

  function flagEmoji(code) {
    return code.replace(/[A-Z]/g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
  }

  function adminCountryName(code) {
    if (ADMIN_NAME_MAP[code]) return ADMIN_NAME_MAP[code];
    try {
      const dn = new Intl.DisplayNames(['ar'], { type: 'region' });
      const name = dn.of(code);
      if (name && name !== code) return name;
    } catch (e) { /* متصفح قديم */ }
    return code;
  }

  function citySlug(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['’`]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function cityMapFor(cc) {
    if (cityMapCache[cc]) return cityMapCache[cc];
    const map = {};
    (ADMIN_CITIES[cc] || []).forEach((entry) => {
      const key = entry[0];
      map[citySlug(key)] = key;
      for (let i = 1; i < entry.length; i += 1) {
        const slug = citySlug(entry[i]);
        if (slug) map[slug] = key;
      }
    });
    cityMapCache[cc] = map;
    return map;
  }

  function cityKeyFor(cc, city, region) {
    if (!ADMIN_CITIES[cc]) return 'other';
    const map = cityMapFor(cc);
    const aliases = Object.keys(map);
    const match = (name) => {
      const slug = citySlug(name);
      if (!slug) return '';
      if (map[slug]) return map[slug];
      const hit = aliases.find((a) => slug.indexOf(a + '-') === 0);
      return hit ? map[hit] : '';
    };
    return match(city) || match(region) || 'other';
  }

  function storedAdminGeo() {
    const value = Store.get(ADMIN_GEO_STORE, null);
    if (!value || typeof value !== 'object') return { counts: {}, scanAt: 0 };
    const counts = value.counts && typeof value.counts === 'object' ? value.counts : {};
    return { counts, scanAt: Number(value.scanAt) || 0 };
  }

  function saveStoredAdminGeo(counts, scanAt) {
    Store.set(ADMIN_GEO_STORE, { counts, scanAt });
  }

  function setGeoScanNote(text) {
    const note = $('#adminGeoScanNote');
    if (!note) return;
    note.textContent = text;
    note.hidden = !text;
  }

  function paintAdminCountries(results) {
    const holder = $('#adminCountryBars');
    if (!holder) return;
    const total = results.reduce((sum, x) => sum + x.n, 0);
    const list = results.filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
    const summary = $('#adminGeoSummary');
    if (summary) {
      if (!total) {
        summary.hidden = true;
        summary.innerHTML = '';
      } else {
        const top = list[0];
        const topPct = Math.round((top.n / total) * 100);
        summary.innerHTML =
          '<strong>' + arNum(list.length) + '</strong> دولة ظهرت منها زيارات • ' +
          'الأكثر: <strong>' + flagEmoji(top.code) + ' ' + esc(top.name) + '</strong> ' +
          '(' + arNum(top.n) + ' زيارة، ' + arNum(topPct) + '٪) • ' +
          'إجمالي الزيارات: <strong>' + arNum(total) + '</strong>';
        summary.hidden = false;
      }
    }
    if (!total) {
      holder.innerHTML = '<p class="panel-hint">ستظهر دول الزوار بعد أول زيارات جديدة — يُحتسب كل جهاز مرة في الجلسة وبلا بيانات شخصية.</p>';
      return;
    }
    const open = holder.dataset.open || '';
    holder.innerHTML = list.map((x) => {
      const pct = Math.round((x.n / total) * 100);
      const active = x.code === open ? ' is-open' : '';
      return (
        '<button class="admin-bar admin-bar-btn' + active + '" type="button" data-cc="' + esc(x.code) + '" data-name="' + esc(x.name) + '" aria-expanded="' + (active ? 'true' : 'false') + '">' +
        '<span class="admin-bar-label">' + flagEmoji(x.code) + ' ' + esc(x.name) + '</span>' +
        '<span class="admin-bar-track"><span style="width:' + Math.max(pct, 3) + '%"></span></span>' +
        '<span class="admin-bar-value">' + arNum(x.n) + ' <small>' + arNum(pct) + '٪</small></span></button>'
      );
    }).join('');
  }

  function renderAdminCountries(force) {
    const holder = $('#adminCountryBars');
    if (!holder) return;
    if (!counterConfig()) return;
    if (!force && adminGeoCache && Date.now() - adminGeoAt < 120000) {
      paintAdminCountries(adminGeoCache);
      return;
    }
    holder.innerHTML = '<p class="panel-hint">جارٍ قراءة دول الزوار…</p>';
    const seq = ++adminGeoSeq;
    const results = [];
    const byCode = {};
    const curated = ADMIN_COUNTRIES.map((e) => e[0]);
    const add = (code, n) => {
      if (byCode[code]) { byCode[code].n = n; return; }
      byCode[code] = { code, name: adminCountryName(code), n };
      results.push(byCode[code]);
    };
    curated.forEach((c) => add(c, 0));
    const stored = storedAdminGeo();
    const storedExtras = Object.keys(stored.counts).filter((c) => curated.indexOf(c) === -1);
    storedExtras.forEach((c) => add(c, Number(stored.counts[c]) || 0));

    const save = (scanAt) => {
      const counts = {};
      results.forEach((r) => { if (r.n > 0 && curated.indexOf(r.code) === -1) counts[r.code] = r.n; });
      saveStoredAdminGeo(counts, scanAt);
      adminGeoCache = results.slice();
      adminGeoAt = Date.now();
    };

    const runQueue = (codes, size, gap, done, progress) => {
      let i = 0;
      const step = () => {
        if (seq !== adminGeoSeq) return;
        if (i >= codes.length) { if (done) done(); return; }
        const batch = codes.slice(i, i + size);
        i += size;
        Promise.all(batch.map((c) => counterGet('geo-' + c))).then((vals) => {
          if (seq !== adminGeoSeq) return;
          vals.forEach((v, idx) => add(batch[idx], Number(v) || 0));
          paintAdminCountries(results);
          if (progress) progress(Math.min(i, codes.length), codes.length);
          setTimeout(step, gap);
        });
      };
      step();
    };

    runQueue(curated, 6, 2000, () => {
      if (seq !== adminGeoSeq) return;
      runQueue(storedExtras, 6, 2000, () => {
        if (seq !== adminGeoSeq) return;
        const due = Date.now() - stored.scanAt > 86400000;
        if (!due) {
          save(stored.scanAt);
          paintAdminCountries(results);
          return;
        }
        setGeoScanNote('جارٍ فحص دول العالم تلقائيًا لإضافة كل دولة ظهرت منها زيارة…');
        const remaining = ADMIN_ISO.filter((c) => byCode[c] === undefined);
        runQueue(remaining, 10, 3400, () => {
          if (seq !== adminGeoSeq) return;
          setGeoScanNote('');
          save(Date.now());
          paintAdminCountries(results);
        }, (doneCount, totalCount) => {
          setGeoScanNote('جارٍ فحص دول العالم تلقائيًا… ' + arNum(doneCount) + ' من ' + arNum(totalCount));
        });
      });
    });
  }

  function paintAdminCities(cc, items) {
    const holder = $('#adminCityBars');
    const hint = $('#adminCityHint');
    if (!holder) return;
    if (cc !== holder.dataset.cc) return;
    const list = items.filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
    const total = items.reduce((sum, x) => sum + x.n, 0);
    if (!total) {
      holder.innerHTML = '';
      if (hint) hint.textContent = 'لا توجد بيانات مدن لهذه الدولة بعد. يبدأ تجميع المدن من الزيارات الجديدة، والزيارات السابقة محسوبة على مستوى الدولة فقط.';
      return;
    }
    holder.innerHTML = list.map((x) => {
      const pct = Math.round((x.n / total) * 100);
      return (
        '<div class="admin-bar"><span class="admin-bar-label">' + esc(x.label) + '</span>' +
        '<span class="admin-bar-track"><span style="width:' + Math.max(pct, 3) + '%"></span></span>' +
        '<span class="admin-bar-value">' + arNum(x.n) + ' <small>' + arNum(pct) + '٪</small></span></div>'
      );
    }).join('');
    if (hint) hint.textContent = 'أعداد مجمّعة من زيارة كل جهاز مرة بالجلسة، بلا أي بيانات شخصية أو عناوين IP.';
  }

  function openAdminCities(cc, name) {
    const panel = $('#adminCityPanel');
    const holder = $('#adminCityBars');
    if (!panel || !holder) return;
    panel.hidden = false;
    const title = $('#adminCityTitle');
    if (title) title.textContent = flagEmoji(cc) + ' ' + name;
    const barsHolder = $('#adminCountryBars');
    if (barsHolder) barsHolder.dataset.open = cc;
    document.querySelectorAll('#adminCountryBars .admin-bar-btn').forEach((b) => {
      const on = b.dataset.cc === cc;
      b.classList.toggle('is-open', on);
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    holder.dataset.cc = cc;
    const seq = ++adminCitySeq;
    const hint = $('#adminCityHint');
    if (!ADMIN_CITIES[cc]) {
      holder.innerHTML = '';
      if (hint) hint.textContent = 'لا توجد قائمة مدن مرصودة لهذه الدولة. لتفاصيل المدن لكل الزوار اربط GA4 أو Cloudflare Web Analytics بالخطوات أسفل الصفحة.';
      return;
    }
    const cached = adminCityCache[cc];
    if (cached && Date.now() - cached.at < 300000) {
      paintAdminCities(cc, cached.items);
      return;
    }
    holder.innerHTML = '<p class="panel-hint">جارٍ قراءة مدن ' + esc(name) + '…</p>';
    if (hint) hint.textContent = '';
    const entries = ADMIN_CITIES[cc].map((e) => ({ key: e[0], label: e[1] }));
    entries.push({ key: 'other', label: 'مدن أخرى' });
    const items = [];
    let i = 0;
    const step = () => {
      if (seq !== adminCitySeq) return;
      if (i >= entries.length) {
        adminCityCache[cc] = { at: Date.now(), items: items.slice() };
        paintAdminCities(cc, items);
        return;
      }
      const batch = entries.slice(i, i + 6);
      i += 6;
      Promise.all(batch.map((e) => counterGet('city-' + cc + '-' + e.key))).then((vals) => {
        if (seq !== adminCitySeq) return;
        vals.forEach((v, idx) => items.push({ key: batch[idx].key, label: batch[idx].label, n: Number(v) || 0 }));
        paintAdminCities(cc, items);
        setTimeout(step, 2000);
      });
    };
    step();
  }

  function closeAdminCities() {
    adminCitySeq += 1;
    const panel = $('#adminCityPanel');
    if (panel) panel.hidden = true;
    const barsHolder = $('#adminCountryBars');
    if (barsHolder) {
      delete barsHolder.dataset.open;
      barsHolder.querySelectorAll('.admin-bar-btn').forEach((b) => {
        b.classList.remove('is-open');
        b.setAttribute('aria-expanded', 'false');
      });
    }
  }

  function counterGet(key, nsOverride, retried) {
    const cfg = counterConfig();
    if (!cfg) return Promise.resolve(null);
    const ns = nsOverride || cfg.ns;
    return counterFetch(COUNTER_API + '/get/' + encodeURIComponent(ns) + '/' + encodeURIComponent(key), 7000)
      .then((res) => {
        if (res.status === 429 && !retried) {
          return new Promise((resolve) => setTimeout(resolve, 1600)).then(() => counterGet(key, nsOverride, true));
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (typeof data === 'number') return data;
        const v = data && Number(data.value);
        return Number.isFinite(v) ? v : null;
      })
      .catch(() => null);
  }

  function counterHit(key) {
    const cfg = counterConfig();
    if (!cfg || !navigator.onLine) return Promise.resolve(null);
    return counterFetch(COUNTER_API + '/hit/' + encodeURIComponent(cfg.ns) + '/' + encodeURIComponent(key), 6000)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const v = data && Number(data.value);
        return Number.isFinite(v) ? v : null;
      })
      .catch(() => null);
  }

  function sessionFlag(key) {
    try {
      if (sessionStorage.getItem(key) === '1') return true;
      sessionStorage.setItem(key, '1');
    } catch (e) {
      /* تجاهل */
    }
    return false;
  }

  function notePageSeen(page) {
    try {
      const seen = JSON.parse(sessionStorage.getItem('noor.pageSeen') || '[]');
      const list = Array.isArray(seen) ? seen : [];
      if (list.indexOf(page) === -1) list.push(page);
      sessionStorage.setItem('noor.pageSeen', JSON.stringify(list.slice(-30)));
    } catch (e) {
      /* تجاهل */
    }
  }

  function dbTrackBrowserToken() {
    const ua = navigator.userAgent || '';
    if (/SamsungBrowser\//.test(ua)) return 'samsung';
    if (/Edg\//.test(ua)) return 'edge';
    if (/OPR\//.test(ua)) return 'opera';
    if (/Firefox\//.test(ua)) return 'firefox';
    if (/Chrome\//.test(ua)) return 'chrome';
    if (/Safari\//.test(ua)) return 'safari';
    return 'other';
  }

  // إحصاء مجمّع في قاعدة البيانات بلا IP: صفحة + جهاز + متصفح + رمز دولة مخزّن فقط.
  function dbTrackPage(page) {
    if (!navigator.onLine) return;
    const cfg = syncConfig();
    if (!cfg) return;
    try {
      const counted = JSON.parse(sessionStorage.getItem('noor.dbPageHits') || '{}') || {};
      if (counted[page]) return;
      counted[page] = 1;
      sessionStorage.setItem('noor.dbPageHits', JSON.stringify(counted));
    } catch (e) {
      return;
    }
    const info = browserInfo();
    const geo = Store.get('geoCountry', null);
    const country = geo && /^[A-Za-z]{2}$/.test(String(geo.code || '')) ? String(geo.code).toUpperCase() : '';
    fetch(cfg.url + '/rest/v1/rpc/log_page_view', {
      method: 'POST',
      cache: 'no-store',
      keepalive: true,
      headers: {
        apikey: cfg.key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        p_page: page,
        p_device: info.device === 'هاتف' ? 'mobile' : 'desktop',
        p_browser: dbTrackBrowserToken(),
        p_country: country || 'XX'
      })
    }).catch(() => {});
  }

  function trackPageView(page) {
    if (ADMIN_PAGES.indexOf(page) === -1 && page !== 'admin') return;
    notePageSeen(page);
    dbTrackPage(page);
    if (!navigator.onLine) return;
    try {
      const counted = JSON.parse(sessionStorage.getItem('noor.pageHits') || '{}') || {};
      if (counted[page]) return;
      counted[page] = 1;
      sessionStorage.setItem('noor.pageHits', JSON.stringify(counted));
    } catch (e) {
      /* تجاهل */
    }
    counterHit('pages-' + page);
  }

  function initTrack() {
    if (!counterConfig()) return;
    if (!Store.get('firstSeen', 0)) Store.set('firstSeen', Date.now());
    if (!sessionFlag('noor.deviceVisit')) Store.set('deviceVisits', (Number(Store.get('deviceVisits', 0)) || 0) + 1);
    if (!sessionFlag('noor.geoHit')) {
      countryLookup().then((geo) => {
        if (geo && geo.code) counterHit('geo-' + geo.code);
      });
    }
    if (navigator.onLine && !sessionFlag('noor.cityHit')) {
      geoLookup().then((geo) => {
        if (!geo || !geo.code || !geo.city) return;
        const cc = String(geo.code).toUpperCase();
        counterHit('city-' + cc + '-' + cityKeyFor(cc, geo.city, geo.region));
      });
    }
    let done = '';
    try { done = sessionStorage.getItem('noor.trackHit') || ''; } catch (e) { /* تجاهل */ }
    if (done) return;
    try { sessionStorage.setItem('noor.trackHit', '1'); } catch (e) { /* تجاهل */ }
    counterHit('d-' + dayKey());
    counterHit('w-' + weekKey());
    counterHit('m-' + monthKey());
  }

  function browserInfo() {
    const ua = navigator.userAgent || '';
    let browser = 'متصفح غير معروف';
    if (/Edg\//.test(ua)) browser = 'Microsoft Edge';
    else if (/OPR\//.test(ua)) browser = 'Opera';
    else if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Chrome\//.test(ua)) browser = 'Chrome';
    else if (/Safari\//.test(ua)) browser = 'Safari';
    let os = 'غير معروف';
    if (/Windows NT 10/.test(ua)) os = 'Windows 10/11';
    else if (/Windows/.test(ua)) os = 'Windows';
    else if (/Android/.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
    else if (/Mac OS X/.test(ua)) os = 'macOS';
    else if (/Linux/.test(ua)) os = 'Linux';
    const mobile = /Mobi|Android|iPhone/.test(ua);
    return { browser, os, device: mobile ? 'هاتف' : 'كمبيوتر' };
  }

  function countryLookup() {
    const cached = Store.get('geoCountry', null);
    if (cached && cached.at && cached.code && Date.now() - cached.at < 7 * 86400000) return Promise.resolve(cached);
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(null), 5000);
      fetch('https://api.country.is/', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          clearTimeout(timer);
          if (!data || !/^[A-Za-z]{2}$/.test(String(data.country || ''))) return resolve(null);
          const info = { at: Date.now(), code: String(data.country).toUpperCase() };
          Store.set('geoCountry', info);
          resolve(info);
        })
        .catch(() => {
          clearTimeout(timer);
          resolve(null);
        });
    });
  }

  function geoLookup() {
    const cached = Store.get('geoInfo', null);
    if (cached && cached.at && Date.now() - cached.at < 86400000) return Promise.resolve(cached);
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(null), 6000);
      fetch('https://ipwho.is/', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          clearTimeout(timer);
          if (!data || data.success === false) return resolve(null);
          const info = {
            at: Date.now(),
            country: data.country || '',
            code: data.country_code || '',
            region: data.region || '',
            city: data.city || '',
            isp: (data.connection && (data.connection.isp || data.connection.org)) || '',
            tz: (data.timezone && data.timezone.id) || ''
          };
          Store.set('geoInfo', info);
          resolve(info);
        })
        .catch(() => {
          clearTimeout(timer);
          resolve(null);
        });
    });
  }

  function renderAdminDevice() {
    const box = $('#adminDevice');
    if (!box) return;
    const info = browserInfo();
    let pages = [];
    try {
      pages = JSON.parse(sessionStorage.getItem('noor.pageSeen') || '[]') || [];
    } catch (e) {
      pages = [];
    }
    const pageNames = pages.map((p) => ADMIN_PAGE_AR[p] || p).join('، ') || '—';
    const firstSeen = Number(Store.get('firstSeen', 0)) || 0;
    const deviceVisits = Number(Store.get('deviceVisits', 0)) || 0;
    const ref = document.referrer || '';
    const refText = ref ? ref : 'زيارة مباشرة (بدون موقع محيل)';
    const rows = [
      ['المتصفح', info.browser],
      ['نظام التشغيل', info.os],
      ['نوع الجهاز', info.device],
      ['دقة الشاشة', screen.width + ' × ' + screen.height],
      ['لغة المتصفح', navigator.language || '—'],
      ['المنطقة الزمنية', (Intl.DateTimeFormat().resolvedOptions().timeZone || '—')],
      ['المصدر', refText],
      ['صفحات هذه الجلسة', pageNames],
      ['أول زيارة على الجهاز', firstSeen ? formatProfileDate(firstSeen) : '—'],
      ['زيارات هذا الجهاز', arNum(deviceVisits)]
    ];
    const escText = (t) => esc(String(t));
    box.innerHTML = rows
      .map((r) => '<div class="admin-row"><span>' + escText(r[0]) + '</span><strong>' + escText(r[1]) + '</strong></div>')
      .join('');
    const chip = $('#adminDeviceChip');
    if (chip) chip.textContent = info.browser;
    geoLookup().then((geo) => {
      const geoRows = document.createElement('div');
      if (!geo) {
        geoRows.innerHTML = '<p class="panel-hint">تعذر تحديد الموقع الجغرافي الآن — قد يكون مانع الإعلانات يحجب خدمة تحديد الموقع.</p>';
      } else {
        const items = [
          ['الدولة', (geo.city ? geo.city + '، ' : '') + (geo.region ? geo.region + '، ' : '') + geo.country],
          ['مزود الإنترنت', geo.isp || '—']
        ];
        geoRows.innerHTML = items
          .map((r) => '<div class="admin-row"><span>' + escText(r[0]) + '</span><strong>' + escText(r[1]) + '</strong></div>')
          .join('');
      }
      box.appendChild(geoRows);
    });
  }

  function renderAdminPages(values) {
    const holder = $('#adminPageBars');
    if (!holder) return;
    const total = values.reduce((sum, v) => sum + (Number(v) || 0), 0);
    if (!total) {
      holder.innerHTML = '<p class="panel-hint">ستظهر البيانات بعد أول زيارات بعد تفعيل التتبع.</p>';
      return;
    }
    holder.innerHTML = ADMIN_PAGES.map((p, i) => {
      const count = Number(values[i]) || 0;
      const pct = total ? Math.round((count / total) * 100) : 0;
      return (
        '<div class="admin-bar"><span class="admin-bar-label">' + esc(ADMIN_PAGE_AR[p]) + '</span>' +
        '<span class="admin-bar-track"><span style="width:' + Math.max(pct, count ? 3 : 0) + '%"></span></span>' +
        '<span class="admin-bar-value">' + arNum(count) + ' <small>' + arNum(pct) + '٪</small></span></div>'
      );
    }).join('');
  }

  let adminClient = null;
  let adminReady = null;
  let adminRole = null;
  let adminEmail = '';
  let adminSeq = 0;
  let adminBusy = false;

  const ADMIN_ROLE_LABEL = {
    owner: 'مالك الموقع',
    admin: 'مدير',
    editor: 'محرر'
  };

  const ADMIN_AUDIT_LABEL = {
    admin_login: 'دخول لوحة الإدارة',
    role_changed: 'تغيير دور',
    role_revoked: 'إزالة دور',
    owner_bootstrapped: 'تعيين المالك الأول',
    owner_granted: 'رفع مالك إضافي',
    content_saved: 'حفظ مادة محتوى',
    content_deleted: 'حذف مادة محتوى',
    radio_saved: 'حفظ إذاعة',
    radio_deleted: 'حذف إذاعة',
    hadith_category_saved: 'حفظ تصنيف أحاديث',
    hadith_category_deleted: 'حذف تصنيف أحاديث'
  };

  function adminConfig() {
    return syncConfig();
  }

  function adminRpcError(err) {
    const code = String((err && (err.code || err.error_code)) || '');
    const msg = String((err && (err.message || err.details || err.hint)) || '');
    if (code === '42501' || /owner_only|forbidden|permission denied/i.test(msg)) return 'هذا الحساب لا يملك الصلاحية المطلوبة لهذه العملية.';
    if (/last_owner|P0001/i.test(msg)) return 'لا يمكن إزالة آخر مالك للموقع. أضف مالكًا آخر أولًا.';
    if (/user_not_found|P0002/i.test(msg)) return 'لا يوجد حساب مسجّل بهذا البريد. أنشئ الحساب أولًا ثم امنحه الدور.';
    if (/not_found/i.test(msg)) return 'العنصر المطلوب لم يعد موجودًا — حدّث القائمة وحاول مجددًا.';
    if (/duplicate_url/i.test(msg) || code === '23505') return 'رابط البث مضاف بالفعل. عدّل الإذاعة الموجودة أو استخدم رابطًا آخر.';
    if (/invalid_(title|body|section|source|name|url|category|label|keywords)/i.test(msg) || code === '22023') {
      return 'تحقق من الحقول: العنوان والنص (أو الاسم والرابط المباشر https) مطلوبة وضمن الحدود المسموحة.';
    }
    if (/email_required|invalid_role/i.test(msg)) return 'تحقق من البريد والدور المختار.';
    if (/Could not find the function|schema cache|does not exist/i.test(msg)) return 'دوال الإدارة غير مثبّتة في القاعدة — نفّذ نسخة schema.sql v78 أو أحدث.';
    if (/JWT|session|401/i.test(msg)) return 'انتهت جلسة الإدارة — سجّل الدخول من جديد.';
    return 'تعذّر إكمال عملية الإدارة الآن. حاول مرة أخرى.';
  }

  function initAdminClient() {
    if (adminReady) return adminReady;
    const cfg = adminConfig();
    if (!cfg || !hasCloudSdk()) return Promise.resolve(null);
    try {
      adminClient = window.supabase.createClient(cfg.url, cfg.key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          flowType: 'pkce',
          storageKey: 'noor.admin.auth'
        }
      });
    } catch (e) {
      adminClient = null;
      return Promise.resolve(null);
    }
    adminReady = adminClient.auth.getSession()
      .then(() => adminClient)
      .catch(() => adminClient);
    return adminReady;
  }

  async function adminRpc(name, args) {
    await initAdminClient();
    if (!adminClient) throw new Error('admin-off');
    const { data, error } = await adminClient.rpc(name, args || {});
    if (error) throw error;
    return data;
  }

  function adminSetChrome(role) {
    const configured = !!adminConfig();
    const login = $('#adminLogin');
    const content = $('#adminContent');
    const logout = $('#adminLogout');
    const setupNote = $('#adminSetupNote');
    const loginForm = $('#adminLoginForm');
    if (setupNote) setupNote.hidden = configured;
    if (login) login.hidden = !!role;
    if (loginForm) loginForm.hidden = !configured;
    if (content) content.hidden = !role;
    if (logout) logout.hidden = !role;
    const chip = $('#adminRoleChip');
    if (chip) {
      chip.hidden = !role;
      chip.textContent = role ? (ADMIN_ROLE_LABEL[role] || role) : '';
    }
    const account = $('#adminAccountEmail');
    if (account) account.textContent = role ? (adminEmail || '—') : '—';
    const note = $('#adminAccountRoleNote');
    if (note) {
      note.textContent = !role ? '' : role === 'owner'
        ? 'صلاحيات كاملة: إحصاءات، سجل العمليات، ومنح/تعديل/إزالة أدوار admin وeditor.'
        : role === 'admin'
          ? 'صلاحيات إشراف: عرض الإحصاءات وسجل العمليات، بلا تعديل أدوار.'
          : 'صلاحية محرر: عرض الإحصاءات العامة فقط، بلا سجل عمليات أو تعديل أدوار.';
    }
    const staff = $('#adminStaffCard');
    if (staff) staff.hidden = role !== 'owner';
    const audit = $('#adminAuditCard');
    if (audit) audit.hidden = !(role === 'owner' || role === 'admin');
    const contentCard = $('#adminContentCard');
    if (contentCard) contentCard.hidden = !role;
    const canEditMedia = role === 'owner' || role === 'admin';
    const radiosCard = $('#adminRadiosCard');
    if (radiosCard) radiosCard.hidden = !canEditMedia;
    const hadithCatsCard = $('#adminHadithCatsCard');
    if (hadithCatsCard) hadithCatsCard.hidden = !canEditMedia;
  }

  function adminSetState(role, email) {
    adminRole = role || null;
    adminEmail = email || '';
    adminSetChrome(adminRole);
  }

  function adminSetMsg(sel, text) {
    const el = $(sel);
    if (el) el.textContent = text || '';
  }

  function adminFormatDate(value) {
    if (!value) return '—';
    try {
      return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
    } catch (e) {
      return '—';
    }
  }

  function renderAdminStats(stats) {
    const data = stats && typeof stats === 'object' ? stats : {};
    const set = (sel, value) => {
      const el = $(sel);
      if (el) el.textContent = Number.isFinite(Number(value)) ? arNum(Number(value)) : '—';
    };
    set('#adminStatAccounts', data.accounts);
    set('#adminStatAccounts7d', data.accounts_7d);
    set('#adminStatProfiles', data.profiles);
    set('#adminStatProgress', data.progress_rows);
    set('#adminStatStaff', data.staff);
    set('#adminStatOwners', data.owners);
    set('#adminStatAudit', data.audit_events);
    const at = $('#adminServerDataAt');
    if (at) at.textContent = 'آخر قراءة من القاعدة: ' + new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  }

  function renderAdminStaff(rows) {
    const box = $('#adminStaffList');
    if (!box) return;
    const list = Array.isArray(rows) ? rows : [];
    if (!list.length) {
      box.innerHTML = '<p class="panel-hint">لا يوجد طاقم إدارة بعد. امنح أول دور admin أو editor بالبريد.</p>';
      return;
    }
    box.innerHTML = list.map((row) => {
      const role = String(row.role || '');
      const since = adminFormatDate(row.created_at);
      return '<div class="admin-staff-row">' +
        '<div class="admin-staff-main"><strong>' + esc(row.email || '—') + '</strong>' +
        '<small>' + esc(ADMIN_ROLE_LABEL[role] || role) + ' • منذ ' + esc(since) + '</small></div>' +
        '<button class="admin-refresh" type="button" data-admin-remove="' + esc(row.user_id || '') + '" data-admin-email="' + esc(row.email || '') + '">إزالة الدور</button>' +
      '</div>';
    }).join('');
  }

  function renderAdminAudit(rows) {
    const box = $('#adminAuditList');
    if (!box) return;
    const list = Array.isArray(rows) ? rows : [];
    if (!list.length) {
      box.innerHTML = '<p class="panel-hint">لا توجد عمليات إدارية مسجّلة بعد.</p>';
      return;
    }
    box.innerHTML = list.map((row) => {
      const action = ADMIN_AUDIT_LABEL[row.action] || row.action || 'عملية';
      let detail = '';
      if (row.details && typeof row.details === 'object') {
        if (row.action === 'role_changed') {
          detail = (row.details.email || '') + ' — من ' + (ADMIN_ROLE_LABEL[row.details.from] || row.details.from || 'بدون دور') + ' إلى ' + (ADMIN_ROLE_LABEL[row.details.to] || row.details.to || '—');
        } else if (row.action === 'role_revoked') {
          detail = (row.details.email || '') + ' — كان ' + (ADMIN_ROLE_LABEL[row.details.from] || row.details.from || '—');
        }
      }
      return '<div class="admin-audit-row">' +
        '<span class="admin-audit-dot" aria-hidden="true"></span>' +
        '<div><strong>' + esc(action) + '</strong>' +
        '<small>' + esc(row.actor_email || 'حساب محذوف') + ' • ' + esc(adminFormatDate(row.created_at)) + '</small>' +
        (detail ? '<p>' + esc(detail) + '</p>' : '') + '</div></div>';
    }).join('');
  }

  async function adminLoadStats() {
    if (!adminRole) return;
    adminSetMsg('#adminStatsError', '');
    try {
      const stats = await adminRpc('admin_stats');
      renderAdminStats(stats);
    } catch (err) {
      adminSetMsg('#adminStatsError', adminRpcError(err));
    }
  }

  async function adminLoadStaff() {
    if (adminRole !== 'owner') return;
    adminSetMsg('#adminStaffMsg', '');
    try {
      const rows = await adminRpc('admin_list_staff');
      renderAdminStaff(rows);
    } catch (err) {
      adminSetMsg('#adminStaffMsg', adminRpcError(err));
    }
  }

  async function adminLoadAudit() {
    if (!(adminRole === 'owner' || adminRole === 'admin')) return;
    adminSetMsg('#adminAuditMsg', '');
    try {
      const rows = await adminRpc('admin_list_audit', { p_limit: 50 });
      renderAdminAudit(rows);
    } catch (err) {
      adminSetMsg('#adminAuditMsg', adminRpcError(err));
    }
  }

  async function adminLogLogin(emailValue) {
    try {
      const key = 'noor.adminLoginLogged.' + String(emailValue || '').toLowerCase();
      if (sessionStorage.getItem(key) === '1') return;
      await adminRpc('admin_log_login');
      sessionStorage.setItem(key, '1');
    } catch (e) { /* لا نمنع الدخول بسبب تعذر التسجيل */ }
  }

  async function adminRenderContent(forceGeo) {
    if (!adminRole) return;
    adminSetChrome(adminRole);
    const updated = $('#adminUpdated');
    if (updated) updated.textContent = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    adminLoadStats();
    adminLoadStaff();
    adminLoadAudit();
    adminLoadAdminTools();
    renderAdminVisitorStats(forceGeo);
  }

  async function adminResume(seq) {
    const client = await initAdminClient();
    if (!client || seq !== adminSeq) return;
    const { data } = await client.auth.getSession();
    const session = data && data.session;
    if (!session) {
      adminSetState(null, '');
      const err = $('#adminLoginError');
      if (err) err.textContent = '';
      const email = $('#adminEmail');
      if (email && state.page === 'admin') setTimeout(() => email.focus(), 80);
      return;
    }
    try {
      const role = await adminRpc('my_admin_role');
      if (seq !== adminSeq) return;
      if (!role) {
        await client.auth.signOut().catch(() => {});
        adminSetState(null, '');
        adminSetMsg('#adminLoginError', 'هذا الحساب مسجّل لكنه ليس ضمن طاقم الإدارة. اطلب من المالك منحه دور admin أو editor.');
        return;
      }
      adminSetState(role, session.user.email || '');
      await adminLogLogin(session.user.email);
      await adminRenderContent(false);
    } catch (err) {
      adminSetState(null, '');
      adminSetMsg('#adminLoginError', adminRpcError(err));
    }
  }

  function renderAdmin(forceGeo) {
    const seq = ++adminSeq;
    if (!adminConfig()) {
      adminSetState(null, '');
      adminSetMsg('#adminLoginError', '');
      return;
    }
    if (adminRole) {
      adminRenderContent(forceGeo);
      return;
    }
    adminSetChrome(null);
    adminSetMsg('#adminLoginError', '');
    adminResume(seq).catch((err) => {
      adminSetState(null, '');
      adminSetMsg('#adminLoginError', adminRpcError(err));
    });
  }

  const ADMIN_DB_DEVICE_AR = { mobile: 'هاتف', desktop: 'كمبيوتر', tablet: 'لوحي', unknown: 'غير معروف' };
  const ADMIN_DB_BROWSER_AR = { chrome: 'Chrome', safari: 'Safari', firefox: 'Firefox', edge: 'Edge', opera: 'Opera', samsung: 'Samsung Internet', other: 'أخرى' };

  function adminDbSummaryEl() {
    let el = $('#adminDbSummary');
    if (el) return el;
    const stats = $('#adminStats');
    if (!stats || !stats.parentNode) return null;
    el = document.createElement('p');
    el.className = 'panel-hint';
    el.id = 'adminDbSummary';
    el.hidden = true;
    stats.parentNode.insertBefore(el, stats.nextSibling);
    return el;
  }

  function renderAdminDbAnalytics(data, useTotals) {
    if (!data || typeof data !== 'object') return;
    const top = (rows, labelKey, labels) => (Array.isArray(rows) ? rows : [])
      .slice(0, 3)
      .map((r) => (labels[String(r[labelKey] || '')] || String(r[labelKey] || '—')) + ' ' + arNum(Number(r.views) || 0))
      .join('، ');
    const parts = [];
    const dev = top(data.devices, 'device', ADMIN_DB_DEVICE_AR);
    const br = top(data.browsers, 'browser', ADMIN_DB_BROWSER_AR);
    const co = (Array.isArray(data.countries) ? data.countries : [])
      .slice(0, 3)
      .map((r) => adminCountryName(String(r.country || '')) + ' ' + arNum(Number(r.views) || 0))
      .join('، ');
    if (dev) parts.push('الأجهزة: ' + dev);
    if (br) parts.push('المتصفحات: ' + br);
    if (co) parts.push('الدول: ' + co);
    const summary = adminDbSummaryEl();
    if (summary) {
      summary.hidden = !parts.length;
      summary.textContent = parts.length
        ? 'من قاعدة البيانات (مجمّع، بلا هوية، آخر ' + arNum(Number(data.days) || 30) + ' يومًا): ' + parts.join(' — ') + '.'
        : '';
    }
    if (!useTotals) return;
    const set = (sel, value) => {
      const el = $(sel);
      if (el) el.textContent = Number.isFinite(Number(value)) ? arNum(Number(value)) : '—';
    };
    set('#statTotal', data.total);
    set('#statToday', data.today);
    set('#statWeek', data.week);
    set('#statMonth', data.month);
    if (Array.isArray(data.pages)) {
      const map = {};
      data.pages.forEach((p) => { map[String(p.page || '')] = Number(p.views) || 0; });
      renderAdminPages(ADMIN_PAGES.map((p) => map[p] || 0));
    }
  }

  // بديل حقيقي عند تعطل عدّاد Abacus: دول الزوار من analytics_daily (مجمّعة، بلا هوية).
  function renderAdminDbCountries() {
    const holder = $('#adminCountryBars');
    if (!holder || !adminDbLast) return false;
    const rows = (Array.isArray(adminDbLast.countries) ? adminDbLast.countries : [])
      .map((r) => ({ code: String(r.country || 'XX'), n: Number(r.views) || 0 }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n);
    const total = rows.reduce((sum, x) => sum + x.n, 0);
    if (!total) return false;
    holder.dataset.open = '';
    const summary = $('#adminGeoSummary');
    if (summary) {
      const top = rows[0];
      const topPct = Math.round((top.n / total) * 100);
      summary.innerHTML =
        '<strong>' + arNum(rows.length) + '</strong> دولة ظهرت منها زيارات • ' +
        'الأكثر: <strong>' + flagEmoji(top.code) + ' ' + esc(adminCountryName(top.code)) + '</strong> ' +
        '(' + arNum(top.n) + ' زيارة، ' + arNum(topPct) + '٪) • ' +
        'إجمالي الزيارات: <strong>' + arNum(total) + '</strong>';
      summary.hidden = false;
    }
    holder.innerHTML = rows.slice(0, 12).map((x) => {
      const pct = Math.round((x.n / total) * 100);
      return (
        '<div class="admin-bar"><span class="admin-bar-label">' + flagEmoji(x.code) + ' ' + esc(adminCountryName(x.code)) + '</span>' +
        '<span class="admin-bar-track"><span style="width:' + Math.max(pct, 3) + '%"></span></span>' +
        '<span class="admin-bar-value">' + arNum(x.n) + ' <small>' + arNum(pct) + '٪</small></span></div>'
      );
    }).join('');
    setGeoScanNote('تعذر الاتصال بعدّاد الزوار الآن — تُعرض الدول من قاعدة البيانات (مجمّعة، آخر ٣٠ يومًا).');
    return true;
  }

  async function adminLoadDbAnalytics(useTotals) {
    if (!adminRole) return false;
    try {
      const data = await adminRpc('admin_analytics_overview', { p_days: 30 });
      adminDbLast = data;
      renderAdminDbAnalytics(data, useTotals);
      return true;
    } catch (e) {
      return false;
    }
  }

  function renderAdminVisitorStats(forceGeo) {
    const cfg = counterConfig();
    const updated = $('#adminUpdated');
    if (updated) updated.textContent = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    renderAdminDevice();
    renderAdminCountries(forceGeo);
    const serverNote = $('#adminServerNote');
    if (serverNote) {
      const cf = typeof NOOR_CONFIG.cloudflareAnalyticsToken === 'string' ? NOOR_CONFIG.cloudflareAnalyticsToken.trim() : '';
      const ga = typeof NOOR_CONFIG.analyticsId === 'string' ? NOOR_CONFIG.analyticsId.trim() : '';
      serverNote.textContent = cf || ga
        ? 'حالة الربط: مفعّل' + (cf ? ' — Cloudflare Web Analytics' : '') + (ga ? ' — Google Analytics 4' : '') + '. الافتتاح من أزرار اللوحة أعلاه.'
        : 'حالة الربط: غير مفعّل بعد.';
    }
    if (!cfg) {
      adminLoadDbAnalytics(true).then((ok) => {
        if (ok) return;
        const box = $('#adminStats');
        if (box) box.innerHTML = '<p class="panel-hint">عدّاد الزوار متوقف في الإعدادات، ولا تتوفر إحصاءات قاعدة بيانات بعد.</p>';
      });
      return;
    }
    adminLoadDbAnalytics(false);
    let abacusAlive = true;
    const setStat = (sel, value) => {
      const el = $(sel);
      if (el) el.textContent = Number.isFinite(value) ? arNum(value) : '—';
    };
    Promise.all([
      counterGet(cfg.key),
      counterGet('d-' + dayKey()),
      counterGet('w-' + weekKey()),
      counterGet('m-' + monthKey())
    ]).then((vals) => {
      if (vals.some((v) => v !== null && Number.isFinite(Number(v)))) {
        setStat('#statTotal', vals[0]);
        setStat('#statToday', vals[1]);
        setStat('#statWeek', vals[2]);
        setStat('#statMonth', vals[3]);
        return;
      }
      // تعطل عدّاد الزوار: أرقام مجمّعة حقيقية من قاعدة البيانات بدل «—».
      abacusAlive = false;
      adminGeoSeq += 1;
      adminLoadDbAnalytics(true).then((ok) => {
        if (!ok) return;
        renderAdminDbCountries();
      });
    });
    Promise.all(ADMIN_PAGES.map((p) => counterGet('pages-' + p))).then((vals) => {
      if (!abacusAlive) return;
      if (vals.every((v) => v === null || !Number.isFinite(Number(v)))) {
        adminLoadDbAnalytics(true);
        return;
      }
      renderAdminPages(vals.map((v) => Number(v) || 0));
    });
  }

  /* ------------------------- أدوات إدارة المحتوى والإذاعات والتصنيفات (v83) ------------------------- */

  const ADMIN_EDIT = { content: [], radios: [], hadithCats: [] };

  function adminCancelBtn(sel, on) {
    const btn = $(sel);
    if (btn) btn.hidden = !on;
  }

  function renderAdminContentRows(rows) {
    ADMIN_EDIT.content = Array.isArray(rows) ? rows : [];
    const box = $('#adminContentList');
    if (!box) return;
    if (!ADMIN_EDIT.content.length) {
      box.innerHTML = '<p class="panel-hint">لا توجد مواد بعد. أضف أول مادة بمصدرها من النموذج أعلاه.</p>';
      return;
    }
    box.innerHTML = ADMIN_EDIT.content.map((row) =>
      '<div class="admin-staff-row">' +
        '<div class="admin-staff-main"><strong>' + esc(row.title) + '</strong>' +
        '<small>' + esc(CONTENT_SECTIONS[row.section] || row.section) + ' • ' + (row.published ? 'منشور' : 'مسودة') + ' • ترتيب ' + esc(String(row.sort_order)) +
        (row.source ? ' • المصدر: ' + esc(row.source) : '') + '</small></div>' +
        '<span class="admin-row-actions">' +
          '<button class="admin-refresh" type="button" data-admin-edit-content="' + esc(String(row.id)) + '">تعديل</button>' +
          '<button class="admin-refresh" type="button" data-admin-del-content="' + esc(String(row.id)) + '">حذف</button>' +
        '</span>' +
      '</div>'
    ).join('');
  }

  function renderAdminRadioRows(rows) {
    ADMIN_EDIT.radios = Array.isArray(rows) ? rows : [];
    const box = $('#adminRadioList');
    if (!box) return;
    if (!ADMIN_EDIT.radios.length) {
      box.innerHTML = '<p class="panel-hint">لا توجد إذاعات مضافة من الإدارة بعد. الإذاعات الأصلية في ملف البيانات تعمل كالمعتاد (152 إذاعة).</p>';
      return;
    }
    box.innerHTML = ADMIN_EDIT.radios.map((row) =>
      '<div class="admin-staff-row">' +
        '<div class="admin-staff-main"><strong>' + esc(row.name) + '</strong>' +
        '<small dir="ltr">' + esc(row.url) + '</small>' +
        '<small>' + (row.enabled ? 'مفعّلة' : 'موقوفة') + (row.category ? ' • ' + esc(row.category) : '') + ' • ترتيب ' + esc(String(row.sort_order)) + '</small></div>' +
        '<span class="admin-row-actions">' +
          '<button class="admin-refresh" type="button" data-admin-edit-radio="' + esc(String(row.id)) + '">تعديل</button>' +
          '<button class="admin-refresh" type="button" data-admin-del-radio="' + esc(String(row.id)) + '">حذف</button>' +
        '</span>' +
      '</div>'
    ).join('');
  }

  function renderAdminHadithCatRows(rows) {
    ADMIN_EDIT.hadithCats = Array.isArray(rows) ? rows : [];
    const box = $('#adminHadithCatList');
    if (!box) return;
    if (!ADMIN_EDIT.hadithCats.length) {
      box.innerHTML = '<p class="panel-hint">لا توجد تصنيفات مضافة بعد. التصنيفات الموضوعية الأصلية تعمل من فهرس الموقع.</p>';
      return;
    }
    box.innerHTML = ADMIN_EDIT.hadithCats.map((row) =>
      '<div class="admin-staff-row">' +
        '<div class="admin-staff-main"><strong>' + esc(row.label) + '</strong>' +
        '<small>بحث: ' + esc(row.keywords) + ' • ' + (row.enabled ? 'مفعّل' : 'موقوف') + ' • ترتيب ' + esc(String(row.sort_order)) + '</small></div>' +
        '<span class="admin-row-actions">' +
          '<button class="admin-refresh" type="button" data-admin-edit-hcat="' + esc(String(row.id)) + '">تعديل</button>' +
          '<button class="admin-refresh" type="button" data-admin-del-hcat="' + esc(String(row.id)) + '">حذف</button>' +
        '</span>' +
      '</div>'
    ).join('');
  }

  async function adminLoadContentRows() {
    if (!adminRole) return;
    try { renderAdminContentRows(await adminRpc('admin_content_list')); }
    catch (err) { adminSetMsg('#adminContentMsg', adminRpcError(err)); }
  }

  async function adminLoadRadioRows() {
    if (!(adminRole === 'owner' || adminRole === 'admin')) return;
    try { renderAdminRadioRows(await adminRpc('admin_radio_list')); }
    catch (err) { adminSetMsg('#adminRadioMsg', adminRpcError(err)); }
  }

  async function adminLoadHadithCatRows() {
    if (!(adminRole === 'owner' || adminRole === 'admin')) return;
    try { renderAdminHadithCatRows(await adminRpc('admin_hadith_category_list')); }
    catch (err) { adminSetMsg('#adminHadithCatMsg', adminRpcError(err)); }
  }

  function adminLoadAdminTools() {
    adminLoadContentRows();
    adminLoadRadioRows();
    adminLoadHadithCatRows();
  }

  function adminResetContentForm() {
    const set = (sel, val) => { const el = $(sel); if (el) el.value = val; };
    set('#adminContentId', '');
    set('#adminContentTitle', '');
    set('#adminContentBody', '');
    set('#adminContentSource', '');
    set('#adminContentSort', '0');
    const pub = $('#adminContentPublished'); if (pub) pub.checked = true;
    adminCancelBtn('#adminContentCancel', false);
  }

  function adminResetRadioForm() {
    const set = (sel, val) => { const el = $(sel); if (el) el.value = val; };
    set('#adminRadioId', '');
    set('#adminRadioName', '');
    set('#adminRadioUrl', '');
    set('#adminRadioCategory', '');
    set('#adminRadioSort', '0');
    const en = $('#adminRadioEnabled'); if (en) en.checked = true;
    adminCancelBtn('#adminRadioCancel', false);
  }

  function adminResetHadithCatForm() {
    const set = (sel, val) => { const el = $(sel); if (el) el.value = val; };
    set('#adminHadithCatId', '');
    set('#adminHadithCatLabel', '');
    set('#adminHadithCatKeywords', '');
    set('#adminHadithCatSort', '0');
    const en = $('#adminHadithCatEnabled'); if (en) en.checked = true;
    adminCancelBtn('#adminHadithCatCancel', false);
  }

  async function adminAfterToolChange(loader, isRadioLike) {
    if (isRadioLike) {
      resetAdminExtras();
      loadAdminExtras();
    } else {
      resetAdminExtras();
      loadAdminExtras();
    }
    await loader();
    await adminLoadAudit();
    await adminLoadStats();
  }

  function initAdminTools() {
    const contentForm = $('#adminContentForm');
    if (contentForm) {
      contentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!adminRole || adminBusy) return;
        adminSetMsg('#adminContentMsg', '');
        const rawId = String(($('#adminContentId') || {}).value || '').trim();
        const payload = {
          p_id: rawId ? Number(rawId) : null,
          p_section: String(($('#adminContentSection') || {}).value || 'fiqh'),
          p_title: String(($('#adminContentTitle') || {}).value || '').trim(),
          p_body: String(($('#adminContentBody') || {}).value || '').trim(),
          p_source: String(($('#adminContentSource') || {}).value || '').trim(),
          p_sort_order: Number(($('#adminContentSort') || {}).value || 0) || 0,
          p_published: !!($('#adminContentPublished') || {}).checked
        };
        if (payload.p_title.length < 2) { adminSetMsg('#adminContentMsg', 'أدخل عنوانًا واضحًا للمادة.'); return; }
        if (payload.p_body.length < 2) { adminSetMsg('#adminContentMsg', 'أدخل نص المادة.'); return; }
        const submit = contentForm.querySelector('button[type="submit"]');
        adminBusy = true;
        if (submit) submit.disabled = true;
        try {
          await adminRpc('admin_content_save', payload);
          adminResetContentForm();
          toast(payload.p_id ? 'تم تحديث المادة' : 'تمت إضافة المادة');
          await adminAfterToolChange(adminLoadContentRows, false);
        } catch (err) {
          adminSetMsg('#adminContentMsg', adminRpcError(err));
        } finally {
          adminBusy = false;
          if (submit) submit.disabled = false;
        }
      });
    }
    const contentCancel = $('#adminContentCancel');
    if (contentCancel) contentCancel.addEventListener('click', adminResetContentForm);
    const contentList = $('#adminContentList');
    if (contentList) {
      contentList.addEventListener('click', async (e) => {
        if (!adminRole || adminBusy) return;
        const edit = e.target.closest('[data-admin-edit-content]');
        if (edit) {
          const row = ADMIN_EDIT.content.find((r) => String(r.id) === edit.getAttribute('data-admin-edit-content'));
          if (!row) return;
          const set = (sel, val) => { const el = $(sel); if (el) el.value = val; };
          set('#adminContentId', String(row.id));
          set('#adminContentSection', row.section);
          set('#adminContentTitle', row.title || '');
          set('#adminContentBody', row.body || '');
          set('#adminContentSource', row.source || '');
          set('#adminContentSort', String(row.sort_order || 0));
          const pub = $('#adminContentPublished'); if (pub) pub.checked = !!row.published;
          adminCancelBtn('#adminContentCancel', true);
          adminSetMsg('#adminContentMsg', '');
          const t = $('#adminContentTitle'); if (t) t.focus();
          return;
        }
        const del = e.target.closest('[data-admin-del-content]');
        if (!del) return;
        const row = ADMIN_EDIT.content.find((r) => String(r.id) === del.getAttribute('data-admin-del-content'));
        if (!row || !window.confirm('حذف مادة «' + row.title + '» نهائيًا؟')) return;
        adminBusy = true;
        del.disabled = true;
        try {
          await adminRpc('admin_content_delete', { p_id: Number(row.id) });
          toast('تم حذف المادة');
          if (String(($('#adminContentId') || {}).value || '') === String(row.id)) adminResetContentForm();
          await adminAfterToolChange(adminLoadContentRows, false);
        } catch (err) {
          adminSetMsg('#adminContentMsg', adminRpcError(err));
        } finally {
          adminBusy = false;
          del.disabled = false;
        }
      });
    }

    const radioForm = $('#adminRadioForm');
    if (radioForm) {
      radioForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!(adminRole === 'owner' || adminRole === 'admin') || adminBusy) return;
        adminSetMsg('#adminRadioMsg', '');
        const rawId = String(($('#adminRadioId') || {}).value || '').trim();
        const payload = {
          p_id: rawId ? Number(rawId) : null,
          p_name: String(($('#adminRadioName') || {}).value || '').trim(),
          p_url: String(($('#adminRadioUrl') || {}).value || '').trim(),
          p_category: String(($('#adminRadioCategory') || {}).value || '').trim(),
          p_sort_order: Number(($('#adminRadioSort') || {}).value || 0) || 0,
          p_enabled: !!($('#adminRadioEnabled') || {}).checked
        };
        if (payload.p_name.length < 2) { adminSetMsg('#adminRadioMsg', 'أدخل اسم الإذاعة.'); return; }
        if (!/^https:\/\/\S+$/i.test(payload.p_url)) { adminSetMsg('#adminRadioMsg', 'أدخل رابط بث مباشرًا يبدأ بـ https://'); return; }
        const submit = radioForm.querySelector('button[type="submit"]');
        adminBusy = true;
        if (submit) submit.disabled = true;
        try {
          await adminRpc('admin_radio_save', payload);
          adminResetRadioForm();
          toast(payload.p_id ? 'تم تحديث الإذاعة' : 'تمت إضافة الإذاعة');
          await adminAfterToolChange(adminLoadRadioRows, true);
        } catch (err) {
          adminSetMsg('#adminRadioMsg', adminRpcError(err));
        } finally {
          adminBusy = false;
          if (submit) submit.disabled = false;
        }
      });
    }
    const radioCancel = $('#adminRadioCancel');
    if (radioCancel) radioCancel.addEventListener('click', adminResetRadioForm);
    const radioList = $('#adminRadioList');
    if (radioList) {
      radioList.addEventListener('click', async (e) => {
        if (!(adminRole === 'owner' || adminRole === 'admin') || adminBusy) return;
        const edit = e.target.closest('[data-admin-edit-radio]');
        if (edit) {
          const row = ADMIN_EDIT.radios.find((r) => String(r.id) === edit.getAttribute('data-admin-edit-radio'));
          if (!row) return;
          const set = (sel, val) => { const el = $(sel); if (el) el.value = val; };
          set('#adminRadioId', String(row.id));
          set('#adminRadioName', row.name || '');
          set('#adminRadioUrl', row.url || '');
          set('#adminRadioCategory', row.category || '');
          set('#adminRadioSort', String(row.sort_order || 0));
          const en = $('#adminRadioEnabled'); if (en) en.checked = !!row.enabled;
          adminCancelBtn('#adminRadioCancel', true);
          adminSetMsg('#adminRadioMsg', '');
          const n = $('#adminRadioName'); if (n) n.focus();
          return;
        }
        const del = e.target.closest('[data-admin-del-radio]');
        if (!del) return;
        const row = ADMIN_EDIT.radios.find((r) => String(r.id) === del.getAttribute('data-admin-del-radio'));
        if (!row || !window.confirm('حذف إذاعة «' + row.name + '»؟')) return;
        adminBusy = true;
        del.disabled = true;
        try {
          await adminRpc('admin_radio_delete', { p_id: Number(row.id) });
          toast('تم حذف الإذاعة');
          if (String(($('#adminRadioId') || {}).value || '') === String(row.id)) adminResetRadioForm();
          await adminAfterToolChange(adminLoadRadioRows, true);
        } catch (err) {
          adminSetMsg('#adminRadioMsg', adminRpcError(err));
        } finally {
          adminBusy = false;
          del.disabled = false;
        }
      });
    }

    const hcatForm = $('#adminHadithCatForm');
    if (hcatForm) {
      hcatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!(adminRole === 'owner' || adminRole === 'admin') || adminBusy) return;
        adminSetMsg('#adminHadithCatMsg', '');
        const rawId = String(($('#adminHadithCatId') || {}).value || '').trim();
        const payload = {
          p_id: rawId ? Number(rawId) : null,
          p_label: String(($('#adminHadithCatLabel') || {}).value || '').trim(),
          p_keywords: String(($('#adminHadithCatKeywords') || {}).value || '').trim(),
          p_sort_order: Number(($('#adminHadithCatSort') || {}).value || 0) || 0,
          p_enabled: !!($('#adminHadithCatEnabled') || {}).checked
        };
        if (payload.p_label.length < 2) { adminSetMsg('#adminHadithCatMsg', 'أدخل اسم التصنيف.'); return; }
        if (payload.p_keywords.length < 2) { adminSetMsg('#adminHadithCatMsg', 'أدخل كلمات البحث المفتاحية.'); return; }
        const submit = hcatForm.querySelector('button[type="submit"]');
        adminBusy = true;
        if (submit) submit.disabled = true;
        try {
          await adminRpc('admin_hadith_category_save', payload);
          adminResetHadithCatForm();
          toast(payload.p_id ? 'تم تحديث التصنيف' : 'تمت إضافة التصنيف');
          await adminAfterToolChange(adminLoadHadithCatRows, true);
        } catch (err) {
          adminSetMsg('#adminHadithCatMsg', adminRpcError(err));
        } finally {
          adminBusy = false;
          if (submit) submit.disabled = false;
        }
      });
    }
    const hcatCancel = $('#adminHadithCatCancel');
    if (hcatCancel) hcatCancel.addEventListener('click', adminResetHadithCatForm);
    const hcatList = $('#adminHadithCatList');
    if (hcatList) {
      hcatList.addEventListener('click', async (e) => {
        if (!(adminRole === 'owner' || adminRole === 'admin') || adminBusy) return;
        const edit = e.target.closest('[data-admin-edit-hcat]');
        if (edit) {
          const row = ADMIN_EDIT.hadithCats.find((r) => String(r.id) === edit.getAttribute('data-admin-edit-hcat'));
          if (!row) return;
          const set = (sel, val) => { const el = $(sel); if (el) el.value = val; };
          set('#adminHadithCatId', String(row.id));
          set('#adminHadithCatLabel', row.label || '');
          set('#adminHadithCatKeywords', row.keywords || '');
          set('#adminHadithCatSort', String(row.sort_order || 0));
          const en = $('#adminHadithCatEnabled'); if (en) en.checked = !!row.enabled;
          adminCancelBtn('#adminHadithCatCancel', true);
          adminSetMsg('#adminHadithCatMsg', '');
          const l = $('#adminHadithCatLabel'); if (l) l.focus();
          return;
        }
        const del = e.target.closest('[data-admin-del-hcat]');
        if (!del) return;
        const row = ADMIN_EDIT.hadithCats.find((r) => String(r.id) === del.getAttribute('data-admin-del-hcat'));
        if (!row || !window.confirm('حذف تصنيف «' + row.label + '»؟')) return;
        adminBusy = true;
        del.disabled = true;
        try {
          await adminRpc('admin_hadith_category_delete', { p_id: Number(row.id) });
          toast('تم حذف التصنيف');
          if (String(($('#adminHadithCatId') || {}).value || '') === String(row.id)) adminResetHadithCatForm();
          await adminAfterToolChange(adminLoadHadithCatRows, true);
        } catch (err) {
          adminSetMsg('#adminHadithCatMsg', adminRpcError(err));
        } finally {
          adminBusy = false;
          del.disabled = false;
        }
      });
    }
  }

  function initAdminPanel() {
    const btn = $('#adminRefresh');
    if (btn) btn.addEventListener('click', () => {
      renderAdmin(true);
      toast('جارٍ تحديث الإحصاءات من الشبكة');
    });
    const form = $('#adminLoginForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (adminBusy) return;
        adminSetMsg('#adminLoginError', '');
        const emailEl = $('#adminEmail');
        const passEl = $('#adminPass');
        const email = String((emailEl && emailEl.value) || '').trim();
        const pass = String((passEl && passEl.value) || '');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          adminSetMsg('#adminLoginError', 'أدخل بريد حساب الإدارة.');
          if (emailEl) emailEl.focus();
          return;
        }
        if (!pass) {
          adminSetMsg('#adminLoginError', 'أدخل كلمة المرور.');
          if (passEl) passEl.focus();
          return;
        }
        const submit = form.querySelector('button[type="submit"]');
        adminBusy = true;
        if (submit) submit.disabled = true;
        try {
          const client = await initAdminClient();
          if (!client) throw new Error('admin-off');
          const { data, error } = await client.auth.signInWithPassword({ email: email, password: pass });
          if (error) throw error;
          const role = await adminRpc('my_admin_role');
          if (!role) {
            await client.auth.signOut().catch(() => {});
            throw new Error('forbidden');
          }
          if (passEl) passEl.value = '';
          adminSetState(role, (data && data.user && data.user.email) || email);
          await adminLogLogin(email);
          await adminRenderContent(false);
          toast('مرحبًا بك في لوحة الإدارة');
        } catch (err) {
          if (passEl) passEl.value = '';
          adminSetMsg('#adminLoginError', adminRpcError(err));
        } finally {
          adminBusy = false;
          if (submit) submit.disabled = false;
        }
      });
    }

    const useSession = $('#adminUseSession');
    if (useSession) useSession.addEventListener('click', () => renderAdmin(false));

    const out = $('#adminLogout');
    if (out) {
      out.addEventListener('click', async () => {
        adminBusy = true;
        try {
          if (adminClient) await adminClient.auth.signOut().catch(() => {});
        } finally {
          adminBusy = false;
          closeAdminCities();
          adminSetState(null, '');
          const formEl = $('#adminLoginForm');
          const passEl = $('#adminPass');
          if (formEl) formEl.reset();
          if (passEl) passEl.value = '';
          renderAdmin();
          toast('تم قفل لوحة الإدارة');
        }
      });
    }

    const staffForm = $('#adminStaffForm');
    if (staffForm) {
      staffForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (adminRole !== 'owner' || adminBusy) return;
        adminSetMsg('#adminStaffMsg', '');
        const email = String(($('#adminStaffEmail') || {}).value || '').trim();
        const role = String(($('#adminStaffRole') || {}).value || 'editor');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          adminSetMsg('#adminStaffMsg', 'أدخل بريد الحساب المسجّل.');
          return;
        }
        const submit = staffForm.querySelector('button[type="submit"]');
        adminBusy = true;
        if (submit) submit.disabled = true;
        try {
          await adminRpc('admin_set_role', { p_email: email, p_role: role });
          staffForm.reset();
          toast('تم حفظ الدور');
          await adminLoadStaff();
          await adminLoadAudit();
          await adminLoadStats();
        } catch (err) {
          adminSetMsg('#adminStaffMsg', adminRpcError(err));
        } finally {
          adminBusy = false;
          if (submit) submit.disabled = false;
        }
      });
    }

    const staffList = $('#adminStaffList');
    if (staffList) {
      staffList.addEventListener('click', async (e) => {
        const remove = e.target.closest('[data-admin-remove]');
        if (!remove || adminRole !== 'owner' || adminBusy) return;
        const id = remove.getAttribute('data-admin-remove');
        const email = remove.getAttribute('data-admin-email') || '';
        if (!id || !window.confirm('إزالة دور «' + email + '»؟ سيفقد الوصول إلى لوحة الإدارة فورًا.')) return;
        adminBusy = true;
        remove.disabled = true;
        try {
          await adminRpc('admin_remove_role', { p_user_id: id });
          toast('تم إزالة الدور');
          await adminLoadStaff();
          await adminLoadAudit();
          await adminLoadStats();
        } catch (err) {
          adminSetMsg('#adminStaffMsg', adminRpcError(err));
        } finally {
          adminBusy = false;
          remove.disabled = false;
        }
      });
    }

    const auditRefresh = $('#adminAuditRefresh');
    if (auditRefresh) auditRefresh.addEventListener('click', () => {
      adminLoadAudit();
      toast('جارٍ تحديث سجل العمليات');
    });

    const countryBars = $('#adminCountryBars');
    if (countryBars) {
      countryBars.addEventListener('click', (e) => {
        const btn2 = e.target.closest('.admin-bar-btn');
        if (!btn2 || !btn2.dataset.cc) return;
        openAdminCities(btn2.dataset.cc, btn2.dataset.name || adminCountryName(btn2.dataset.cc));
      });
    }
    const cityClose = $('#adminCityClose');
    if (cityClose) cityClose.addEventListener('click', closeAdminCities);
  }

  /* ------------------------- إحصاءات جوجل (اختياري) ------------------------- */

  function initAnalytics() {
    const cf = typeof NOOR_CONFIG.cloudflareAnalyticsToken === 'string' ? NOOR_CONFIG.cloudflareAnalyticsToken.trim() : '';
    if (cf) {
      const beacon = document.createElement('script');
      beacon.defer = true;
      beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
      beacon.setAttribute('data-cf-beacon', JSON.stringify({ token: cf }));
      document.head.appendChild(beacon);
    }
    const id = typeof NOOR_CONFIG.analyticsId === 'string' ? NOOR_CONFIG.analyticsId.trim() : '';
    if (!/^G-[A-Z0-9]{4,}$/i.test(id)) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { send_page_view: false });
    const sendPageView = () => {
      window.gtag('event', 'page_view', {
        page_title: document.title,
        page_location: location.href,
        page_path: location.pathname + location.search + location.hash
      });
    };
    sendPageView();
    window.addEventListener('hashchange', () => setTimeout(sendPageView, 0));
  }

  /* ------------------------- الرئيسية والإقلاع ------------------------- */

  function initHome() {
    const fill = (sel, value) => {
      const el = $(sel);
      if (el) el.textContent = arNum(value);
    };
    fill('#statStationsHero', STATIONS.length);
    fill('#statStations', STATIONS.length);
    fill('#statSurahs', SURAH_META.length);
    fill('#statReciters', new Set(RECITERS.map((r) => r.reader || r.name)).size);
    fill('#statCities', CITIES.length);
    fill('#radioCount', STATIONS.length);

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    const start = new Date(new Date().getFullYear(), 0, 0);
    const dayIndex = Math.floor((Date.now() - start.getTime()) / 86400000);

    if (AYAHS.length) {
      const ayah = AYAHS[dayIndex % AYAHS.length];
      const text = $('#homeAyahText');
      const ref = $('#homeAyahRef');
      if (text) text.textContent = '﴿ ' + ayah.text + ' ﴾';
      if (ref) ref.textContent = ayah.ref;
      const btn = $('#homeAyahBtn');
      if (btn) {
        btn.addEventListener('click', () => {
          location.hash = '#quran';
          selectSurah(ayah.s, { scroll: false });
        });
      }
    }

    if (DUAS.length) {
      const dua = DUAS[dayIndex % DUAS.length];
      const text = $('#homeDuaText');
      const ref = $('#homeDuaRef');
      if (text) text.textContent = '« ' + dua.text + '\u00A0»';
      if (ref) ref.textContent = dua.ref;
    }
  }

  /* ------------------------- يومي والورد والزكاة ورمضان ------------------------- */

  const PRAYER_LOG_KEY = 'prayerLog';
  const WIRD_KEY = 'wirdPlan';
  const FAST_KEY = 'fastingLog';
  const ZAKAT_KEY = 'zakatData';
  const NOTIFY_STORE = 'notifyPrayer';
  const NOTIFY_LOG = 'notifyLog';
  const QURAN_PAGES_TOTAL = 604;

  const dayKeyOf = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());

  function dateKeyOffset(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return dayKeyOf(d);
  }

  function keyToDate(key) {
    const p = String(key || '').split('-').map(Number);
    return new Date(p[0] || 2026, (p[1] || 1) - 1, p[2] || 1);
  }

  function arabicDay(key) {
    try {
      return new Intl.DateTimeFormat('ar-EG', { weekday: 'short' }).format(keyToDate(key));
    } catch (e) {
      return '';
    }
  }

  function arabicFullDate(d) {
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(d);
    } catch (e) {
      return d.toLocaleDateString();
    }
  }

  function hijriFallback() {
    try {
      const text = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(new Date());
      return /هـ/.test(text) ? text : text + ' هـ';
    } catch (e) {
      return '—';
    }
  }

  function dayWord(n) {
    if (n === 0) return '٠ أيام';
    if (n === 1) return 'يوم واحد';
    if (n === 2) return 'يومان';
    return arNum(n) + ' أيام';
  }

  function money(n, currency) {
    try {
      return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 }).format(n) + ' ' + currency;
    } catch (e) {
      return arNum(Math.round(n)) + ' ' + currency;
    }
  }

  /* ----- متابعة الصلوات ----- */

  function prayerLog() {
    const log = Store.get(PRAYER_LOG_KEY, {});
    return log && typeof log === 'object' ? log : {};
  }

  function prayerDayComplete(day) {
    const log = prayerLog();
    const row = log[day];
    return !!row && PRAYER_ORDER.every((p) => row[p[0]] === true);
  }

  function prayerStreak() {
    let offset = prayerDayComplete(dayKeyOf(new Date())) ? 0 : -1;
    let count = 0;
    for (let i = 0; i < 500; i++) {
      if (!prayerDayComplete(dateKeyOffset(offset - i))) break;
      count++;
    }
    return count;
  }

  function renderPrayerTracker() {
    const holder = $('#prayerChecks');
    if (!holder) return;
    const today = prayerLog()[dayKeyOf(new Date())] || {};
    holder.innerHTML = PRAYER_ORDER.map(([key]) => {
      const on = today[key] === true;
      return (
        '<button class="pcheck' + (on ? ' is-on' : '') + '" type="button" data-prayer="' + key + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="pcheck-mark" aria-hidden="true">' + (on ? '✓' : '') + '</span>' +
          '<span>' + prayerName(key) + '</span>' +
        '</button>'
      );
    }).join('');
    const done = PRAYER_ORDER.filter((p) => today[p[0]] === true).length;
    const hint = $('#prayerToday');
    if (hint) {
      hint.textContent = done === 5
        ? 'أتممت صلوات اليوم — تقبل الله منك.'
        : done
          ? 'سجّلت ' + arNum(done) + ' من ٥ صلوات اليوم. علّم كل صلاة بعد أدائها.'
          : 'اضغط على كل صلاة بعد أدائها لتتابع التزامك اليومي.';
    }
    const streak = $('#prayerStreak');
    if (streak) streak.textContent = dayWord(prayerStreak());
  }

  function togglePrayer(key) {
    if (!PRAYER_ORDER.some((p) => p[0] === key)) return;
    const log = prayerLog();
    const day = dayKeyOf(new Date());
    log[day] = log[day] || {};
    log[day][key] = !log[day][key];
    Store.set(PRAYER_LOG_KEY, log);
    renderPrayerTracker();
    const done = PRAYER_ORDER.filter((p) => log[day][p[0]] === true).length;
    if (done === 5) toast('أتممت صلوات اليوم — تقبل الله منك');
  }

  /* ----- الورد وخطة الختمة ----- */

  function wirdPlan() {
    const raw = Store.get(WIRD_KEY, null);
    const startPage = clamp(Number(raw && raw.startPage) || 1, 1, QURAN_PAGES_TOTAL);
    const currentPage = clamp(Number(raw && raw.currentPage) || startPage, 1, QURAN_PAGES_TOTAL);
    const daily = clamp(Number(raw && raw.daily) || 4, 1, 60);
    const startedAt = raw && /^\d{4}-\d{2}-\d{2}$/.test(String(raw.startedAt || ''))
      ? String(raw.startedAt)
      : todayKey();
    const history = raw && raw.history && typeof raw.history === 'object' ? raw.history : {};
    return { startPage: startPage, currentPage: currentPage, daily: daily, startedAt: startedAt, history: history, savedAt: raw && raw.savedAt ? String(raw.savedAt) : '' };
  }

  function saveWirdPlan(plan) {
    Store.set(WIRD_KEY, Object.assign({}, plan, { savedAt: new Date().toISOString() }));
  }

  function wirdReadOfDay(plan, day) {
    return Number(plan.history[day]) || 0;
  }

  function wirdStreak(plan) {
    let offset = wirdReadOfDay(plan, dayKeyOf(new Date())) > 0 ? 0 : -1;
    let count = 0;
    for (let i = 0; i < 500; i++) {
      if (wirdReadOfDay(plan, dateKeyOffset(offset - i)) <= 0) break;
      count++;
    }
    return count;
  }

  function wirdStats(plan) {
    const total = Math.max(1, QURAN_PAGES_TOTAL - plan.startPage + 1);
    const read = clamp(plan.currentPage - plan.startPage, 0, total);
    const pct = plan.currentPage >= QURAN_PAGES_TOTAL ? 100 : Math.min(99, Math.round((read / total) * 100));
    const remaining = plan.currentPage >= QURAN_PAGES_TOTAL ? 0 : Math.max(1, QURAN_PAGES_TOTAL - plan.currentPage + 1);
    const daysLeft = Math.ceil(remaining / plan.daily);
    const finish = new Date();
    finish.setDate(finish.getDate() + daysLeft);
    return {
      pct: clamp(pct, 0, 100),
      remaining: remaining,
      daysLeft: daysLeft,
      finish: finish,
      today: wirdReadOfDay(plan, dayKeyOf(new Date())),
      streak: wirdStreak(plan)
    };
  }

  function renderWird() {
    const plan = wirdPlan();
    const stats = wirdStats(plan);
    const setVal = (sel, value) => {
      const el = $(sel);
      if (el) el.value = String(value);
    };
    setVal('#wirdStart', plan.startPage);
    setVal('#wirdCurrent', plan.currentPage);
    setVal('#wirdDaily', plan.daily);
    const pct = $('#wirdPct');
    if (pct) pct.textContent = arNum(stats.pct) + '٪';
    const bar = $('#wirdProgressBar');
    if (bar) bar.style.width = stats.pct + '%';
    const note = $('#wirdPlanNote');
    if (note) {
      note.textContent =
        'تبدأ من صفحة ' + arNum(plan.startPage) +
        ' — أنت الآن عند صفحة ' + arNum(plan.currentPage) +
        ' من ' + arNum(QURAN_PAGES_TOTAL) +
        ' — وردك اليومي ' + arNum(plan.daily) + ' صفحة.';
    }
    const remaining = $('#wirdRemaining');
    if (remaining) remaining.textContent = arNum(stats.remaining) + ' صفحة';
    const daysLeft = $('#wirdDaysLeft');
    if (daysLeft) daysLeft.textContent = stats.daysLeft ? arNum(stats.daysLeft) + ' يوم' : 'اكتملت';
    const finish = $('#wirdFinish');
    if (finish) {
      finish.textContent = stats.remaining
        ? new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }).format(stats.finish)
        : 'تمت الختمة';
    }
    const streak = $('#wirdStreak');
    if (streak) streak.textContent = dayWord(stats.streak);
    const recordNote = $('#wirdRecordNote');
    if (recordNote) {
      recordNote.textContent = stats.today
        ? 'سجّلت ' + arNum(stats.today) + ' صفحة اليوم — واصل بارك الله فيك.'
        : 'لم تُسجّل قراءة اليوم بعد.';
    }
    const history = $('#wirdHistory');
    if (history) {
      let html = '';
      for (let i = 6; i >= 0; i--) {
        const key = dateKeyOffset(-i);
        const pages = wirdReadOfDay(plan, key);
        html +=
          '<span class="day-chip' + (pages ? ' is-on' : '') + '">' +
            '<b>' + arabicDay(key) + '</b>' +
            '<small>' + (pages ? arNum(pages) : '—') + '</small>' +
          '</span>';
      }
      history.innerHTML = html;
    }
    renderWirdMini();
  }

  function renderWirdMini() {
    const plan = wirdPlan();
    const stats = wirdStats(plan);
    const pct = $('#wirdMiniPct');
    if (pct) pct.textContent = arNum(stats.pct) + '٪';
    const bar = $('#wirdMiniBar');
    if (bar) bar.style.width = stats.pct + '%';
    const text = $('#wirdMiniText');
    if (text) {
      text.textContent =
        'صفحة ' + arNum(plan.currentPage) + ' من ' + arNum(QURAN_PAGES_TOTAL) +
        ' • اليوم ' + arNum(stats.today) + ' صفحة' +
        ' • المتبقي ' + (stats.remaining ? arNum(stats.daysLeft) + ' يوم تقريبًا' : 'اكتملت الختمة');
    }
  }

  function recordWird() {
    const input = $('#wirdPagesRead');
    const pages = clamp(Number(input && input.value) || 0, 0, 60);
    if (!pages) {
      toast('أدخل عدد الصفحات التي قرأتها');
      return;
    }
    const plan = wirdPlan();
    if (plan.currentPage >= QURAN_PAGES_TOTAL) {
      toast('أتممت الختمة — تقبل الله منك، ابدأ خطة جديدة');
      return;
    }
    const day = dayKeyOf(new Date());
    plan.history[day] = (Number(plan.history[day]) || 0) + pages;
    plan.currentPage = clamp(plan.currentPage + pages, 1, QURAN_PAGES_TOTAL);
    if (plan.currentPage < plan.startPage) plan.currentPage = plan.startPage;
    saveWirdPlan(plan);
    logReading({ pages: pages });
    if (plan.currentPage >= QURAN_PAGES_TOTAL) completeActiveKhatma(true);
    Store.set('lastRead', {
      surah: state.lastRead && state.lastRead.surah ? state.lastRead.surah : 1,
      ayah: state.lastRead && state.lastRead.ayah ? state.lastRead.ayah : 1,
      page: plan.currentPage,
      juz: window.QURAN_PAGE_JUZ && window.QURAN_PAGE_JUZ[plan.currentPage - 1] ? window.QURAN_PAGE_JUZ[plan.currentPage - 1] : (state.lastRead && state.lastRead.juz) || null,
      at: Date.now()
    });
    renderWird();
    renderDashboard();
    toast('تم تسجيل ' + arNum(pages) + ' صفحة — تقبل الله');
    if (plan.currentPage >= QURAN_PAGES_TOTAL) toast('أتممت ختمة القرآن — تقبل الله منك', 4200);
  }

  function openWirdPage() {
    const plan = wirdPlan();
    location.hash = '#quran';
    setTimeout(() => {
      if (state.quranMode !== 'pages') setQuranMode('pages');
      if (window.QURAN_PAGES) gotoPage(plan.currentPage);
    }, 140);
  }

  /* ----- حاسبة الزكاة ----- */

  const ZAKAT_FIELDS = ['zakatCash', 'zakatOther', 'zakatDebts', 'zakatGold', 'zakatGoldPrice', 'zakatSilver', 'zakatSilverPrice'];

  function zakatData() {
    const raw = Store.get(ZAKAT_KEY, {});
    return raw && typeof raw === 'object' ? raw : {};
  }

  function zakatNumber(value) {
    const n = Number(String(value == null ? '' : value).replace(/[^\d.]/g, ''));
    return isFinite(n) && n > 0 ? n : 0;
  }

  function renderZakat(fillForm) {
    const data = zakatData();
    if (fillForm) {
      ZAKAT_FIELDS.forEach((id) => {
        const el = $('#' + id);
        if (el) el.value = String(Number(data[id]) || 0);
      });
      const cur = $('#zakatCurrency');
      if (cur) cur.value = data.currency || 'جنيه مصري';
      const basis = $('#zakatBasis');
      if (basis) basis.value = data.basis === 'silver' ? 'silver' : 'gold';
      const hawl = $('#zakatHawl');
      if (hawl) hawl.checked = data.hawl !== false;
    }
    calcZakat();
  }

  function readZakatForm() {
    const data = {};
    ZAKAT_FIELDS.forEach((id) => {
      const el = $('#' + id);
      data[id] = el ? zakatNumber(el.value) : 0;
    });
    const cur = $('#zakatCurrency');
    data.currency = cur ? cur.value : 'جنيه مصري';
    const basis = $('#zakatBasis');
    data.basis = basis && basis.value === 'silver' ? 'silver' : 'gold';
    const hawlEl = $('#zakatHawl');
    data.hawl = hawlEl ? !!hawlEl.checked : true;
    data.savedAt = new Date().toISOString();
    Store.set(ZAKAT_KEY, data);
    return data;
  }

  function calcZakat() {
    const data = zakatData();
    const cash = Number(data.zakatCash) || 0;
    const other = Number(data.zakatOther) || 0;
    const debts = Number(data.zakatDebts) || 0;
    const gold = Number(data.zakatGold) || 0;
    const goldPrice = Number(data.zakatGoldPrice) || 0;
    const silver = Number(data.zakatSilver) || 0;
    const silverPrice = Number(data.zakatSilverPrice) || 0;
    const currency = data.currency || 'جنيه مصري';
    const goldValue = gold * goldPrice;
    const silverValue = silver * silverPrice;
    const total = Math.max(0, cash + other + goldValue + silverValue - debts);
    const basis = data.basis === 'silver' ? 'silver' : 'gold';
    const hawlDone = data.hawl !== false;
    const nisab = basis === 'gold' ? 85 * goldPrice : 595 * silverPrice;
    const due = nisab > 0 && total >= nisab ? total * 0.025 : 0;

    const set = (sel, txt) => {
      const el = $(sel);
      if (el) el.textContent = txt;
    };
    set('#zakatCurrencyLabel', currency);
    set('#zakatDue', money(due, currency));
    set('#zakatTotal', money(total, currency));
    set('#zakatNisab', nisab > 0 ? money(nisab, currency) : 'أدخل سعر الجرام');
    let status = '—';
    if (nisab <= 0) status = 'أدخل سعر جرام الذهب أو الفضة';
    else if (total < nisab) status = 'لم يبلغ النصاب';
    else if (!hawlDone) status = 'بلغ النصاب — لم يحل الحول بعد، وتجب الزكاة عند تمام الحول';
    else status = 'بلغ النصاب — تجب الزكاة';
    set('#zakatStatus', status);
    const breakdown = $('#zakatBreakdown');
    if (breakdown) {
      const parts = [];
      if (cash) parts.push('النقد: ' + money(cash, currency));
      if (other) parts.push('استثمارات: ' + money(other, currency));
      if (goldValue) parts.push('الذهب: ' + arNum(gold) + ' جم × ' + money(goldPrice, currency) + ' = ' + money(goldValue, currency));
      if (silverValue) parts.push('الفضة: ' + arNum(silver) + ' جم × ' + money(silverPrice, currency) + ' = ' + money(silverValue, currency));
      if (debts) parts.push('ديون تُخصم: ' + money(debts, currency));
      breakdown.textContent = parts.length ? parts.join(' • ') : 'أدخل بيانات مالك لحساب الزكاة.';
    }
  }

  /* ----- رمضان والصيام ----- */

  function fastingLog() {
    const log = Store.get(FAST_KEY, {});
    return log && typeof log === 'object' ? log : {};
  }

  function fastingStreak(log) {
    let offset = log[dayKeyOf(new Date())] ? 0 : -1;
    let count = 0;
    for (let i = 0; i < 500; i++) {
      if (!log[dateKeyOffset(offset - i)]) break;
      count++;
    }
    return count;
  }

  function renderFastTracker() {
    const log = fastingLog();
    const today = dayKeyOf(new Date());
    const on = !!log[today];
    const btn = $('#fastToggle');
    if (btn) {
      btn.textContent = on ? 'صيام اليوم مسجّل ✓ — اضغط للإلغاء' : 'سجّل صيام اليوم';
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    let last30 = 0;
    for (let i = 0; i < 30; i++) if (log[dateKeyOffset(-i)]) last30++;
    const count = $('#fastCount');
    if (count) count.textContent = arNum(last30);
    const total = Object.keys(log).filter((k) => log[k]).length;
    const totalEl = $('#fastTotal');
    if (totalEl) totalEl.textContent = arNum(total);
    const streak = $('#fastStreak');
    if (streak) streak.textContent = arNum(fastingStreak(log));
    const history = $('#fastHistory');
    if (history) {
      let html = '';
      for (let i = 6; i >= 0; i--) {
        const key = dateKeyOffset(-i);
        html +=
          '<span class="day-chip' + (log[key] ? ' is-on' : '') + '">' +
            '<b>' + arabicDay(key) + '</b>' +
            '<small>' + (log[key] ? '✓' : '—') + '</small>' +
          '</span>';
      }
      history.innerHTML = html;
    }
  }

  function toggleFast() {
    const log = fastingLog();
    const today = dayKeyOf(new Date());
    if (log[today]) delete log[today];
    else log[today] = true;
    Store.set(FAST_KEY, log);
    renderFastTracker();
    toast(log[today] ? 'تم تسجيل صيام اليوم — تقبل الله' : 'أُلغي تسجيل صيام اليوم');
  }

  function updateRamadanCountdown() {
    if (state.page !== 'ramadan' || !state.times) return;
    const label = $('#ramadanEventLabel');
    const out = $('#ramadanCountdown');
    if (!label || !out) return;
    const now = new Date();
    const fajr = prayerDateObj(state.times.Fajr);
    const maghrib = prayerDateObj(state.times.Maghrib);
    let target;
    let text;
    if (now < fajr) {
      target = fajr;
      text = 'السحور ينتهي بعد';
    } else if (now < maghrib) {
      target = maghrib;
      text = 'الإفطار بعد';
    } else {
      target = prayerDateObj(state.times.Fajr, 1);
      text = 'الفجر القادم بعد';
    }
    let diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    const txt = pad2(Math.floor(diff / 3600)) + ':' + pad2(Math.floor((diff % 3600) / 60)) + ':' + pad2(diff % 60);
    label.textContent = text;
    out.textContent = txt;
  }

  function renderRamadan() {
    const h = hijriNow();
    const inRamadan = !!h && h.month === 9;
    const title = $('#ramadanTitle');
    if (title) {
      title.textContent = inRamadan
        ? 'رمضان مبارك — تقبل الله صيامك وقيامك'
        : 'تابع سحورك وإفطارك وصيامك';
    }
    const pageTitle = $('#ramadanPageTitle');
    if (pageTitle) pageTitle.textContent = inRamadan ? 'رمضان والصيام' : 'الصيام ومتابعة السحور والإفطار';
    const lead = $('#ramadanPageLead');
    if (lead) {
      lead.textContent = inRamadan
        ? 'أنت في شهر رمضان — تابع السحور والإفطار حسب مدينتك، وسجّل أيام صيامك، وجهّز برنامجك الرمضاني.'
        : 'تابع السحور والإفطار حسب مدينتك، وسجّل صيام التطوع، ويمكنك الاستعداد لرمضان بخطة ورد وبرنامج يومي.';
    }
    const badge = $('#ramadanBadge');
    if (badge) badge.textContent = inRamadan ? 'رمضان كريم' : 'متابعة الصيام';
    const subtitle = $('#ramadanSubtitle');
    if (subtitle) {
      subtitle.textContent = state.hijriText
        ? state.hijriText + ' — المواقيت حسب مدينتك المختارة.'
        : 'اختر مدينتك من صفحة الصلاة لعرض مواقيت دقيقة.';
    }
    const suhoor = $('#ramadanSuhoor');
    const iftar = $('#ramadanIftar');
    if (suhoor) suhoor.textContent = state.times && state.times.Fajr ? fmtTime(state.times.Fajr) : '—';
    if (iftar) iftar.textContent = state.times && state.times.Maghrib ? fmtTime(state.times.Maghrib) : '—';
    renderFastTracker();
    updateRamadanCountdown();
  }

  /* ----- لوحة يومي والمناسبات ----- */

  function greetingText() {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) return 'صباح الخير';
    if (hour >= 12 && hour < 17) return 'طاب نهارك';
    return 'مساء الخير';
  }

  function renderFriday() {
    const banner = $('#fridayBanner');
    if (!banner) return;
    const isFriday = tzWeekday(new Date(), state.prayerTz) === 5;
    banner.hidden = !isFriday;
    if (!isFriday) return;
    const data = Store.get('fridaySalawat', { date: '', count: 0 });
    const count = data && data.date === todayKey() ? Number(data.count) || 0 : 0;
    const out = $('#fridayCount');
    if (out) out.textContent = arNum(count);
  }

  function addFridaySalawat() {
    const data = Store.get('fridaySalawat', { date: '', count: 0 });
    const count = data && data.date === todayKey() ? Number(data.count) || 0 : 0;
    Store.set('fridaySalawat', { date: todayKey(), count: count + 1 });
    const out = $('#fridayCount');
    if (out) out.textContent = arNum(count + 1);
  }

  function renderSeasonBanner() {
    const banner = $('#seasonBanner');
    if (!banner) return;
    const s = state.season;
    if (!s) {
      banner.hidden = true;
      return;
    }
    const text = $('#seasonBannerText');
    if (text) text.textContent = s.badge;
    const btn = $('#seasonBannerBtn');
    if (btn) {
      if (s.key === 'ramadan') {
        btn.textContent = 'افتح رمضان';
        btn.setAttribute('href', '#ramadan');
      } else {
        btn.textContent = 'المواقيت';
        btn.setAttribute('href', '#prayer');
      }
    }
    banner.hidden = false;
  }

  function renderDashboard() {
    const date = $('#dashDate');
    if (date) date.textContent = arabicFullDate(new Date());
    const hijri = $('#dashHijri');
    if (hijri) hijri.textContent = state.hijriText || hijriFallback();
    const greet = $('#dashGreeting');
    if (greet) {
      const profile = activeProfile();
      greet.textContent = greetingText() + (profile && profile.name ? '، ' + profile.name : '');
    }
    const nextName = $('#dashNextName');
    if (nextName) nextName.textContent = state.next ? state.next.name : '—';
    const nextTime = $('#dashNextTime');
    if (nextTime) nextTime.textContent = state.next && state.times ? fmtTime(state.times[state.next.key]) : '—';
    const strip = $('#dashPrayerStrip');
    if (strip) {
      const order = [
        ['Fajr', 'الفجر'],
        ['Sunrise', 'الشروق'],
        ['Dhuhr', 'الظهر'],
        ['Asr', 'العصر'],
        ['Maghrib', 'المغرب'],
        ['Isha', 'العشاء']
      ];
      strip.innerHTML = order.map(([key, label]) => {
        const on = state.next && state.next.key === key;
        const value = state.times && state.times[key] ? fmtTime(state.times[key]) : '—';
        return '<span class="prayer-pill' + (on ? ' is-next' : '') + '"><b>' + label + '</b><small>' + value + '</small></span>';
      }).join('');
    }
    renderPrayerTracker();
    renderWirdMini();
    renderSeasonBanner();
    renderFriday();
  }

  /* ----- إشعارات أوقات الصلاة ----- */

  function notifySupported() {
    return typeof window.Notification === 'function' && /^https?:$/.test(location.protocol);
  }

  function renderNotifySetting() {
    const btn = $('#notifyToggle');
    const status = $('#notifyStatus');
    if (!btn) return;
    if (!notifySupported()) {
      btn.setAttribute('aria-checked', 'false');
      btn.disabled = true;
      if (status) status.textContent = 'الإشعارات تحتاج نسخة منشورة على https ومتصفحًا يدعمها.';
      return;
    }
    const granted = Notification.permission === 'granted';
    const on = granted && Store.get(NOTIFY_STORE, false) === true;
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
    btn.disabled = false;
    if (status) {
      status.textContent = Notification.permission === 'denied'
        ? 'الإشعارات مرفوضة من إعدادات المتصفح — اسمح بها من إعدادات الموقع ثم أعد المحاولة.'
        : on
          ? 'مفعّلة على هذا الجهاز: إشعار عند دخول وقت الصلاة والتطبيق مفتوح أو مثبت.'
          : 'متوقفة. فعّلها لتصلك تنبيهات الصلاة على هذا الجهاز.';
    }
  }

  async function toggleNotify() {
    if (!notifySupported()) {
      toast('إشعارات المتصفح تحتاج اتصالًا آمنًا https');
      return;
    }
    if (Notification.permission === 'denied') {
      toast('الإشعارات مرفوضة من المتصفح — اسمح بها من إعدادات الموقع', 4200);
      return;
    }
    if (Notification.permission !== 'granted') {
      let permission = 'default';
      try {
        permission = await Notification.requestPermission();
      } catch (e) {
        permission = 'denied';
      }
      if (permission !== 'granted') {
        Store.set(NOTIFY_STORE, false);
        renderNotifySetting();
        toast('لم يتم السماح بالإشعارات');
        return;
      }
    }
    const on = Store.get(NOTIFY_STORE, false) === true;
    Store.set(NOTIFY_STORE, !on);
    renderNotifySetting();
    if (!on) {
      try {
        new Notification('تم تفعيل إشعارات الصلاة', {
          body: 'سننبّهك عند دخول وقت الصلاة والتطبيق مفتوح أو مثبت على جهازك.',
          icon: 'assets/icons/icon-192.png',
          lang: 'ar',
          dir: 'rtl'
        });
      } catch (e) {
        /* تجاهل */
      }
      toast('تم تفعيل إشعارات أوقات الصلاة');
    } else {
      toast('تم إيقاف إشعارات أوقات الصلاة');
    }
  }

  function checkPrayerNotify() {
    if (!notifySupported() || Notification.permission !== 'granted') return;
    if (Store.get(NOTIFY_STORE, false) !== true || !state.times) return;
    if (state.prayerDate !== prayerToday()) return;
    const now = Date.now();
    const log = Store.get(NOTIFY_LOG, {});
    const saved = log && typeof log === 'object' ? log : {};
    let changed = false;
    PRAYER_ORDER.forEach(([key]) => {
      const t = state.times[key];
      if (!t) return;
      const at = prayerDateObj(t).getTime();
      const stamp = (state.prayerDate || prayerToday()) + '-' + key;
      if (now >= at && now < at + 120000 && !saved[stamp]) {
        saved[stamp] = true;
        changed = true;
        try {
          new Notification('حان وقت صلاة ' + prayerName(key), {
            body: 'الله أكبر — حان الآن وقت صلاة ' + prayerName(key) + ' حسب توقيت مدينتك.',
            icon: 'assets/icons/icon-192.png',
            badge: 'assets/icons/icon-192.png',
            tag: 'noor-prayer-' + stamp,
            lang: 'ar',
            dir: 'rtl'
          });
        } catch (e) {
          /* تجاهل */
        }
      }
    });
    if (changed) Store.set(NOTIFY_LOG, saved);
  }

  // تذكيرات التحديات: تعمل أثناء فتح الموقع أو التطبيق، وتصبح إشعار نظام إن سُمح به.
  function checkChallengeReminders() {
    const stamp = Date.now();
    if (stamp - (state.challengeReminderTick || 0) < 20000) return;
    state.challengeReminderTick = stamp;
    const raw = state.challenges || Store.get(CHALLENGE_STORE, null);
    if (!raw || !raw.items) return;
    const items = challengeState().items;
    const ids = Object.keys(items);
    if (!ids.length) return;
    const now = new Date();
    const nowHM = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    const day = todayKey();
    const log = Store.get('challengeReminderLog', {});
    const sent = log && typeof log === 'object' ? log : {};
    let changed = false;
    ids.forEach((id) => {
      const it = items[id];
      const meta = CHALLENGE_MAP[id];
      if (!meta || !it || it.completedAt || !it.reminder || !it.reminder.enabled) return;
      if (sent[id] === day) return;
      if (nowHM < it.reminder.time) return;
      if (day > challengeDeadline(it, meta)) return;
      if (meta.daily && it.logs && it.logs[day]) return;
      sent[id] = day;
      changed = true;
      const body = 'تذكير بورد اليوم من تحدي «' + meta.title + '»';
      if (notifySupported() && Notification.permission === 'granted') {
        try {
          new Notification('نور الإسلام — تذكير التحدي', {
            body: body,
            icon: 'assets/icons/icon-192.png',
            tag: 'noor-challenge-' + id + '-' + day,
            lang: 'ar',
            dir: 'rtl'
          });
        } catch (e) {
          /* تجاهل */
        }
      }
      toast(body, 7000);
    });
    if (changed) Store.set('challengeReminderLog', sent);
  }

  /* ----- ربط عناصر يومي والأدوات ----- */

  function initDaily() {
    const checks = $('#prayerChecks');
    if (checks) {
      checks.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-prayer]');
        if (btn) togglePrayer(btn.dataset.prayer);
      });
    }
    const dashListen = $('#dashListen');
    if (dashListen) dashListen.addEventListener('click', playCairo);
    const miniOpen = $('#wirdMiniOpen');
    if (miniOpen) miniOpen.addEventListener('click', openWirdPage);
    const save = $('#wirdSavePlan');
    if (save) {
      save.addEventListener('click', () => {
        const startPage = clamp(Number(($('#wirdStart') || {}).value) || 1, 1, QURAN_PAGES_TOTAL);
        const currentPage = clamp(Number(($('#wirdCurrent') || {}).value) || startPage, startPage, QURAN_PAGES_TOTAL);
        const daily = clamp(Number(($('#wirdDaily') || {}).value) || 4, 1, 60);
        const plan = wirdPlan();
        plan.startPage = startPage;
        plan.currentPage = currentPage;
        plan.daily = daily;
        saveWirdPlan(plan);
        renderWird();
        renderDashboard();
        toast('تم حفظ خطة الورد');
      });
    }
    const record = $('#wirdRecord');
    if (record) record.addEventListener('click', recordWird);
    const open = $('#wirdOpen');
    if (open) open.addEventListener('click', openWirdPage);
    const openTop = $('#wirdOpenTop');
    if (openTop) {
      openTop.addEventListener('click', (e) => {
        e.preventDefault();
        openWirdPage();
      });
    }
    const sync = $('#wirdSyncLast');
    if (sync) {
      sync.addEventListener('click', () => {
        const page = state.lastRead && state.lastRead.page ? state.lastRead.page : null;
        if (!page) {
          toast('لا يوجد موضع قراءة محفوظ بعد');
          return;
        }
        const plan = wirdPlan();
        plan.currentPage = clamp(page, plan.startPage, QURAN_PAGES_TOTAL);
        saveWirdPlan(plan);
        renderWird();
        renderDashboard();
        toast('استخدمنا آخر موضع قراءة: صفحة ' + arNum(plan.currentPage));
      });
    }
    const reset = $('#wirdReset');
    if (reset) {
      reset.addEventListener('click', () => {
        const plan = { startPage: 1, currentPage: 1, daily: 4, startedAt: todayKey(), history: {} };
        saveWirdPlan(plan);
        renderWird();
        renderDashboard();
        toast('بدأت خطة جديدة من أول المصحف');
      });
    }
    const fast = $('#fastToggle');
    if (fast) fast.addEventListener('click', toggleFast);
    const salawat = $('#fridaySalawat');
    if (salawat) salawat.addEventListener('click', addFridaySalawat);
    const kahf = $('#fridayKahf');
    if (kahf) {
      kahf.addEventListener('click', (e) => {
        e.preventDefault();
        location.hash = '#quran';
        setTimeout(() => selectSurah(18), 120);
      });
    }
    const notify = $('#notifyToggle');
    if (notify) notify.addEventListener('click', toggleNotify);

    ZAKAT_FIELDS.forEach((id) => {
      const el = $('#' + id);
      if (el) {
        el.addEventListener('input', () => {
          readZakatForm();
          calcZakat();
        });
      }
    });
    const currency = $('#zakatCurrency');
    if (currency) {
      currency.addEventListener('change', () => {
        readZakatForm();
        calcZakat();
      });
    }
    const basis = $('#zakatBasis');
    if (basis) {
      basis.addEventListener('change', () => {
        readZakatForm();
        calcZakat();
      });
    }
    const hawl = $('#zakatHawl');
    if (hawl) {
      hawl.addEventListener('change', () => {
        readZakatForm();
        calcZakat();
      });
    }
    const zReset = $('#zakatReset');
    if (zReset) {
      zReset.addEventListener('click', () => {
        Store.set(ZAKAT_KEY, {});
        renderZakat(true);
        toast('تم تصفير الحاسبة');
      });
    }

    document.addEventListener('click', (e) => {
      const quick = e.target.closest('[data-azkar-quick]');
      if (!quick) return;
      const cat = quick.getAttribute('data-azkar-quick');
      if (cat && AZKAR.some((a) => a.id === cat)) {
        state.azkarCat = cat;
        state.azkarFilter = 'all';
        if (state.page === 'azkar') {
          renderAzkarTabs();
          renderAzkarFilters();
          renderAzkar();
        }
      }
    });

    renderDashboard();
    renderNotifySetting();
    renderWird();
    renderZakat(true);
    renderRamadan();
  }

  /* ------------------------- لوحة المستخدم: سجل القراءة والختمات والأهداف والإنجازات ------------------------- */

  const READ_LOG_KEY = 'readLog';
  const KHATMAS_KEY = 'khatmas';
  const GOALS_KEY = 'goals';
  let progRangeDays = 30;

  function readLogAll() {
    const raw = Store.get(READ_LOG_KEY, {});
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  }

  function readLogDay(day) {
    const row = readLogAll()[day];
    return {
      ayahs: Math.max(0, Number(row && row.ayahs) || 0),
      pages: Math.max(0, Number(row && row.pages) || 0)
    };
  }

  function logReading(delta) {
    if (!delta) return;
    const da = Math.max(0, Math.floor(Number(delta.ayahs) || 0));
    const dp = Math.max(0, Math.floor(Number(delta.pages) || 0));
    if (!da && !dp) return;
    const day = dayKeyOf(new Date());
    const log = readLogAll();
    const row = log[day] && typeof log[day] === 'object' ? log[day] : {};
    log[day] = {
      ayahs: Math.max(0, Number(row.ayahs) || 0) + da,
      pages: Math.max(0, Number(row.pages) || 0) + dp,
      at: Date.now()
    };
    const keys = Object.keys(log).sort();
    while (keys.length > 400) delete log[keys.shift()];
    Store.set(READ_LOG_KEY, log);
    if (state.page === 'dashboard') renderProgressPage();
  }

  function mergeReadLog(local, remote) {
    const out = {};
    const a = local && typeof local === 'object' ? local : {};
    const b = remote && typeof remote === 'object' ? remote : {};
    Object.keys(a).concat(Object.keys(b)).forEach((day) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
      const x = a[day] && typeof a[day] === 'object' ? a[day] : {};
      const y = b[day] && typeof b[day] === 'object' ? b[day] : {};
      const ayahs = Math.max(Math.max(0, Number(x.ayahs) || 0), Math.max(0, Number(y.ayahs) || 0));
      const pages = Math.max(Math.max(0, Number(x.pages) || 0), Math.max(0, Number(y.pages) || 0));
      if (!ayahs && !pages) return;
      out[day] = { ayahs: ayahs, pages: pages, at: Math.max(Number(x.at) || 0, Number(y.at) || 0) };
    });
    const keys = Object.keys(out).sort();
    while (keys.length > 400) delete out[keys.shift()];
    return out;
  }

  function khatmasAll() {
    const raw = Store.get(KHATMAS_KEY, []);
    return Array.isArray(raw) ? raw.filter((k) => k && typeof k === 'object' && k.id) : [];
  }

  function saveKhatmas(list) {
    Store.set(KHATMAS_KEY, list.slice(0, 100));
  }

  function khatmaId() {
    return 'kh-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function activeKhatma() {
    const active = khatmasAll()
      .filter((k) => k.status === 'active')
      .sort((a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || '')));
    return active[0] || null;
  }

  function ensureActiveKhatma() {
    const active = activeKhatma();
    if (active) return active;
    const plan = Store.get(WIRD_KEY, null);
    if (!plan || !plan.startedAt) return null;
    const wp = wirdPlan();
    // لا نُنشئ سجلًا تلقائيًا لخطة مكتملة أو من دون تقدّم، ولا إن كان لهذه الخطة سجل سابق.
    if (wp.currentPage >= QURAN_PAGES_TOTAL || wp.currentPage <= wp.startPage) return null;
    if (khatmasAll().some((k) => k.startedAt === wp.startedAt)) return null;
    const rec = {
      id: khatmaId(),
      startedAt: wp.startedAt || todayKey(),
      startPage: wp.startPage,
      dailyTarget: wp.daily,
      status: 'active',
      finishedAt: null
    };
    const list = khatmasAll();
    list.push(rec);
    saveKhatmas(list);
    return rec;
  }

  function completeActiveKhatma(auto) {
    const list = khatmasAll();
    let changed = false;
    list.forEach((k) => {
      if (k.status === 'active') {
        k.status = 'done';
        k.finishedAt = todayKey();
        k.auto = !!auto;
        changed = true;
      }
    });
    // خطة ورد مكتملة من دون سجل ختمة جارٍ (مثل الترقية من نسخة سابقة): سجّلها ختمة مكتملة.
    if (!list.some((k) => k.status === 'done' && k.finishedAt)) {
      const wp = wirdPlan();
      if (wp.currentPage >= QURAN_PAGES_TOTAL && wp.startedAt && !list.some((k) => k.startedAt === wp.startedAt)) {
        list.push({
          id: khatmaId(),
          startedAt: wp.startedAt,
          startPage: wp.startPage,
          dailyTarget: wp.daily,
          status: 'done',
          finishedAt: todayKey(),
          auto: !!auto
        });
        changed = true;
      }
    }
    if (changed) {
      saveKhatmas(list);
      if (state.page === 'dashboard') renderProgressPage();
    }
    return changed;
  }

  function startNewKhatma() {
    const list = khatmasAll();
    let stopped = false;
    list.forEach((k) => {
      if (k.status === 'active') {
        k.status = 'stopped';
        k.finishedAt = todayKey();
        stopped = true;
      }
    });
    const plan = { startPage: 1, currentPage: 1, daily: wirdPlan().daily || 4, startedAt: todayKey(), history: {} };
    saveWirdPlan(plan);
    list.push({ id: khatmaId(), startedAt: todayKey(), startPage: 1, dailyTarget: plan.daily, status: 'active', finishedAt: null });
    saveKhatmas(list);
    renderWird();
    renderDashboard();
    renderProgressPage();
    toast(stopped ? 'بدأت ختمة جديدة وأُوقفت السابقة في السجل' : 'بدأت ختمة جديدة من أول المصحف');
  }

  function mergeKhatmas(local, remote) {
    const map = {};
    (Array.isArray(local) ? local : []).concat(Array.isArray(remote) ? remote : []).forEach((k) => {
      if (!k || typeof k !== 'object' || typeof k.id !== 'string') return;
      const prev = map[k.id];
      if (!prev) {
        map[k.id] = Object.assign({}, k);
        return;
      }
      let status = k.status || prev.status;
      if (prev.status === 'done' || k.status === 'done') status = 'done';
      else if (prev.status === 'active' || k.status === 'active') status = 'active';
      map[k.id] = Object.assign({}, prev, k, {
        status: status,
        finishedAt: k.finishedAt || prev.finishedAt || null,
        startedAt: k.startedAt || prev.startedAt || ''
      });
    });
    return Object.values(map)
      .sort((x, y) => String(y.startedAt || '').localeCompare(String(x.startedAt || '')))
      .slice(0, 100);
  }

  function goalsData() {
    const raw = Store.get(GOALS_KEY, null);
    const w = raw && raw.weekly && typeof raw.weekly === 'object' ? raw.weekly : {};
    const m = raw && raw.monthly && typeof raw.monthly === 'object' ? raw.monthly : {};
    const int = (v, def, min, max) => {
      const n = Math.round(Number(v));
      return isFinite(n) && v !== null && v !== '' ? clamp(n, min, max) : def;
    };
    return {
      weekly: { pages: int(w.pages, 28, 1, 604), prayerDays: int(w.prayerDays, 7, 1, 7), azkarDays: int(w.azkarDays, 7, 1, 7) },
      monthly: { pages: int(m.pages, 120, 1, 2000), khatmas: int(m.khatmas, 1, 0, 31) },
      saved: !!(raw && raw.updatedAt),
      updatedAt: raw && raw.updatedAt ? String(raw.updatedAt) : ''
    };
  }

  function mergeGoals(local, remote) {
    const pick = (g) => {
      if (!g || typeof g !== 'object' || !g.updatedAt) return null;
      const w = g.weekly && typeof g.weekly === 'object' ? g.weekly : {};
      const m = g.monthly && typeof g.monthly === 'object' ? g.monthly : {};
      const int = (v, def, min, max) => {
        const n = Math.round(Number(v));
        return isFinite(n) && v !== null && v !== '' ? clamp(n, min, max) : def;
      };
      return {
        weekly: { pages: int(w.pages, 28, 1, 604), prayerDays: int(w.prayerDays, 7, 1, 7), azkarDays: int(w.azkarDays, 7, 1, 7) },
        monthly: { pages: int(m.pages, 120, 1, 2000), khatmas: int(m.khatmas, 1, 0, 31) },
        updatedAt: String(g.updatedAt)
      };
    };
    const a = pick(local);
    const b = pick(remote);
    if (!a) return b;
    if (!b) return a;
    return syncTs(b.updatedAt) > syncTs(a.updatedAt) ? b : a;
  }

  function rangeKeys(days) {
    const out = [];
    for (let i = days - 1; i >= 0; i--) out.push(dateKeyOffset(-i));
    return out;
  }

  function rangeStats(days) {
    const keys = rangeKeys(days);
    const log = readLogAll();
    const prayers = prayerLog();
    const azRaw = azkarRaw();
    const azHist = (azRaw && azRaw.history) || {};
    const fromKey = keys[0];
    let ayahs = 0, pages = 0, readDays = 0, prayerLogged = 0, prayerDays = 0, azkarDays = 0, khatmasDone = 0;
    keys.forEach((day) => {
      const row = log[day] && typeof log[day] === 'object' ? log[day] : {};
      const a = Math.max(0, Number(row.ayahs) || 0);
      const p = Math.max(0, Number(row.pages) || 0);
      ayahs += a;
      pages += p;
      if (a > 0 || p > 0) readDays++;
      const pr = prayers[day] && typeof prayers[day] === 'object' ? prayers[day] : {};
      const done = PRAYER_ORDER.filter((x) => pr[x[0]] === true).length;
      prayerLogged += done;
      if (done === 5) prayerDays++;
      if (Array.isArray(azHist[day]) && azHist[day].length) azkarDays++;
    });
    khatmasAll().forEach((k) => {
      if (k.status === 'done' && k.finishedAt && String(k.finishedAt) >= fromKey) khatmasDone++;
    });
    return { days: days, ayahs: ayahs, pages: pages, readDays: readDays, prayerLogged: prayerLogged, prayerDays: prayerDays, azkarDays: azkarDays, khatmasDone: khatmasDone, keys: keys };
  }

  function readStreak() {
    const log = readLogAll();
    const has = (day) => {
      const r = log[day];
      return !!r && ((Number(r.ayahs) || 0) > 0 || (Number(r.pages) || 0) > 0);
    };
    let offset = has(dayKeyOf(new Date())) ? 0 : -1;
    let count = 0;
    for (let i = 0; i < 1000; i++) {
      if (!has(dateKeyOffset(offset - i))) break;
      count++;
    }
    return count;
  }

  function allTotals() {
    const log = readLogAll();
    let ayahs = 0, pages = 0, days = 0;
    Object.keys(log).forEach((d) => {
      const r = log[d] && typeof log[d] === 'object' ? log[d] : {};
      const a = Math.max(0, Number(r.ayahs) || 0);
      const p = Math.max(0, Number(r.pages) || 0);
      ayahs += a;
      pages += p;
      if (a > 0 || p > 0) days++;
    });
    const prayers = prayerLog();
    let prayerDays = 0;
    Object.keys(prayers).forEach((d) => {
      const r = prayers[d] && typeof prayers[d] === 'object' ? prayers[d] : {};
      if (PRAYER_ORDER.every((x) => r[x[0]] === true)) prayerDays++;
    });
    const azRaw = azkarRaw();
    const azHist = (azRaw && azRaw.history) || {};
    const azkarDays = Object.keys(azHist).filter((d) => Array.isArray(azHist[d]) && azHist[d].length).length;
    const khatmasDone = khatmasAll().filter((k) => k.status === 'done').length;
    let challengesDone = 0;
    try {
      const cs = challengeState();
      Object.keys(cs.items || {}).forEach((id) => {
        if (cs.items[id] && cs.items[id].completedAt) challengesDone++;
      });
    } catch (e) { /* تجاهل */ }
    return {
      ayahs: ayahs, pages: pages, days: days, prayerDays: prayerDays,
      azkarDays: azkarDays, khatmasDone: khatmasDone, challengesDone: challengesDone,
      readStreak: readStreak(), prayerStreak: prayerStreak()
    };
  }

  function achievementList() {
    const t = allTotals();
    const defs = [
      { id: 'read1', icon: 'i-book', title: 'أول قراءة', desc: 'سُجّلت أول قراءة لك في المصحف', have: t.days, need: 1 },
      { id: 'ayah100', icon: 'i-book', title: 'مئة آية', desc: 'قراءة ١٠٠ آية في المصحف', have: t.ayahs, need: 100 },
      { id: 'ayah1000', icon: 'i-book', title: 'ألف آية', desc: 'قراءة ١٠٠٠ آية في المصحف', have: t.ayahs, need: 1000 },
      { id: 'read7', icon: 'i-star', title: 'أسبوع متواصل', desc: 'القراءة ٧ أيام متتالية', have: t.readStreak, need: 7 },
      { id: 'read30', icon: 'i-star', title: 'شهر من النور', desc: 'القراءة ٣٠ يومًا متتالية', have: t.readStreak, need: 30 },
      { id: 'pages40', icon: 'i-timer', title: '٤٠ صفحة', desc: 'تسجيل ٤٠ صفحة في الورد اليومي', have: t.pages, need: 40 },
      { id: 'pages100', icon: 'i-timer', title: '١٠٠ صفحة', desc: 'تسجيل ١٠٠ صفحة في الورد اليومي', have: t.pages, need: 100 },
      { id: 'khatma1', icon: 'i-mosque', title: 'أول ختمة', desc: 'إتمام ختمة كاملة من القرآن', have: t.khatmasDone, need: 1 },
      { id: 'khatma3', icon: 'i-mosque', title: 'ثلاث ختمات', desc: 'إتمام ثلاث ختمات كاملة', have: t.khatmasDone, need: 3 },
      { id: 'prayer1', icon: 'i-clock', title: 'صلوات اليوم', desc: 'تسجيل الصلوات الخمس في يوم واحد', have: t.prayerDays, need: 1 },
      { id: 'prayer7', icon: 'i-clock', title: 'أسبوع من الصلاة', desc: 'إتمام الصلوات الخمس في ٧ أيام', have: t.prayerDays, need: 7 },
      { id: 'prayer30', icon: 'i-clock', title: 'شهر من الصلاة', desc: 'إتمام الصلوات الخمس في ٣٠ يومًا', have: t.prayerDays, need: 30 },
      { id: 'azkar1', icon: 'i-beads', title: 'ورد الأذكار', desc: 'إكمال أول قسم من الأذكار', have: t.azkarDays, need: 1 },
      { id: 'azkar7', icon: 'i-beads', title: 'أسبوع من الأذكار', desc: 'إكمال الأذكار في ٧ أيام', have: t.azkarDays, need: 7 },
      { id: 'azkar30', icon: 'i-beads', title: 'حصن الشهر', desc: 'إكمال الأذكار في ٣٠ يومًا', have: t.azkarDays, need: 30 },
      { id: 'challenge1', icon: 'i-check', title: 'تحدٍّ مكتمل', desc: 'إتمام أول تحدٍّ إسلامي', have: t.challengesDone, need: 1 },
      { id: 'challenge3', icon: 'i-check', title: 'ثلاثة تحديات', desc: 'إتمام ثلاثة تحديات إسلامية', have: t.challengesDone, need: 3 }
    ];
    return defs.map((d) => {
      const have = Math.max(0, Number(d.have) || 0);
      const pct = d.need ? clamp(Math.round((have / d.need) * 100), 0, 100) : 0;
      return Object.assign({}, d, { have: have, pct: pct, unlocked: have >= d.need });
    }).sort((a, b) => (Number(b.unlocked) - Number(a.unlocked)) || (b.pct - a.pct));
  }

  function progFmtDate(key) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
    if (!m) return '—';
    try {
      return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    } catch (e) {
      return key;
    }
  }

  function progBar(label, value, max, hint) {
    const pct = max > 0 ? clamp(Math.round((value / max) * 100), 0, 100) : 0;
    return (
      '<div class="prog-goal" title="' + esc(hint || '') + '">' +
        '<div class="prog-goal-head"><span>' + esc(label) + '</span><small>' + arNum(value) + ' / ' + arNum(max) + ' — ' + arNum(pct) + '٪</small></div>' +
        '<div class="progress-track" aria-hidden="true"><span style="width:' + Math.max(pct, value > 0 ? 3 : 0) + '%"></span></div>' +
      '</div>'
    );
  }

  function renderProgressPage() {
    const statsBox = $('#progStats');
    if (!statsBox) return;
    ensureActiveKhatma();
    const t = allTotals();
    const week = rangeStats(7);
    const month = rangeStats(30);
    const goals = goalsData();

    statsBox.innerHTML = [
      ['أيام القراءة', t.days],
      ['الآيات المقروءة', t.ayahs],
      ['الصفحات المسجلة', t.pages],
      ['أيام الصلاة المكتملة', t.prayerDays],
      ['أيام الأذكار', t.azkarDays],
      ['الختمات المكتملة', t.khatmasDone]
    ].map(([label, val]) => '<div class="prog-stat"><b>' + arNum(val) + '</b><span>' + label + '</span></div>').join('');

    /* الأهداف */
    const setInput = (sel, val) => {
      const el = $(sel);
      if (el && document.activeElement !== el) el.value = String(val);
    };
    setInput('#goalWeekPages', goals.weekly.pages);
    setInput('#goalWeekPrayer', goals.weekly.prayerDays);
    setInput('#goalWeekAzkar', goals.weekly.azkarDays);
    setInput('#goalMonthPages', goals.monthly.pages);
    setInput('#goalMonthKhatmas', goals.monthly.khatmas);
    const goalRows = [
      { label: 'صفحات القرآن هذا الأسبوع', val: week.pages, target: goals.weekly.pages },
      { label: 'أيام صلاة مكتملة هذا الأسبوع', val: week.prayerDays, target: goals.weekly.prayerDays },
      { label: 'أيام أذكار مكتملة هذا الأسبوع', val: week.azkarDays, target: goals.weekly.azkarDays },
      { label: 'صفحات القرآن آخر ٣٠ يومًا', val: month.pages, target: goals.monthly.pages },
      { label: 'ختمات مكتملة آخر ٣٠ يومًا', val: month.khatmasDone, target: goals.monthly.khatmas }
    ];
    const achieved = goalRows.filter((r) => r.target <= 0 || r.val >= r.target).length;
    const goalProgress = $('#progGoalsProgress');
    if (goalProgress) goalProgress.innerHTML = goalRows.map((r) => progBar(r.label, r.val, r.target === 0 ? 1 : r.target, r.val + ' / ' + r.target)).join('');
    const goalBadge = $('#progGoalBadge');
    if (goalBadge) goalBadge.textContent = arNum(achieved) + ' من ' + arNum(goalRows.length);
    const goalNote = $('#progGoalsNote');
    if (goalNote) {
      goalNote.textContent = goals.saved
        ? 'آخر حفظ للأهداف: ' + progFmtDate(goals.updatedAt.slice(0, 10))
        : 'أهداف مقترحة — عدّلها ثم اضغط «حفظ الأهداف».';
    }

    /* التقرير */
    const rs = progRangeDays === 7 ? week : progRangeDays === 30 ? month : rangeStats(progRangeDays);
    const rangeTitle = $('#progReportTitle');
    if (rangeTitle) rangeTitle.textContent = 'آخر ' + arNum(progRangeDays) + ' يومًا';
    $$('#progRange [data-range]').forEach((btn) => {
      const on = Number(btn.getAttribute('data-range')) === progRangeDays;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const barsEl = $('#progBars');
    if (barsEl) {
      const buckets = [];
      if (progRangeDays <= 31) {
        rs.keys.forEach((day, idx) => {
          const row = readLogDay(day);
          buckets.push({
            label: idx === rs.keys.length - 1 ? 'اليوم' : arNum(Number(day.slice(8, 10))),
            value: row.ayahs + row.pages,
            hint: day + ': ' + row.ayahs + ' آية، ' + row.pages + ' صفحة'
          });
        });
      } else {
        for (let i = 0; i < rs.keys.length; i += 7) {
          const chunk = rs.keys.slice(i, i + 7);
          let value = 0, ay = 0, pg = 0;
          chunk.forEach((day) => { const row = readLogDay(day); ay += row.ayahs; pg += row.pages; value += row.ayahs + row.pages; });
          buckets.push({ label: arNum(chunk[0].slice(5).replace('-', '/')), value: value, hint: 'أسبوع يبدأ ' + chunk[0] + ': ' + ay + ' آية، ' + pg + ' صفحة' });
        }
      }
      const maxVal = Math.max.apply(null, buckets.map((b) => b.value).concat([1]));
      barsEl.innerHTML = buckets.map((b) =>
        '<span class="prog-bar' + (b.value ? '' : ' is-zero') + '" title="' + esc(b.hint) + '">' +
          '<i style="height:' + (b.value ? Math.max(6, Math.round((b.value / maxVal) * 100)) : 2) + '%"></i>' +
          '<small>' + esc(b.label) + '</small>' +
        '</span>'
      ).join('');
      barsEl.setAttribute('aria-label', 'مخطط النشاط اليومي: الآيات المقروءة والصفحات المسجلة خلال آخر ' + arNum(progRangeDays) + ' يومًا');
    }
    const reportEl = $('#progReport');
    if (reportEl) {
      const avg = rs.days ? (rs.pages / rs.days).toFixed(1) : '0';
      const rows = [
        ['أيام القراءة', arNum(rs.readDays) + ' من ' + arNum(rs.days)],
        ['الآيات المقروءة', arNum(rs.ayahs)],
        ['الصفحات المسجلة', arNum(rs.pages)],
        ['متوسط الصفحات يوميًا', arNum(avg)],
        ['أيام صلاة مكتملة', arNum(rs.prayerDays)],
        ['صلوات مسجلة', arNum(rs.prayerLogged) + ' من ' + arNum(rs.days * 5)],
        ['أيام أذكار مكتملة', arNum(rs.azkarDays)],
        ['ختمات مكتملة', arNum(rs.khatmasDone)]
      ];
      reportEl.innerHTML = rows.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('');
    }

    /* الختمات */
    const plan = wirdPlan();
    const activeEl = $('#progKhatmaActive');
    const active = activeKhatma();
    const khatmas = khatmasAll();
    const doneCount = khatmas.filter((k) => k.status === 'done').length;
    const khatmaCount = $('#progKhatmaCount');
    if (khatmaCount) khatmaCount.textContent = arNum(doneCount) + ' مكتملة';
    if (activeEl) {
      if (active) {
        const total = Math.max(1, QURAN_PAGES_TOTAL - (Number(active.startPage) || 1) + 1);
        const read = clamp(plan.currentPage - (Number(active.startPage) || 1), 0, total);
        const pct = plan.currentPage >= QURAN_PAGES_TOTAL ? 100 : Math.min(99, Math.round((read / total) * 100));
        activeEl.innerHTML =
          '<strong>الختمة الجارية</strong>' +
          '<span>بدأت في ' + esc(progFmtDate(active.startedAt)) + ' — وصلت إلى صفحة ' + arNum(plan.currentPage) + ' من ' + arNum(QURAN_PAGES_TOTAL) + ' (' + arNum(pct) + '٪) — الورد اليومي ' + arNum(plan.daily) + ' صفحة.</span>' +
          '<div class="progress-track" aria-hidden="true"><span style="width:' + Math.max(pct, 2) + '%"></span></div>' +
          '<span>لتسجيل قراءتك اليومية انتقل إلى <a href="#wird">الورد والختمة</a>.</span>';
      } else {
        activeEl.innerHTML = '<strong>لا توجد ختمة جارية</strong><span>اضغط «بدء ختمة جديدة» لتبدأ خطة ختمة من أول المصحف.</span>';
      }
    }
    const doneBtn = $('#progKhatmaDone');
    if (doneBtn) doneBtn.disabled = !active;
    const listEl = $('#progKhatmaList');
    if (listEl) {
      const finished = khatmas.filter((k) => k.status !== 'active').sort((a, b) => String(b.finishedAt || '').localeCompare(String(a.finishedAt || '')));
      if (!finished.length) {
        listEl.innerHTML = '<li><span class="muted">لا توجد ختمات مسجّلة بعد — عند إتمام الختمة ستظهر هنا.</span></li>';
      } else {
        listEl.innerHTML = finished.map((k) => {
          const tag = k.status === 'done' ? 'مكتملة' : 'متوقفة';
          return (
            '<li><span>بدأت ' + esc(progFmtDate(k.startedAt)) + ' <small>• ' + esc(k.status === 'done' ? 'أُتمّت ' : 'توقفت ') + esc(progFmtDate(k.finishedAt)) + '</small></span>' +
            '<span class="prog-tag">' + tag + '</span></li>'
          );
        }).join('');
      }
    }

    /* سجل الصلوات */
    const prayerGrid = $('#progPrayerGrid');
    if (prayerGrid) {
      const log = prayerLog();
      const keys = rangeKeys(7).reverse();
      let html = '<div class="prog-prayer-row"><strong>اليوم</strong>' + PRAYER_ORDER.map((p) => '<span>' + p[1] + '</span>').join('') + '</div>';
      keys.forEach((day) => {
        const row = log[day] && typeof log[day] === 'object' ? log[day] : {};
        const all = PRAYER_ORDER.every((p) => row[p[0]] === true);
        html +=
          '<div class="prog-prayer-row"><strong>' + (day === dayKeyOf(new Date()) ? 'اليوم' : arabicDay(day)) + '</strong>' +
          PRAYER_ORDER.map((p) => {
            const on = row[p[0]] === true;
            return '<span class="prog-prayer-cell' + (on ? ' is-on' : '') + (all ? ' is-day-all' : '') + '" title="' + p[1] + ' — ' + day + '">' + (on ? '✓' : '·') + '</span>';
          }).join('') + '</div>';
      });
      prayerGrid.innerHTML = html;
    }
    const prayerStreakEl = $('#progPrayerStreak');
    if (prayerStreakEl) prayerStreakEl.textContent = dayWord(prayerStreak());

    /* الأذكار */
    const azBadge = $('#progAzkarBadge');
    const doneToday = AZKAR.filter((cat) => cat.items.every((item, i) => (state.azkarCounts[zikrKey(cat.id, i)] || 0) >= item.repeat)).length;
    if (azBadge) azBadge.textContent = arNum(doneToday) + ' من ' + arNum(AZKAR.length) + ' اليوم';
    const azToday = $('#progAzkarToday');
    if (azToday) {
      azToday.innerHTML = 'أقسام اليوم: ' + AZKAR.map((cat) => {
        const done = cat.items.every((item, i) => (state.azkarCounts[zikrKey(cat.id, i)] || 0) >= item.repeat);
        return '<span class="chip' + (done ? ' is-on' : '') + '">' + (done ? '✓ ' : '') + esc(cat.name) + '</span>';
      }).join('');
    }
    const azDays = $('#progAzkarDays');
    if (azDays) {
      const rawAz = azkarRaw();
      const hist = (rawAz && rawAz.history) || {};
      azDays.innerHTML = rangeKeys(7).map((day) => {
        const list = Array.isArray(hist[day]) ? hist[day] : [];
        return '<span class="prog-azkar-day"><b>' + (list.length ? arNum(list.length) : '—') + '</b><span>' + (day === dayKeyOf(new Date()) ? 'اليوم' : arabicDay(day)) + '</span></span>';
      }).join('');
    }

    /* سجل القراءة */
    const readLogEl = $('#progReadLog');
    if (readLogEl) {
      readLogEl.innerHTML = rangeKeys(7).reverse().map((day) => {
        const row = readLogDay(day);
        const txt = row.ayahs || row.pages
          ? arNum(row.ayahs) + ' آية · ' + arNum(row.pages) + ' صفحة'
          : 'لا تسجيل';
        return '<div class="prog-readlog-row"><span>' + (day === dayKeyOf(new Date()) ? 'اليوم' : arabicDay(day)) + ' <small>' + esc(progFmtDate(day)) + '</small></span><small>' + txt + '</small></div>';
      }).join('');
    }
    const readStreakEl = $('#progReadStreak');
    if (readStreakEl) readStreakEl.textContent = dayWord(readStreak());

    /* الإنجازات */
    const ach = achievementList();
    const unlocked = ach.filter((a) => a.unlocked).length;
    const achCount = $('#progAchCount');
    if (achCount) achCount.textContent = arNum(unlocked) + ' من ' + arNum(ach.length);
    const achGrid = $('#progAchGrid');
    if (achGrid) {
      achGrid.innerHTML = ach.map((a) =>
        '<div class="prog-ach ' + (a.unlocked ? 'is-unlocked' : 'is-locked') + '">' +
          '<span class="feature-icon"><svg aria-hidden="true" focusable="false" class="icon"><use href="#' + a.icon + '"></use></svg></span>' +
          '<div><strong>' + (a.unlocked ? '🏅 ' : '') + esc(a.title) + '</strong><small>' + esc(a.desc) + '</small>' +
          (a.unlocked ? '' : '<div class="prog-ach-bar" aria-hidden="true"><span style="width:' + a.pct + '%"></span></div><small>' + arNum(Math.min(a.have, a.need)) + ' / ' + arNum(a.need) + '</small>') +
          '</div>' +
        '</div>'
      ).join('');
    }
  }

  function initDashboard() {
    const range = $('#progRange');
    if (range) {
      range.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-range]');
        if (!btn) return;
        const val = Number(btn.getAttribute('data-range'));
        if ([7, 30, 90].indexOf(val) === -1) return;
        progRangeDays = val;
        renderProgressPage();
      });
    }
    const saveGoals = $('#progGoalsSave');
    if (saveGoals) {
      saveGoals.addEventListener('click', () => {
        const val = (sel, def, min, max) => {
          const n = Math.round(Number(($(sel) || {}).value));
          return isFinite(n) && ($(sel) || {}).value !== '' ? clamp(n, min, max) : def;
        };
        const g = {
          weekly: {
            pages: val('#goalWeekPages', 28, 1, 604),
            prayerDays: val('#goalWeekPrayer', 7, 1, 7),
            azkarDays: val('#goalWeekAzkar', 7, 1, 7)
          },
          monthly: {
            pages: val('#goalMonthPages', 120, 1, 2000),
            khatmas: val('#goalMonthKhatmas', 1, 0, 31)
          },
          updatedAt: new Date().toISOString()
        };
        Store.set(GOALS_KEY, g);
        renderProgressPage();
        toast('تم حفظ أهدافك');
        if (typeof syncRun === 'function') syncRun(false).catch(() => {});
      });
    }
    const kNew = $('#progKhatmaNew');
    if (kNew) {
      kNew.addEventListener('click', () => {
        if (!window.confirm('بدء ختمة جديدة من أول المصحف؟ إن كانت هناك ختمة جارية ستُسجَّل كمتوقفة.')) return;
        startNewKhatma();
        if (typeof syncRun === 'function') syncRun(false).catch(() => {});
      });
    }
    const kDone = $('#progKhatmaDone');
    if (kDone) {
      kDone.addEventListener('click', () => {
        if (!activeKhatma()) { toast('لا توجد ختمة جارية لتسجيل إتمامها'); return; }
        if (!window.confirm('هل أتممت الختمة كاملة؟')) return;
        if (completeActiveKhatma(false)) {
          toast('مبروك! سُجّلت الختمة في سجلك');
          if (typeof syncRun === 'function') syncRun(false).catch(() => {});
        }
        renderProgressPage();
      });
    }
  }

  /* ------------------------- المكتبة الإسلامية (v89) ------------------------- */

  const LIB_SECTIONS = [
    { id: 'all', name: 'كل الكتب' },
    { id: 'tafsir', name: 'التفسير', desc: 'كتب التفسير المسندة إلى مؤلفيها' },
    { id: 'hadith', name: 'الحديث', desc: 'الصحيحان والأربعون النووية والقدسية والدهلوية بنصوصها ودرجاتها' },
    { id: 'sunan', name: 'السنن', desc: 'السنن الأربعة وموطأ الإمام مالك بنصوصها ودرجاتها' },
    { id: 'fiqh', name: 'الفقه', desc: 'مواد فقهية منشورة بمصادرها' },
    { id: 'seerah', name: 'السيرة', desc: 'السيرة النبوية من الصحيحين' },
    { id: 'aqeedah', name: 'العقيدة', desc: 'العقيدة وأسماء الله الحسنى بأدلتها' },
    { id: 'library', name: 'مختارات', desc: 'مختارات إيمانية من الكتاب والسنة' }
  ];
  const LIB_HADITH_AUTHORS = {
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
  const LIB_SUNAN_KEYS = ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'malik'];
  const LIB_STATE = { section: 'all', q: '', favOnly: false };
  const LIB_READER = { bookId: '', q: '', surah: 1, hadithPage: 1, topic: 'all', chapter: 'all', reqSeq: 0, hashPart: '' };
  let libTafsirData = null;
  let LIB_HADITH = null;
  let LIB_SEERAH = null;

  function libSection(id) {
    return LIB_SECTIONS.find((s) => s.id === id) || null;
  }
  function libSectionName(id) {
    const s = libSection(id);
    return s ? s.name : '';
  }
  function libSectionDesc(id) {
    const s = libSection(id);
    return s && s.desc ? s.desc : '';
  }
  function libSeerahDef() {
    const extra = window.LIBRARY_EXTRA;
    return extra && extra.seerah && Array.isArray(extra.seerah.chapters) ? extra.seerah : null;
  }
  function libDigits(s) {
    return String(s || '')
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/\D/g, '');
  }

  function libCatalog() {
    const out = [];
    (window.TAFSIRS || []).forEach((t) => {
      out.push({
        id: 'tafsir-' + t.slug,
        section: 'tafsir',
        type: 'tafsir',
        edition: t.slug,
        title: t.name,
        author: t.author || '',
        desc: 'تفسير ' + t.name + ' كاملًا على مدار سور القرآن الكريم، يُعرض آيةً آية مع نص الآية ويمكن البحث داخل كل سورة.',
        source: 'tafsir_api (spa5k) — ' + t.name + (t.author ? ' — ' + t.author : ''),
        countLabel: '١١٤ سورة',
        keywords: 'تفسير ' + t.name + ' ' + (t.author || '')
      });
    });
    const cat = window.SUNNAH_CATALOG;
    if (cat && Array.isArray(cat.books)) {
      cat.books.forEach((b) => {
        out.push({
          id: 'hadith-' + b.key,
          section: LIB_SUNAN_KEYS.indexOf(b.key) > -1 ? 'sunan' : 'hadith',
          type: 'hadith',
          bookKey: b.key,
          title: b.name,
          author: LIB_HADITH_AUTHORS[b.key] || '',
          desc: 'نصوص ' + b.name + ' كاملة مع أرقام الأحاديث ودرجاتها كما وردت في المصدر، وفهرس موضوعي للأبواب وبحث داخلي والانتقال إلى أي حديث برقمه.',
          source: 'hadith-api (fawazahmed0) عن sunnah.com — ' + b.name,
          countLabel: arNum(b.count || 0) + ' حديثًا',
          keywords: b.name + ' ' + (b.short || '') + ' ' + (LIB_HADITH_AUTHORS[b.key] || '')
        });
      });
    }
    const seerah = libSeerahDef();
    if (seerah) {
      const total = seerah.chapters.reduce((a, c) => a + ((c.items && c.items.length) || 0), 0);
      out.push({
        id: seerah.id || 'seerah-sahihayn',
        section: 'seerah',
        type: 'seerah',
        title: seerah.title,
        author: seerah.author || '',
        desc: seerah.desc || '',
        source: seerah.source || '',
        countLabel: arNum(total) + ' حديثًا في ' + arNum(seerah.chapters.length) + ' أبواب',
        keywords: seerah.title + ' ' + (seerah.author || '') + ' السيرة النبوية'
      });
    }
    const dbDefs = [
      { id: 'db-fiqh', section: 'fiqh', dbSection: 'fiqh', title: 'الفقه وأحكام العبادات', desc: 'مواد منشورة بعد التحقق من مصادرها في الطهارة والصلاة والصيام والزكاة والحج وأركان الإسلام.', keywords: 'الفقه العبادات الطهاره الصلاه الصيام الزكاه الحج' },
      { id: 'db-aqeedah', section: 'aqeedah', dbSection: 'aqeedah', title: 'العقيدة — مواد محررة', desc: 'مواد منشورة في العقيدة بعد التحقق من مصادرها.', keywords: 'العقيده الايمان التوحيد' },
      { id: 'db-names', section: 'aqeedah', dbSection: 'names', title: 'أسماء الله الحسنى', desc: 'أسماء الله الحسنى الواردة في القرآن الكريم بأدلتها من آياتها، منشورة بمصادرها.', keywords: 'اسماء الله الحسنى العقيده التوحيد' },
      { id: 'db-seerah', section: 'seerah', dbSection: 'seerah', title: 'السيرة النبوية — مواد محررة', desc: 'مواد منشورة في السيرة النبوية بعد التحقق من مصادرها.', keywords: 'السيره النبويه' },
      { id: 'db-library', section: 'library', dbSection: 'library', title: 'مختارات إيمانية من الكتاب والسنة', desc: 'مختارات من الآيات والأحاديث في التلاوة والإخلاص والذكر وحسن الخلق وبر الوالدين، بمصادرها.', keywords: 'مختارات ايمانيات الوالدين الاخلاص الذكر' }
    ];
    dbDefs.forEach((d) => {
      const items = (ADMIN_EXTRAS.content || []).filter((c) => c.section === d.dbSection);
      if (!items.length) return;
      out.push({
        id: d.id,
        section: d.section,
        type: 'db',
        dbSection: d.dbSection,
        title: d.title,
        author: 'فريق تحرير نور الإسلام',
        desc: d.desc,
        source: 'مواد منشورة من لوحة الإدارة بمصادرها — مجموعة «' + (CONTENT_SECTIONS[d.dbSection] || d.dbSection) + '»',
        countLabel: arNum(items.length) + ' مادة',
        keywords: d.keywords,
        items: items
      });
    });
    return out;
  }

  function libraryBookHash() {
    const raw = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    const parts = raw.split('/');
    return { id: parts[0] === 'library' && parts[1] ? parts[1] : '', part: parts[0] === 'library' && parts[2] ? parts.slice(2).join('/') : '' };
  }

  function libraryBookFromHash() {
    return libraryBookHash().id;
  }

  function libFavIds() {
    const raw = Store.get('libFavs', []);
    if (!Array.isArray(raw)) return [];
    const out = [];
    raw.forEach((x) => { if (typeof x === 'string' && x && out.indexOf(x) === -1) out.push(x); });
    return out.slice(0, 200);
  }

  function libIsFav(id) {
    return !!id && libFavIds().indexOf(id) > -1;
  }

  function libToggleFav(id) {
    const list = libFavIds();
    const i = list.indexOf(id);
    if (i > -1) list.splice(i, 1);
    else list.unshift(id);
    Store.set('libFavs', list.slice(0, 200));
    return i === -1;
  }

  function libLastMap() {
    const raw = Store.get('libLast', {});
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  }

  function libSaveLast(book) {
    if (!book || !book.id) return;
    const map = libLastMap();
    const rec = { at: Date.now() };
    if (book.type === 'tafsir') rec.surah = LIB_READER.surah;
    else if (book.type === 'hadith') { rec.topic = LIB_READER.topic; rec.hadithPage = LIB_READER.hadithPage; }
    else rec.chapter = LIB_READER.chapter;
    map[book.id] = rec;
    const out = {};
    Object.keys(map).sort((a, b) => (Number(map[b] && map[b].at) || 0) - (Number(map[a] && map[a].at) || 0)).slice(0, 40).forEach((k) => { out[k] = map[k]; });
    Store.set('libLast', out);
  }

  function libRestoreLast(book) {
    const rec = libLastMap()[book.id];
    if (!rec || typeof rec !== 'object') return '';
    if (book.type === 'tafsir') {
      const n = clamp(Number(rec.surah) || 1, 1, 114);
      if (n <= 1) return '';
      LIB_READER.surah = n;
      return 'سورة ' + ((SURAH_META[n - 1] || {}).name || '');
    }
    if (book.type === 'hadith') {
      const topics = ((window.SUNNAH_CATALOG || {}).topics || []);
      const topicOk = typeof rec.topic === 'string' && rec.topic !== 'all' && topics.some((t) => t.id === rec.topic);
      LIB_READER.topic = topicOk ? rec.topic : 'all';
      LIB_READER.hadithPage = Math.max(1, Number(rec.hadithPage) || 1);
      if (!topicOk && LIB_READER.hadithPage <= 1) return '';
      const t = topics.find((x) => x.id === LIB_READER.topic);
      return 'الصفحة ' + arNum(LIB_READER.hadithPage) + (t ? ' — موضوع: ' + t.name : '');
    }
    if (typeof rec.chapter === 'string' && rec.chapter && rec.chapter !== 'all') {
      if (book.type === 'seerah') {
        const def = libSeerahDef();
        const ch = def ? def.chapters.find((c) => c.id === rec.chapter) : null;
        if (!ch) return '';
        LIB_READER.chapter = ch.id;
        return 'باب: ' + ch.title;
      }
      const items = Array.isArray(book.items) ? book.items : [];
      const it = items.find((x) => String(x.id) === rec.chapter);
      if (!it) return '';
      LIB_READER.chapter = String(it.id);
      return it.title || '';
    }
    return '';
  }

  function libCurrentPart(book) {
    if (book.type === 'tafsir') return LIB_READER.surah > 1 ? String(LIB_READER.surah) : '';
    if (book.type === 'hadith') {
      if (LIB_READER.topic !== 'all') return 't:' + LIB_READER.topic;
      if (LIB_READER.hadithPage > 1) return 'p:' + LIB_READER.hadithPage;
      return '';
    }
    return LIB_READER.chapter !== 'all' ? 'c:' + encodeURIComponent(LIB_READER.chapter) : '';
  }

  function libSyncHash(book) {
    const part = libCurrentPart(book);
    LIB_READER.hashPart = part;
    const raw = '#library/' + book.id + (part ? '/' + part : '');
    if (location.hash !== raw && history.replaceState) {
      try { history.replaceState(null, '', raw); } catch (e) {}
    }
  }

  function libApplyPart(book, part) {
    if (!part) return false;
    if (book.type === 'tafsir') {
      const n = Number(libDigits(part));
      if (n >= 1 && n <= 114) { LIB_READER.surah = n; return true; }
      return false;
    }
    if (book.type === 'hadith') {
      if (part.indexOf('t:') === 0) {
        const id = part.slice(2);
        const topics = ((window.SUNNAH_CATALOG || {}).topics || []);
        if (!topics.some((t) => t.id === id)) return false;
        LIB_READER.topic = id;
        LIB_READER.hadithPage = 1;
        return true;
      }
      if (part.indexOf('p:') === 0) {
        const n = Number(libDigits(part.slice(2)));
        if (n >= 1) { LIB_READER.hadithPage = n; return true; }
      }
      return false;
    }
    if (part.indexOf('c:') === 0) {
      LIB_READER.chapter = decodeURIComponent(part.slice(2)) || 'all';
      return true;
    }
    return false;
  }

  function libShareUrl(book) {
    const base = location.origin + location.pathname;
    const part = libCurrentPart(book);
    return base + '#library/' + book.id + (part ? '/' + part : '');
  }

  function libShareBook(book) {
    const url = libShareUrl(book);
    const done = () => toast('تم نسخ رابط الكتاب مع موضع القراءة الحالي');
    const fail = () => toast('تعذر نسخ الرابط — انسخه يدويًا: ' + url, 4500);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, () => fallbackCopyText(url, done, fail));
    } else {
      fallbackCopyText(url, done, fail);
    }
  }

  function libPaintFavUI(book) {
    const fav = !!(book && libIsFav(book.id));
    const btn = $('#libFavBtn');
    if (btn) {
      btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
      btn.classList.toggle('is-fav', fav);
      const lbl = $('#libFavBtnLabel');
      if (lbl) lbl.textContent = fav ? 'في المفضلة' : 'أضف للمفضلة';
      btn.title = fav ? 'إزالة الكتاب من قائمة المفضلة' : 'إضافة الكتاب إلى قائمة المفضلة';
    }
    const filter = $('#libFavFilter');
    const count = $('#libFavCount');
    const favN = libFavIds().length;
    if (count) count.textContent = favN ? '(' + arNum(favN) + ')' : '';
    if (filter) {
      filter.setAttribute('aria-pressed', LIB_STATE.favOnly ? 'true' : 'false');
      filter.classList.toggle('is-active', !!LIB_STATE.favOnly);
    }
  }

  function libraryBookCard(b) {
    const fav = libIsFav(b.id);
    return '<article class="card lib-book" data-book="' + esc(b.id) + '">' +
      '<div class="lib-book-top"><span class="lib-tag">' + esc(libSectionName(b.section)) + '</span><span class="lib-book-count">' + esc(b.countLabel || '') + '</span></div>' +
      '<h2 class="lib-book-title"><a href="#library/' + esc(b.id) + '">' + esc(b.title) + '</a></h2>' +
      (b.author ? '<p class="lib-book-author">' + esc(b.author) + '</p>' : '') +
      '<p class="lib-book-desc">' + esc(b.desc || '') + '</p>' +
      '<p class="source-note lib-book-source">المصدر: ' + esc(b.source || '') + '</p>' +
      '<div class="lib-book-actions">' +
        '<a class="btn btn-gold lib-read-btn" href="#library/' + esc(b.id) + '">اقرأ الكتاب</a>' +
        '<a class="btn btn-ghost" href="library/' + esc(b.id) + '/">صفحة مستقلة</a>' +
        '<button class="btn btn-ghost lib-fav-card' + (fav ? ' is-fav' : '') + '" type="button" data-lib-fav="' + esc(b.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" title="' + (fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة') + '"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-star"></use></svg><span>' + (fav ? 'في المفضلة' : 'المفضلة') + '</span></button>' +
      '</div>' +
    '</article>';
  }

  function renderLibraryCatalog(books) {
    const tabs = $('#libTabs');
    const grid = $('#libGrid');
    const empty = $('#libEmpty');
    const hint = $('#libHint');
    if (!tabs || !grid) return;
    const sec = LIB_SECTIONS.some((s) => s.id === LIB_STATE.section) ? LIB_STATE.section : 'all';
    LIB_STATE.section = sec;
    tabs.innerHTML = LIB_SECTIONS.map((s) => {
      const n = s.id === 'all' ? books.length : books.filter((b) => b.section === s.id).length;
      return '<button class="lib-tab' + (s.id === sec ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (s.id === sec ? 'true' : 'false') + '" data-lib-sec="' + esc(s.id) + '">' + esc(s.name) + '<span class="lib-tab-count">' + arNum(n) + '</span></button>';
    }).join('');
    const q = sunnahNorm(LIB_STATE.q || '');
    const favOnly = !!LIB_STATE.favOnly;
    const list = books.filter((b) => {
      if (sec !== 'all' && b.section !== sec) return false;
      if (favOnly && !libIsFav(b.id)) return false;
      if (!q) return true;
      return sunnahNorm([b.title, b.author, b.desc, b.keywords, libSectionName(b.section), b.source].join(' ')).indexOf(q) > -1;
    });
    if (favOnly) {
      const favOrder = libFavIds();
      list.sort((a, b) => favOrder.indexOf(a.id) - favOrder.indexOf(b.id));
    }
    if (hint) {
      let h = 'معروض: ' + arNum(list.length) + ' من ' + arNum(books.length) + ' كتابًا ومادة.';
      if (favOnly) h += ' (المفضلة فقط)';
      if (syncConfig() && !ADMIN_EXTRAS.loaded) h += ' جارٍ تحميل المحتوى المنشور…';
      hint.textContent = h;
    }
    libPaintFavUI(null);
    if (!list.length) {
      grid.innerHTML = '';
      if (empty) {
        empty.hidden = false;
        empty.innerHTML = '<strong>' + (q ? 'لا توجد كتب تطابق بحثك.' : favOnly ? 'لا توجد كتب في المفضلة بعد.' : 'لا توجد كتب في هذا القسم بعد.') + '</strong><p>' + (q ? 'جرّب كلمة أخرى أو اختر «كل الكتب».' : favOnly ? 'اضغط زر «المفضلة» على أي كتاب لإضافته هنا.' : 'أقسام التفسير والحديث والسنن تعمل دائمًا، وأقسام الفقه والعقيدة تظهر فيها المواد المنشورة بمصادرها من لوحة الإدارة.') + '</p>';
      }
    } else {
      if (empty) empty.hidden = true;
      grid.innerHTML = list.map(libraryBookCard).join('');
    }
  }

  function renderLibraryPage() {
    const page = $('#library');
    if (!page) return;
    const catalogBox = $('#libraryCatalog');
    const reader = $('#libraryReader');
    if (!catalogBox || !reader) return;
    const books = libCatalog();
    const loc = libraryBookHash();
    const book = loc.id ? books.find((b) => b.id === loc.id) : null;
    if (book) {
      catalogBox.hidden = true;
      reader.hidden = false;
      openLibraryBook(book, loc.part);
      return;
    }
    LIB_READER.bookId = '';
    reader.hidden = true;
    catalogBox.hidden = false;
    renderLibraryCatalog(books);
  }

  function openLibraryBook(book, part) {
    part = part || '';
    if (LIB_READER.bookId !== book.id) {
      LIB_READER.bookId = book.id;
      LIB_READER.q = '';
      LIB_READER.surah = 1;
      LIB_READER.hadithPage = 1;
      LIB_READER.topic = 'all';
      LIB_READER.chapter = 'all';
      LIB_READER.hashPart = '';
      const bs = $('#libBookSearch');
      if (bs) bs.value = '';
      if (part) {
        if (libApplyPart(book, part)) toast('تم فتح الموضع المشار إليه في الرابط');
        LIB_READER.hashPart = part;
      } else {
        const note = libRestoreLast(book);
        if (note) toast('تمت استعادة آخر موضع قراءة في ' + book.title + ' — ' + note, 3600);
      }
    } else if (part && part !== LIB_READER.hashPart) {
      if (libApplyPart(book, part)) toast('تم فتح الموضع المشار إليه في الرابط');
      LIB_READER.hashPart = part;
    }
    LIB_READER.q = LIB_READER.q || '';
    libPaintFavUI(book);
    libSaveLast(book);
    const sec = $('#libBookSection'); if (sec) sec.textContent = 'المكتبة الإسلامية — ' + libSectionName(book.section);
    const title = $('#libBookTitle'); if (title) title.textContent = book.title;
    const meta = $('#libBookMeta'); if (meta) meta.textContent = [book.author, book.countLabel].filter(Boolean).join(' • ');
    const src = $('#libBookSource'); if (src) src.textContent = 'المصدر: ' + (book.source || 'غير محدد');
    const stand = $('#libStandalone'); if (stand) stand.setAttribute('href', 'library/' + book.id + '/');
    if (book.type === 'tafsir') renderTafsirReader(book);
    else if (book.type === 'hadith') renderHadithReader(book);
    else if (book.type === 'seerah') renderSeerahReader(book);
    else renderDbReader(book);
  }

  function renderLibraryChapterSelect(options, value) {
    const sel = $('#libBookChapter');
    if (!sel) return;
    sel.innerHTML = options.map((o) => '<option value="' + esc(String(o.value)) + '"' + (String(o.value) === String(value) ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('');
  }

  function libraryErrorHTML(title, text) {
    return '<div class="card content-empty"><strong>' + esc(title) + '</strong><p>' + esc(text) + '</p><button class="btn btn-gold" type="button" id="libRetry">إعادة المحاولة</button></div>';
  }

  function renderTafsirReader(book) {
    const surah = clamp(Number(LIB_READER.surah) || 1, 1, 114);
    LIB_READER.surah = surah;
    renderLibraryChapterSelect(SURAH_META.map((s, i) => ({ value: i + 1, label: 'سورة ' + s.name + ' — ' + arNum(s.count) + ' آية' })), surah);
    const body = $('#libReaderBody');
    const pager = $('#libPager');
    if (pager) {
      pager.hidden = false;
      pager.innerHTML = '<button class="btn btn-ghost" type="button" id="libPrevSurah"' + (surah <= 1 ? ' disabled' : '') + '>السورة السابقة</button>' +
        '<span class="lib-pager-info">سورة ' + esc(SURAH_META[surah - 1].name) + ' — ' + esc(book.title) + '</span>' +
        '<button class="btn btn-ghost" type="button" id="libNextSurah"' + (surah >= 114 ? ' disabled' : '') + '>السورة التالية</button>';
    }
    if (!body) return;
    body.innerHTML = '<p class="panel-hint">جارٍ تحميل التفسير…</p>';
    libTafsirData = null;
    const seq = ++LIB_READER.reqSeq;
    Promise.all([
      ensureQuran().catch(() => null),
      fetchTafsirEdition(book.edition, surah)
    ]).then(([quran, map]) => {
      if (seq !== LIB_READER.reqSeq || LIB_READER.bookId !== book.id) return;
      libTafsirData = { bookId: book.id, surah: surah, map: map, quran: quran || window.QURAN_TEXT || null };
      renderTafsirBody(book);
    }).catch(() => {
      if (seq !== LIB_READER.reqSeq || LIB_READER.bookId !== book.id) return;
      body.innerHTML = libraryErrorHTML('تعذر تحميل التفسير الآن.', 'نص التفسير يُجلب من خدمة tafsir_api الخارجية ويحتاج إلى اتصال بالإنترنت. تحقق من الاتصال ثم أعد المحاولة.');
    });
  }

  function renderTafsirBody(book) {
    const body = $('#libReaderBody');
    if (!body || !libTafsirData || libTafsirData.bookId !== book.id) return;
    const surah = libTafsirData.surah;
    const map = libTafsirData.map;
    const quran = libTafsirData.quran;
    const meta = SURAH_META[surah - 1] || { name: '', count: 0 };
    const q = sunnahNorm(LIB_READER.q || '');
    const verses = (quran && quran[surah - 1]) || [];
    const rows = [];
    for (let n = 1; n <= (meta.count || verses.length); n++) {
      const ayah = verses[n - 1] || '';
      const text = plainTafsir(map[n] || '');
      if (!text) continue;
      if (q && sunnahNorm(ayah + ' ' + text).indexOf(q) === -1) continue;
      rows.push({ n: n, ayah: ayah, text: text });
    }
    if (!rows.length) {
      body.innerHTML = '<div class="card content-empty"><strong>' + (q ? 'لا نتائج داخل هذه السورة.' : 'لا يتوفر تفسير هذه السورة في هذه النسخة.') + '</strong><p>' + (q ? 'جرّب كلمة أخرى أو امسح البحث لعرض السورة كاملة.' : 'اختر سورة أخرى من الفهرس.') + '</p></div>';
      return;
    }
    body.innerHTML = '<p class="panel-hint">' + (q ? 'نتائج البحث داخل سورة ' + esc(meta.name) + ': ' + arNum(rows.length) + ' آية' : 'سورة ' + esc(meta.name) + ' — ' + arNum(rows.length) + ' آية') + '</p>' +
      rows.map((r) =>
        '<article class="lib-ayah">' +
          '<div class="lib-ayah-head">' +
            '<span class="lib-ayah-num">' + arNum(r.n) + '</span>' +
            (r.ayah ? '<p class="lib-ayah-text">' + esc(r.ayah) + '</p>' : '') +
          '</div>' +
          '<div class="lib-ayah-tafsir">' + r.text.split(/\n+/).filter((p) => p.trim()).map((p) => '<p>' + esc(p.trim()) + '</p>').join('') + '</div>' +
        '</article>'
      ).join('');
  }

  function libraryHadithCard(key, item) {
    const b = sunnahBook(key);
    const name = (b && b.name) || key;
    return '<article class="card sunnah-card lib-hadith" data-hadith="' + esc(key + ':' + item.n) + '">' +
      '<div class="sunnah-card-top"><span class="sunnah-card-book">' + sunnahEsc(name) + '</span>' +
      '<span class="sunnah-card-num">الحديث ' + sunnahNum(item.n) + '</span></div>' +
      '<p class="sunnah-card-text">' + sunnahEsc(item.t) + '</p>' +
      '<div class="sunnah-card-grade">' + sunnahGradeHTML(key, item.g) + '</div>' +
      '<div class="lib-hadith-actions">' +
        '<a class="text-btn" href="#sunnah/' + esc(key) + '/' + item.n + '">فتح في صفحة السنة</a>' +
        '<a class="text-btn" href="' + sunnahShaLink(key, item.n) + '" target="_blank" rel="noopener">المصدر على sunnah.com</a>' +
      '</div>' +
    '</article>';
  }

  function renderHadithReader(book) {
    const body = $('#libReaderBody');
    const pager = $('#libPager');
    if (pager) pager.hidden = true;
    if (body) body.innerHTML = '<p class="panel-hint">جارٍ تحميل كتاب ' + esc(book.title) + '…</p>';
    const seq = ++LIB_READER.reqSeq;
    sunnahLoadBook(book.bookKey).then((bk) => {
      if (seq !== LIB_READER.reqSeq || LIB_READER.bookId !== book.id) return;
      const cat = window.SUNNAH_CATALOG;
      const topics = (cat && Array.isArray(cat.topics)) ? cat.topics : [];
      const counts = {};
      topics.forEach((t) => {
        let c = 0;
        const kws = (t.kw || []).map((k) => sunnahNorm(k)).filter(Boolean);
        bk.items.forEach((it) => { if (kws.some((k) => it.nt.indexOf(k) > -1)) c++; });
        counts[t.id] = c;
      });
      LIB_HADITH = { bookId: book.id, items: bk.items, topics: topics, counts: counts };
      const opts = [{ value: 'all', label: 'كل الأحاديث (' + arNum(bk.items.length) + ')' }].concat(topics.map((t) => ({ value: 'topic:' + t.id, label: 'موضوع: ' + t.name + ' — ' + arNum(counts[t.id] || 0) + ' نتيجة' })));
      renderLibraryChapterSelect(opts, LIB_READER.topic === 'all' ? 'all' : 'topic:' + LIB_READER.topic);
      renderHadithBody(book);
    }).catch(() => {
      if (seq !== LIB_READER.reqSeq || LIB_READER.bookId !== book.id) return;
      if (body) body.innerHTML = libraryErrorHTML('تعذر تحميل نص الكتاب الآن.', 'ملف الكتاب المحلي غير متاح، وتحتاج النسخة الأولى منه إلى اتصال بالإنترنت ثم يُخزَّن للعمل دون إنترنت.');
    });
  }

  function renderHadithBody(book) {
    const body = $('#libReaderBody');
    const pager = $('#libPager');
    if (!body || !LIB_HADITH || LIB_HADITH.bookId !== book.id) return;
    const pageSize = 20;
    const q = sunnahNorm(LIB_READER.q || '');
    let kw = null;
    if (LIB_READER.topic !== 'all') {
      const t = LIB_HADITH.topics.find((x) => x.id === LIB_READER.topic);
      if (t) kw = (t.kw || []).map((k) => sunnahNorm(k)).filter(Boolean);
    }
    const list = LIB_HADITH.items.filter((it) => {
      if (kw && kw.length && !kw.some((k) => it.nt.indexOf(k) > -1)) return false;
      if (q && it.nt.indexOf(q) === -1) return false;
      return true;
    });
    const pages = Math.max(1, Math.ceil(list.length / pageSize));
    LIB_READER.hadithPage = clamp(Number(LIB_READER.hadithPage) || 1, 1, pages);
    const page = LIB_READER.hadithPage;
    const slice = list.slice((page - 1) * pageSize, page * pageSize);
    if (!list.length) {
      body.innerHTML = '<div class="card content-empty"><strong>لا نتائج داخل هذا الكتاب.</strong><p>جرّب كلمة أخرى أو اختر «كل الأحاديث» من الفهرس.</p></div>';
      if (pager) pager.hidden = true;
      return;
    }
    body.innerHTML = '<p class="panel-hint">' + (q || LIB_READER.topic !== 'all' ? 'نتائج داخل الكتاب: ' + arNum(list.length) + ' حديثًا' : 'إجمالي أحاديث الكتاب: ' + arNum(list.length)) + (pages > 1 ? ' — الصفحة ' + arNum(page) + ' من ' + arNum(pages) : '') + '</p>' +
      '<div class="lib-jump">' +
        '<label class="lib-jump-label"><span>انتقل إلى حديث رقم</span><input type="search" id="libJumpNum" inputmode="numeric" placeholder="اكتب رقم الحديث" aria-label="انتقل إلى حديث رقم" autocomplete="off" /></label>' +
        '<button class="btn btn-ghost" type="button" id="libJumpGo">انتقال</button>' +
      '</div>' +
      slice.map((it) => libraryHadithCard(book.bookKey, it)).join('');
    if (pager) {
      pager.hidden = false;
      pager.innerHTML = '<button class="btn btn-ghost" type="button" data-lib-hpage="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>السابق</button>' +
        '<span class="lib-pager-info">صفحة ' + arNum(page) + ' من ' + arNum(pages) + '</span>' +
        '<button class="btn btn-ghost" type="button" data-lib-hpage="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>التالي</button>';
    }
  }

  function libJumpToHadith(book) {
    if (!LIB_HADITH || LIB_HADITH.bookId !== book.id) return;
    const inp = $('#libJumpNum');
    const num = Number(libDigits(inp && inp.value));
    if (!num) { toast('اكتب رقم الحديث أولًا'); return; }
    const idx = LIB_HADITH.items.findIndex((it) => it.n === num);
    if (idx === -1) { toast('رقم الحديث ' + arNum(num) + ' غير موجود في ' + book.title); return; }
    LIB_READER.topic = 'all';
    LIB_READER.q = '';
    LIB_READER.hadithPage = Math.floor(idx / 20) + 1;
    libSaveLast(book);
    libSyncHash(book);
    const bs = $('#libBookSearch'); if (bs) bs.value = '';
    const sel = $('#libBookChapter'); if (sel) sel.value = 'all';
    renderHadithBody(book);
    const el = document.querySelector('#libReaderBody [data-hadith="' + book.bookKey + ':' + num + '"]');
    if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    toast('الحديث ' + arNum(num) + ' — ' + book.title);
  }

  function renderSeerahReader(book) {
    const body = $('#libReaderBody');
    const pager = $('#libPager');
    if (pager) pager.hidden = true;
    const def = libSeerahDef();
    if (!def) {
      renderLibraryChapterSelect([{ value: 'all', label: 'لا فهرس' }], 'all');
      if (body) body.innerHTML = '<div class="card content-empty"><strong>بيانات الكتاب غير متاحة.</strong></div>';
      return;
    }
    renderLibraryChapterSelect([{ value: 'all', label: 'كل الأبواب (' + arNum(def.chapters.length) + ')' }].concat(def.chapters.map((c) => ({ value: c.id, label: c.title }))), LIB_READER.chapter === 'all' ? 'all' : LIB_READER.chapter);
    if (body) body.innerHTML = '<p class="panel-hint">جارٍ تحميل نصوص الصحيحين…</p>';
    const seq = ++LIB_READER.reqSeq;
    Promise.all([sunnahLoadBook('bukhari'), sunnahLoadBook('muslim')]).then(([b, m]) => {
      if (seq !== LIB_READER.reqSeq || LIB_READER.bookId !== book.id) return;
      const maps = { bukhari: new Map(b.items.map((x) => [x.n, x])), muslim: new Map(m.items.map((x) => [x.n, x])) };
      const chapters = def.chapters.map((ch) => ({
        id: ch.id,
        title: ch.title,
        hadiths: (ch.items || []).map((ref) => ({ key: ref.b, item: maps[ref.b] ? maps[ref.b].get(ref.n) : null })).filter((x) => x.item)
      }));
      LIB_SEERAH = { bookId: book.id, chapters: chapters };
      renderSeerahBody(book);
    }).catch(() => {
      if (seq !== LIB_READER.reqSeq || LIB_READER.bookId !== book.id) return;
      if (body) body.innerHTML = libraryErrorHTML('تعذر تحميل نصوص الصحيحين الآن.', 'ملفات السنة المحلية تحتاج إلى اتصال بالإنترنت في أول تحميل. تحقق من الاتصال ثم أعد المحاولة.');
    });
  }

  function renderSeerahBody(book) {
    const body = $('#libReaderBody');
    if (!body || !LIB_SEERAH || LIB_SEERAH.bookId !== book.id) return;
    const q = sunnahNorm(LIB_READER.q || '');
    const chId = LIB_READER.chapter !== 'all' ? LIB_READER.chapter : '';
    const chapters = LIB_SEERAH.chapters.filter((c) => !chId || c.id === chId);
    let total = 0;
    const html = chapters.map((ch) => {
      const list = ch.hadiths.filter((h) => !q || h.item.nt.indexOf(q) > -1);
      total += list.length;
      if (!list.length) return '';
      return '<section class="lib-seerah-chapter"><h3 class="lib-chapter-title">' + esc(ch.title) + '</h3>' + list.map((h) => libraryHadithCard(h.key, h.item)).join('') + '</section>';
    }).join('');
    body.innerHTML = total
      ? '<p class="panel-hint">' + (q ? 'نتائج البحث في الكتاب: ' + arNum(total) + ' حديثًا' : 'أحاديث هذا العرض: ' + arNum(total)) + '</p>' + html
      : '<div class="card content-empty"><strong>لا نتائج داخل الكتاب.</strong><p>جرّب كلمة أخرى أو امسح البحث.</p></div>';
  }

  function renderDbReader(book) {
    const body = $('#libReaderBody');
    const pager = $('#libPager');
    if (pager) pager.hidden = true;
    const items = Array.isArray(book.items) ? book.items : [];
    if (!items.length) {
      renderLibraryChapterSelect([{ value: 'all', label: 'لا مواد' }], 'all');
      if (body) body.innerHTML = '<div class="card content-empty"><strong>لا توجد مواد منشورة في هذا القسم بعد.</strong><p>تظهر هنا فقط المواد المنشورة من لوحة الإدارة مع مصادرها.</p></div>';
      return;
    }
    renderLibraryChapterSelect(
      [{ value: 'all', label: 'كل المواد (' + arNum(items.length) + ')' }].concat(items.map((it, i) => ({ value: String(it.id), label: arNum(i + 1) + '. ' + it.title }))),
      LIB_READER.chapter === 'all' ? 'all' : String(LIB_READER.chapter)
    );
    renderDbBody(book);
  }

  function renderDbBody(book) {
    const body = $('#libReaderBody');
    if (!body) return;
    const items = Array.isArray(book.items) ? book.items : [];
    const chId = LIB_READER.chapter !== 'all' ? String(LIB_READER.chapter) : '';
    const q = sunnahNorm(LIB_READER.q || '');
    const list = items.filter((it) => (!chId || String(it.id) === chId) && (!q || sunnahNorm([it.title || '', it.body || '', it.source || ''].join(' ')).indexOf(q) > -1));
    if (!list.length) {
      body.innerHTML = '<div class="card content-empty"><strong>لا نتائج.</strong><p>جرّب كلمة أخرى أو اختر «كل المواد».</p></div>';
      return;
    }
    body.innerHTML = list.map((it) =>
      '<article class="lib-article" data-content-id="' + esc(String(it.id)) + '">' +
        '<h3 class="lib-article-title">' + esc(it.title || '') + '</h3>' +
        String(it.body || '').split(/\n+/).filter((p) => p.trim()).map((p) => '<p>' + esc(p.trim()) + '</p>').join('') +
        (it.source ? '<p class="source-note">المصدر: ' + esc(it.source) + '</p>' : '') +
      '</article>'
    ).join('');
  }

  function libReaderRefresh() {
    const books = libCatalog();
    const book = books.find((b) => b.id === LIB_READER.bookId);
    if (!book) return;
    if (book.type === 'tafsir') renderTafsirBody(book);
    else if (book.type === 'hadith') { LIB_READER.hadithPage = 1; renderHadithBody(book); }
    else if (book.type === 'seerah') renderSeerahBody(book);
    else renderDbBody(book);
  }

  function initLibrary() {
    const page = $('#library');
    if (!page || page.dataset.libBound) return;
    page.dataset.libBound = '1';
    const libSearch = $('#libSearch');
    if (libSearch) {
      libSearch.addEventListener('input', () => {
        LIB_STATE.q = libSearch.value || '';
        renderLibraryCatalog(libCatalog());
      });
    }
    const tabs = $('#libTabs');
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-lib-sec]');
        if (!btn) return;
        LIB_STATE.section = btn.getAttribute('data-lib-sec');
        renderLibraryCatalog(libCatalog());
      });
    }
    const favFilter = $('#libFavFilter');
    if (favFilter) {
      favFilter.addEventListener('click', () => {
        LIB_STATE.favOnly = !LIB_STATE.favOnly;
        renderLibraryCatalog(libCatalog());
      });
    }
    const grid = $('#libGrid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-lib-fav]');
        if (!btn) return;
        const id = btn.getAttribute('data-lib-fav');
        const book = libCatalog().find((b) => b.id === id);
        if (!book) return;
        const added = libToggleFav(id);
        toast(added ? 'أُضيف «' + book.title + '» إلى المفضلة' : 'أُزيل «' + book.title + '» من المفضلة');
        renderLibraryCatalog(libCatalog());
      });
    }
    const back = $('#libBack');
    if (back) back.addEventListener('click', () => { location.hash = '#library'; });
    const bookSearch = $('#libBookSearch');
    if (bookSearch) {
      bookSearch.addEventListener('input', () => {
        LIB_READER.q = bookSearch.value || '';
        libReaderRefresh();
      });
    }
    const chapter = $('#libBookChapter');
    if (chapter) {
      chapter.addEventListener('change', () => {
        const book = libCatalog().find((b) => b.id === LIB_READER.bookId);
        if (!book) return;
        const v = chapter.value;
        if (book.type === 'tafsir') {
          LIB_READER.surah = clamp(Number(v) || 1, 1, 114);
          libSaveLast(book);
          libSyncHash(book);
          renderTafsirReader(book);
        } else if (book.type === 'hadith') {
          LIB_READER.topic = v.indexOf('topic:') === 0 ? v.slice(6) : 'all';
          LIB_READER.hadithPage = 1;
          libSaveLast(book);
          libSyncHash(book);
          renderHadithBody(book);
        } else if (book.type === 'seerah') {
          LIB_READER.chapter = v || 'all';
          libSaveLast(book);
          libSyncHash(book);
          renderSeerahBody(book);
        } else if (book.type === 'db') {
          LIB_READER.chapter = v || 'all';
          libSaveLast(book);
          libSyncHash(book);
          renderDbBody(book);
        }
      });
    }
    const pager = $('#libPager');
    if (pager) {
      pager.addEventListener('click', (e) => {
        const book = libCatalog().find((b) => b.id === LIB_READER.bookId);
        if (!book) return;
        const pageBtn = e.target.closest('[data-lib-hpage]');
        if (pageBtn && book.type === 'hadith') {
          LIB_READER.hadithPage = Number(pageBtn.getAttribute('data-lib-hpage')) || 1;
          libSaveLast(book);
          libSyncHash(book);
          renderHadithBody(book);
          const body = $('#libReaderBody');
          if (body) body.scrollIntoView({ block: 'start', behavior: 'smooth' });
          return;
        }
        const surahBtn = e.target.closest('#libPrevSurah, #libNextSurah');
        if (surahBtn && book.type === 'tafsir') {
          LIB_READER.surah = clamp(LIB_READER.surah + (surahBtn.id === 'libNextSurah' ? 1 : -1), 1, 114);
          libSaveLast(book);
          libSyncHash(book);
          renderTafsirReader(book);
        }
      });
    }
    const reader = $('#libraryReader');
    if (reader) {
      reader.addEventListener('click', (e) => {
        const book = libCatalog().find((b) => b.id === LIB_READER.bookId);
        if (!book) return;
        if (e.target.closest('#libRetry')) {
          if (book.type === 'tafsir') renderTafsirReader(book);
          else if (book.type === 'hadith') renderHadithReader(book);
          else if (book.type === 'seerah') renderSeerahReader(book);
          return;
        }
        if (e.target.closest('#libJumpGo') && book.type === 'hadith') libJumpToHadith(book);
        if (e.target.closest('#libShareBtn')) libShareBook(book);
        if (e.target.closest('#libFavBtn')) {
          const added = libToggleFav(book.id);
          libPaintFavUI(book);
          toast(added ? 'أُضيف «' + book.title + '» إلى المفضلة' : 'أُزيل «' + book.title + '» من المفضلة');
        }
      });
      reader.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' || !e.target || e.target.id !== 'libJumpNum') return;
        const book = libCatalog().find((b) => b.id === LIB_READER.bookId);
        if (book && book.type === 'hadith') {
          e.preventDefault();
          libJumpToHadith(book);
        }
      });
    }
  }

  /* ------------------------- البحث الذكي الموحد (v90) ------------------------- */

  const UNI_SECTIONS = [
    { id: 'all', name: 'الكل' },
    { id: 'quran', name: 'القرآن الكريم' },
    { id: 'tafsir', name: 'التفسير' },
    { id: 'hadith', name: 'السنة النبوية' },
    { id: 'azkar', name: 'الأذكار' },
    { id: 'duas', name: 'الأدعية' },
    { id: 'books', name: 'الكتب والمقالات' }
  ];
  const UNI_SRC_LABEL = { quran: 'القرآن الكريم', tafsir: 'التفسير', hadith: 'السنة النبوية', azkar: 'الأذكار', duas: 'الأدعية', books: 'الكتب والمقالات' };
  const UNI_PAGE = 8;
  const UNI_HADITH_CAP = 80;
  const UNI_TAFSIR_CAP = 300;
  const UNI_DB_BOOK = { fiqh: 'db-fiqh', aqeedah: 'db-aqeedah', names: 'db-names', seerah: 'db-seerah', library: 'db-library' };
  const UNI_SUGGESTIONS = ['الصبر', 'الصلاة', 'آية الكرسي', 'بر الوالدين', 'أسماء الله الحسنى', 'فضل الذكر', 'الاستغفار', 'الزكاة'];
  const UNI = {
    q: '', sec: 'all', tafsirSlug: '', cores: [], qCores: [], tokens: [], parsed: null,
    results: { quran: [], tafsir: [], hadith: [], azkar: [], duas: [], books: [] },
    loading: { quran: false, tafsir: false, hadith: false, azkar: false, duas: false, books: false },
    notes: { tafsir: '', hadith: '' },
    scanned: { tafsir: 0, tafsirErr: 0, hadith: 0, hadithTotal: 0 },
    shown: { quran: UNI_PAGE, tafsir: UNI_PAGE, hadith: UNI_PAGE, azkar: UNI_PAGE, duas: UNI_PAGE, books: UNI_PAGE },
    hadithFound: 0, tafsirFound: 0, related: null, ran: false, seq: 0, timer: null, bound: false
  };
  let UNI_QURAN_IDX = null;

  function uniNormMap(raw) {
    const src = String(raw || '');
    let norm = '';
    const map = [];
    for (let i = 0; i < src.length; i++) {
      let ch = src[i];
      if (/[\u0610-\u061A\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/.test(ch)) continue;
      if (/[أإآٱ]/.test(ch)) ch = 'ا';
      else if (ch === 'ى') ch = 'ي';
      else if (ch === 'ة') ch = 'ه';
      else if (/[٠-٩]/.test(ch)) ch = String('٠١٢٣٤٥٦٧٨٩'.indexOf(ch));
      else if (!/[\p{L}\p{N}\s]/u.test(ch)) ch = ' ';
      for (let k = 0; k < ch.length; k++) {
        const c = ch[k];
        if (c === ' ') {
          if (!norm) continue;
          if (norm[norm.length - 1] === ' ') continue;
        }
        norm += c;
        map.push(i);
      }
    }
    while (norm && norm[norm.length - 1] === ' ') { norm = norm.slice(0, -1); map.pop(); }
    return { norm: norm, map: map };
  }

  function uniHighlight(raw, cores) {
    const text = String(raw || '');
    if (!cores || !cores.length) return esc(text);
    const nm = uniNormMap(text);
    const norm = nm.norm;
    if (!norm) return esc(text);
    const spans = [];
    for (let c = 0; c < cores.length; c++) {
      const vs = cores[c];
      for (let v = 0; v < vs.length; v++) {
        const tok = vs[v];
        if (!tok || tok.length < 2) continue;
        let at = norm.indexOf(tok);
        let guard = 0;
        while (at !== -1 && guard < 40) {
          spans.push([at, at + tok.length]);
          at = norm.indexOf(tok, at + tok.length);
          guard++;
        }
      }
    }
    if (!spans.length) return esc(text);
    spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const merged = [];
    spans.forEach((s) => {
      const last = merged[merged.length - 1];
      if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1]);
      else merged.push([s[0], s[1]]);
    });
    let out = '';
    let pos = 0;
    merged.forEach((sp) => {
      const startOrig = nm.map[sp[0]];
      let endOrig = nm.map[sp[1] - 1] + 1;
      while (endOrig < text.length && /[\u0610-\u061A\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/.test(text[endOrig])) endOrig++;
      if (startOrig < pos) return;
      out += esc(text.slice(pos, startOrig)) + '<mark class="uni-hl">' + esc(text.slice(startOrig, endOrig)) + '</mark>';
      pos = endOrig;
    });
    out += esc(text.slice(pos));
    return out;
  }

  function uniSnippet(raw, cores, max) {
    const text = String(raw || '');
    const lim = max || 360;
    if (text.length <= lim) return uniHighlight(text, cores);
    let first = -1;
    if (cores && cores.length) {
      const nm = uniNormMap(text);
      for (let c = 0; c < cores.length && first === -1; c++) {
        for (let v = 0; v < cores[c].length; v++) {
          const tok = cores[c][v];
          if (!tok || tok.length < 2) continue;
          const at = nm.norm.indexOf(tok);
          if (at > -1) { first = nm.map[at]; break; }
        }
      }
    }
    let start = first > 70 ? first - 70 : 0;
    if (start > 0) {
      const sp = text.indexOf(' ', start);
      if (sp > -1 && sp < first) start = sp + 1;
    }
    const end = Math.min(text.length, start + lim);
    return (start > 0 ? '… ' : '') + uniHighlight(text.slice(start, end), cores) + (end < text.length ? ' …' : '');
  }

  function uniScoreText(nt, cores) {
    if (!cores || !cores.length || !nt) return 0;
    let total = 0;
    for (let c = 0; c < cores.length; c++) {
      const vs = cores[c];
      let best = 0;
      for (let v = 0; v < vs.length; v++) {
        const tok = vs[v];
        if (!tok) continue;
        let cnt = 0;
        let at = nt.indexOf(tok);
        while (at !== -1 && cnt < 4) { cnt++; at = nt.indexOf(tok, at + tok.length); }
        if (cnt > best) best = cnt;
      }
      if (!best) return 0;
      total += Math.min(best, 3) * 2;
    }
    return total;
  }

  function uniQuranIndex() {
    if (UNI_QURAN_IDX) return UNI_QURAN_IDX;
    const out = [];
    const qt = window.QURAN_TEXT || [];
    for (let s = 0; s < qt.length; s++) {
      const arr = qt[s] || [];
      for (let a = 0; a < arr.length; a++) out.push({ s: s + 1, a: a + 1, t: arr[a], nt: sunnahNorm(arr[a]) });
    }
    UNI_QURAN_IDX = out;
    return out;
  }

  function uniParse(raw) {
    const nq = sunnahNorm(raw);
    const words = nq.split(' ').filter(Boolean);
    let intent = false;
    let tokens = [];
    words.forEach((w) => {
      if (SUNNAH_INTENT.has(w)) { intent = true; return; }
      if (w.length < 2) return;
      tokens.push(w);
    });
    let num = null;
    const nm = nq.match(/^(?:رقم\s*)?(\d{1,5})$/);
    if (nm) num = Number(nm[1]);
    else {
      const m2 = nq.match(/رقم\s+(\d{1,5})/);
      if (m2) num = Number(m2[1]);
    }
    const cat = SUNNAH_CAT();
    let topicId = null, subId = null, bookHint = '', narrator = 'all';
    if (cat) {
      for (const b of cat.books) {
        const bn = sunnahNorm(b.name);
        if (bn && nq.indexOf(bn) > -1) {
          bookHint = b.key;
          const bw = bn.split(' ');
          tokens = tokens.filter((w) => bw.indexOf(w) === -1);
          break;
        }
      }
      for (const c of cat.companions) {
        if (c.alias.some((a) => a && nq.indexOf(a) > -1)) {
          narrator = c.name;
          const nw = sunnahNorm(c.name).split(' ');
          tokens = tokens.filter((w) => nw.indexOf(w) === -1);
          break;
        }
      }
      let best = 0;
      for (const t of cat.topics) {
        let sc = 0;
        if (nq.indexOf(sunnahNorm(t.name)) > -1) sc += 3;
        for (const k of t.kw) if (k && nq.indexOf(k) > -1) sc += 1;
        for (const s of t.subs) if (nq.indexOf(sunnahNorm(s.name)) > -1) { subId = s.id; sc += 4; }
        if (sc > best) { best = sc; topicId = t.id; }
      }
      if (best === 0) { topicId = null; subId = null; }
    }
    if (num != null) tokens = [];
    const narratorOnly = narrator !== 'all' && !tokens.length && num == null;
    const cores = tokens.map(sunnahCores);
    const qWords = num != null ? [] : words.filter((w) => w.length >= 2);
    return { nq: nq, tokens: tokens, cores: cores, qCores: qWords.map(sunnahCores), intent: intent, num: num, topic: topicId, sub: subId, narrator: narrator, book: bookHint || 'all', narratorOnly: narratorOnly };
  }

  function uniQuranSearch(cores) {
    const idx = uniQuranIndex();
    const out = [];
    for (let i = 0; i < idx.length; i++) {
      const it = idx[i];
      const sc = uniScoreText(it.nt, cores);
      if (sc > 0) out.push({ s: it.s, a: it.a, t: it.t, score: sc });
    }
    out.sort((x, y) => y.score - x.score || x.s - y.s || x.a - y.a);
    return out;
  }

  function uniEnsureTafsirNorm(slug, surah) {
    const key = slug + ':' + surah;
    if (!state.tafsirNorm) state.tafsirNorm = {};
    if (state.tafsirNorm[key]) return state.tafsirNorm[key];
    const rawMap = state.tafsirCache[key];
    if (!rawMap) return null;
    const out = {};
    Object.keys(rawMap).forEach((n) => {
      const plain = plainTafsir(rawMap[n]);
      if (plain) out[n] = { raw: plain, nt: sunnahNorm(plain) };
    });
    state.tafsirNorm[key] = out;
    return out;
  }

  function uniTafsirMatch(slug, cores) {
    const out = [];
    for (let s = 1; s <= 114; s++) {
      const norm = uniEnsureTafsirNorm(slug, s);
      if (!norm) continue;
      const nums = Object.keys(norm).map(Number).sort((a, b) => a - b);
      for (let i = 0; i < nums.length; i++) {
        const a = nums[i];
        const sc = uniScoreText(norm[a].nt, cores);
        if (sc > 0) out.push({ s: s, a: a, text: norm[a].raw, score: sc });
      }
    }
    out.sort((x, y) => y.score - x.score || x.s - y.s || x.a - y.a);
    return out;
  }

  function uniRunTafsir(seq, cores, slug) {
    UNI.loading.tafsir = true;
    UNI.notes.tafsir = '';
    const pending = [];
    for (let s = 1; s <= 114; s++) if (!state.tafsirCache[slug + ':' + s]) pending.push(s);
    UNI.scanned.tafsir = 114 - pending.length;
    UNI.scanned.tafsirErr = 0;
    let errs = 0;
    let done = 0;
    let next = 0;
    const worker = () => {
      if (seq !== UNI.seq || next >= pending.length) return Promise.resolve();
      const s = pending[next++];
      return fetchTafsirEdition(slug, s)
        .catch(() => { errs++; })
        .then(() => {
          done++;
          UNI.scanned.tafsir = 114 - pending.length + done;
          if (seq !== UNI.seq) return null;
          UNI.scanned.tafsirErr = errs;
          if (done % 8 === 0 || done === pending.length) uniRenderStatus();
          return worker();
        });
    };
    const workers = [];
    for (let w = 0; w < 8; w++) workers.push(worker());
    return Promise.all(workers).then(() => {
      if (seq !== UNI.seq) return;
      UNI.loading.tafsir = false;
      UNI.scanned.tafsirErr = errs;
      if (errs) UNI.notes.tafsir = 'تعذر تحميل ' + arNum(errs) + ' سورة من التفسير — تحقق من الاتصال ثم أعد البحث.';
      const all = cores.length ? uniTafsirMatch(slug, cores) : [];
      UNI.tafsirFound = all.length;
      UNI.results.tafsir = all.slice(0, UNI_TAFSIR_CAP);
      uniRenderSection('tafsir');
      uniRenderTabs();
      uniRenderStatus();
    });
  }

  function uniHadithBookKeys() {
    const cat = SUNNAH_CAT();
    if (!cat) return [];
    const order = ['dehlawi', 'nawawi', 'qudsi', 'malik', 'ibnmajah', 'nasai', 'tirmidhi', 'abudawud', 'muslim', 'bukhari'];
    return cat.books.slice().sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)).map((b) => b.key);
  }

  function uniScanHadithBook(key, parsed) {
    const bk = SUNNAH.books[key];
    if (!bk) return [];
    const out = [];
    const cat = SUNNAH_CAT();
    const comp = parsed.narrator !== 'all' && cat ? cat.companions.find((c) => c.name === parsed.narrator) : null;
    const cores = parsed.cores;
    for (let i = 0; i < bk.items.length; i++) {
      const item = bk.items[i];
      if (comp && !comp.alias.some((a) => item.nt.indexOf(a) > -1)) continue;
      let score = 0;
      if (parsed.num != null) {
        if (item.n !== parsed.num) continue;
        score = 60;
      } else if (parsed.narratorOnly) {
        score = 1;
      } else {
        score = uniScoreText(item.nt, cores);
        if (!score) continue;
      }
      if (parsed.intent && /فضل|اجر|ثواب|حسنات|خير/.test(item.nt)) score += 5;
      out.push({ key: key, item: item, score: score });
    }
    out.sort((a, b) => b.score - a.score || a.item.n - b.item.n);
    return out;
  }

  function uniRunHadith(seq, parsed) {
    const keys = uniHadithBookKeys().filter((k) => parsed.book === 'all' || k === parsed.book);
    UNI.loading.hadith = true;
    UNI.notes.hadith = '';
    UNI.scanned.hadith = 0;
    UNI.scanned.hadithTotal = keys.length;
    let collected = [];
    let chain = Promise.resolve();
    let failed = 0;
    keys.forEach((key) => {
      chain = chain.then(() => {
        if (seq !== UNI.seq) return null;
        return sunnahLoadBook(key)
          .then((bk) => {
            if (seq !== UNI.seq) return null;
            UNI.scanned.hadith++;
            const hits = uniScanHadithBook(key, parsed);
            if (hits.length) collected = collected.concat(hits);
            uniRenderStatus();
            return null;
          })
          .catch(() => {
            failed++;
            UNI.scanned.hadith++;
            if (seq === UNI.seq) uniRenderStatus();
          });
      });
    });
    chain.then(() => {
      if (seq !== UNI.seq) return;
      collected.sort((a, b) => b.score - a.score || keys.indexOf(a.key) - keys.indexOf(b.key) || a.item.n - b.item.n);
      UNI.hadithFound = collected.length;
      UNI.results.hadith = collected.slice(0, UNI_HADITH_CAP);
      UNI.loading.hadith = false;
      if (failed) UNI.notes.hadith = 'تعذر تحميل ' + arNum(failed) + ' من كتب السنة — تحقق من الاتصال.';
      uniRenderSection('hadith');
      uniRenderTabs();
      uniRenderStatus();
    });
  }

  function uniBooksSearch(cores) {
    const out = [];
    if (!cores.length) return out;
    libCatalog().forEach((b) => {
      const nt = sunnahNorm([b.title, b.author || '', b.desc || '', b.keywords || '', libSectionName(b.section), b.source || ''].join(' '));
      const sc = uniScoreText(nt, cores);
      if (sc > 0) out.push({ kind: 'book', score: sc + 2, id: b.id, title: b.title, author: b.author || '', desc: b.desc || '', section: b.section, countLabel: b.countLabel || '', source: b.source || '' });
    });
    (ADMIN_EXTRAS.content || []).forEach((it) => {
      const nt = sunnahNorm([it.title || '', it.body || '', it.source || ''].join(' '));
      const sc = uniScoreText(nt, cores);
      if (sc > 0) out.push({ kind: 'article', score: sc + 1, id: it.id, title: it.title || '', body: it.body || '', source: it.source || '', section: it.section || '', bookId: UNI_DB_BOOK[it.section] || '' });
    });
    return out.sort((a, b) => b.score - a.score);
  }

  const UNI_TOPIC_HINTS = [
    { kw: ['صبر', 'يصبر', 'صابر', 'صابرين', 'صابرون', 'مصيبه', 'البلاء', 'بلاء'], q: ['الصبر', 'الشكر', 'التوكل على الله', 'التقوى'] },
    { kw: ['شكر', 'يشكر', 'شاكر', 'شاكرين', 'الحمد'], q: ['الشكر', 'الصبر', 'فضل الذكر', 'التقوى'] },
    { kw: ['توكل', 'يتوكل', 'متوكل', 'متوكلين'], q: ['التوكل على الله', 'الصبر', 'التقوى'] },
    { kw: ['تقوى', 'متق', 'متقين', 'يتق'], q: ['التقوى', 'الإخلاص', 'الصبر'] },
    { kw: ['اخلاص', 'مخلص', 'مخلصين', 'رياء'], q: ['الإخلاص', 'التقوى', 'التوبة والاستغفار'] },
    { kw: ['رحمه', 'رحم', 'يرحم', 'الراحمين', 'الرحيم'], q: ['الرحمة', 'بر الوالدين', 'التوبة والاستغفار'] },
    { kw: ['دعاء', 'يدعو', 'ادعوا', 'ادعوني'], q: ['الدعاء', 'الاستغفار', 'فضل الذكر'] },
    { kw: ['استغفار', 'استغفر', 'يستغفر', 'مغفره'], q: ['الاستغفار', 'التوبة والاستغفار', 'فضل الذكر'] },
    { kw: ['توبه', 'يتوب', 'تاب', 'تائب', 'تائبين'], q: ['التوبة والاستغفار', 'الاستغفار', 'الإخلاص'] },
    { kw: ['والدين', 'والدي', 'والديه', 'الوالدين', 'والده'], q: ['بر الوالدين', 'صلة الرحم', 'الرحمة'] },
    { kw: ['صلاه', 'الصلاه', 'صلوات', 'يصلي', 'صلي'], q: ['الصلاة', 'فضل الذكر', 'الاستغفار'] },
    { kw: ['زكاه', 'الزكاه', 'صدقه', 'الصدقه', 'يتصدق', 'ينفق'], q: ['الزكاة والصدقة', 'الزكاة', 'الصدقة'] },
    { kw: ['صيام', 'الصيام', 'صوم', 'الصوم', 'صائم', 'رمضان'], q: ['الصيام', 'رمضان', 'ليلة القدر'] },
    { kw: ['حج', 'الحج', 'عمره', 'العمره', 'الكعبه'], q: ['الحج والعمرة', 'الحج', 'العمرة'] }
  ];

  function uniRelatedCompute(parsed) {
    const out = { topics: [], subs: [], books: [] };
    if (!parsed || (!parsed.tokens.length && parsed.num == null)) return out;
    const cat = SUNNAH_CAT();
    const nq = parsed.nq;
    if (cat && parsed.num == null) {
      const scored = [];
      cat.topics.forEach((t) => {
        let sc = 0;
        if (nq.indexOf(sunnahNorm(t.name)) > -1) sc += 6;
        (t.kw || []).forEach((k) => {
          if (!k || k.length < 3) return;
          if (parsed.tokens.indexOf(k) > -1) sc += 3;
          else if (nq.indexOf(k) > -1) sc += 2;
        });
        if (!sc) return;
        const subs = (t.subs || []).map((s) => {
          let ss = 0;
          const sn = sunnahNorm(s.name);
          if (sn && nq.indexOf(sn) > -1) ss += 5;
          (s.kw || []).forEach((k) => { if (k && k.length >= 3 && parsed.tokens.indexOf(k) > -1) ss += 2; });
          return { name: s.name, sc: ss };
        }).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 2);
        scored.push({ name: t.name, sc: sc, subs: subs });
      });
      scored.sort((a, b) => b.sc - a.sc).slice(0, 3).forEach((t) => {
        out.topics.push({ label: t.name, q: t.name });
        t.subs.forEach((s) => { if (s.name !== t.name && out.subs.length < 4) out.subs.push({ label: s.name, q: s.name }); });
      });
    }
    if (parsed.num == null && parsed.tokens.length) {
      const seenQ = new Set(out.topics.map((t) => sunnahNorm(t.q)));
      const coreSet = new Set();
      (parsed.cores || []).forEach((vs) => vs.forEach((v) => coreSet.add(v)));
      for (const g of UNI_TOPIC_HINTS) {
        if (!g.kw.some((k) => coreSet.has(k) || parsed.tokens.indexOf(k) > -1)) continue;
        for (const q of g.q) {
          if (out.topics.length >= 4) break;
          const qn = sunnahNorm(q);
          if (!qn || qn === nq || qn.indexOf(nq) > -1 || nq.indexOf(qn) > -1 || seenQ.has(qn)) continue;
          seenQ.add(qn);
          out.topics.push({ label: q, q: q });
        }
      }
    }
    if (parsed.qCores.length) {
      const seen = new Set();
      libCatalog().forEach((b) => {
        if (out.books.length >= 4 || seen.has(b.id)) return;
        const hay = sunnahNorm([b.title, b.author || '', b.keywords || '', libSectionName(b.section)].join(' '));
        const hit = parsed.qCores.some((vs) => vs.some((v) => v.length >= 3 && hay.indexOf(v) > -1));
        if (!hit) return;
        seen.add(b.id);
        out.books.push({ id: b.id, title: b.title });
      });
    }
    return out;
  }

  function uniAddRecent(q) {
    const list = Store.get('uniRecent', []);
    const arr = Array.isArray(list) ? list.filter((x) => typeof x === 'string' && x && x !== q) : [];
    arr.unshift(q);
    Store.set('uniRecent', arr.slice(0, 8));
  }

  function uniCardSource(src, extra) {
    return '<p class="source-note">المصدر: ' + esc(src) + (extra ? ' — ' + esc(extra) : '') + '</p>';
  }

  function uniQuranCard(r) {
    const meta = SURAH_META[r.s - 1] || { name: '' };
    return '<article class="card uni-card uni-quran">' +
      '<div class="uni-card-top"><span class="uni-src-badge">القرآن الكريم</span><span class="lib-ayah-num">' + esc(meta.name) + ' : ' + arNum(r.a) + '</span></div>' +
      '<p class="uni-ayah-text">' + uniHighlight(r.t, UNI.cores) + '</p>' +
      uniCardSource('القرآن الكريم', 'سورة ' + meta.name + '، الآية ' + arNum(r.a)) +
      '<div class="uni-card-actions">' +
        '<button class="btn btn-gold uni-open-ayah" type="button" data-uni-s="' + r.s + '" data-uni-a="' + r.a + '">افتح في المصحف</button>' +
        '<button class="btn btn-ghost uni-open-tafsir" type="button" data-uni-s="' + r.s + '" data-uni-a="' + r.a + '">اعرض التفسير</button>' +
      '</div>' +
    '</article>';
  }

  function uniTafsirCard(r, edName) {
    const meta = SURAH_META[r.s - 1] || { name: '' };
    const verses = (window.QURAN_TEXT && window.QURAN_TEXT[r.s - 1]) || [];
    const ayah = verses[r.a - 1] || '';
    return '<article class="card uni-card uni-tafsir">' +
      '<div class="uni-card-top"><span class="uni-src-badge">تفسير</span><span class="lib-ayah-num">' + esc(edName) + ' — ' + esc(meta.name) + ' : ' + arNum(r.a) + '</span></div>' +
      (ayah ? '<p class="uni-ayah-ref">' + uniHighlight(ayah, UNI.cores) + '</p>' : '') +
      '<p class="uni-text">' + uniSnippet(r.text, UNI.cores, 380) + '</p>' +
      uniCardSource(/^تفسير|^التفسير/.test(edName) ? edName : 'تفسير ' + edName, 'سورة ' + meta.name + '، الآية ' + arNum(r.a)) +
      '<div class="uni-card-actions">' +
        '<button class="btn btn-gold uni-open-tafsir" type="button" data-uni-s="' + r.s + '" data-uni-a="' + r.a + '">اعرض التفسير</button>' +
        '<button class="btn btn-ghost uni-open-ayah" type="button" data-uni-s="' + r.s + '" data-uni-a="' + r.a + '">افتح في المصحف</button>' +
        '<button class="btn btn-ghost" type="button" data-uni-lib-surah="tafsir-' + esc(UNI.tafsirSlug) + '" data-uni-surah="' + r.s + '">اقرأ السورة في المكتبة</button>' +
      '</div>' +
    '</article>';
  }

  function uniHadithCard(r) {
    const b = sunnahBook(r.key);
    const name = (b && b.name) || r.key;
    const item = r.item;
    return '<article class="card sunnah-card uni-card uni-hadith">' +
      '<div class="sunnah-card-top"><span class="sunnah-card-book">' + sunnahEsc(name) + '</span><span class="sunnah-card-num">الحديث ' + sunnahNum(item.n) + '</span></div>' +
      '<p class="sunnah-card-text">' + uniSnippet(item.t, UNI.cores, 420) + '</p>' +
      '<div class="sunnah-card-grade">' + sunnahGradeHTML(r.key, item.g) + '</div>' +
      '<p class="source-note">المصدر: ' + sunnahEsc(name) + ' — حديث رقم ' + sunnahNum(item.n) + ' (sunnah.com)</p>' +
      '<div class="lib-hadith-actions">' +
        '<a class="text-btn" href="#sunnah/' + esc(r.key) + '/' + item.n + '">فتح في صفحة السنة</a>' +
        '<a class="text-btn" href="' + sunnahShaLink(r.key, item.n) + '" target="_blank" rel="noopener">المصدر على sunnah.com</a>' +
      '</div>' +
    '</article>';
  }

  function uniAzkarCard(r) {
    return '<article class="card uni-card uni-azkar">' +
      '<div class="uni-card-top"><span class="uni-src-badge">الأذكار</span><span class="uni-cat-label">' + esc(r.cat) + '</span></div>' +
      '<p class="uni-text">' + uniSnippet(r.text, UNI.cores, 420) + '</p>' +
      (r.fadl ? '<p class="uni-fadl">' + uniSnippet(r.fadl, UNI.cores, 220) + '</p>' : '') +
      (r.repeat > 1 ? '<p class="source-note">التكرار: ' + arNum(r.repeat) + ' مرات</p>' : '') +
      uniCardSource('قسم الأذكار', r.cat) +
      '<div class="uni-card-actions"><a class="btn btn-ghost" href="#azkar">افتح في الأذكار</a></div>' +
    '</article>';
  }

  function uniDuaCard(r) {
    return '<article class="card uni-card uni-dua">' +
      '<div class="uni-card-top"><span class="uni-src-badge">الأدعية</span><span class="uni-cat-label">دعاء اليوم</span></div>' +
      '<p class="uni-text">' + uniSnippet(r.text, UNI.cores, 420) + '</p>' +
      (r.ref ? '<p class="uni-fadl">' + uniSnippet(r.ref, UNI.cores, 220) + '</p>' : '') +
      uniCardSource('الأدعية اليومية', r.ref || '') +
      '<div class="uni-card-actions"><a class="btn btn-ghost" href="#home">افتح دعاء اليوم</a></div>' +
    '</article>';
  }

  function uniBookCard(r) {
    if (r.kind === 'book') {
      const secName = libSectionName(r.section);
      return '<article class="card uni-card uni-book">' +
        '<div class="uni-card-top"><span class="uni-src-badge">' + esc(secName) + '</span><span class="lib-book-count">' + esc(r.countLabel) + '</span></div>' +
        '<h3 class="lib-book-title"><a href="#library/' + esc(r.id) + '">' + uniHighlight(r.title, UNI.cores) + '</a></h3>' +
        (r.author ? '<p class="lib-book-author">' + esc(r.author) + '</p>' : '') +
        '<p class="uni-text">' + uniSnippet(r.desc, UNI.cores, 300) + '</p>' +
        uniCardSource(r.source || 'المكتبة الإسلامية') +
        '<div class="uni-card-actions">' +
          '<a class="btn btn-gold" href="#library/' + esc(r.id) + '">اقرأ الكتاب</a>' +
          '<a class="btn btn-ghost" href="library/' + esc(r.id) + '/">صفحة مستقلة</a>' +
        '</div>' +
      '</article>';
    }
    const secName = CONTENT_SECTIONS[r.section] || libSectionName(r.section) || 'المحتوى';
    return '<article class="card uni-card uni-article">' +
      '<div class="uni-card-top"><span class="uni-src-badge">' + esc(secName) + '</span><span class="lib-book-count">مادة منشورة</span></div>' +
      '<h3 class="lib-article-title">' + uniHighlight(r.title, UNI.cores) + '</h3>' +
      '<p class="uni-text">' + uniSnippet(r.body, UNI.cores, 320) + '</p>' +
      uniCardSource(r.source || 'لوحة تحرير نور الإسلام') +
      '<div class="uni-card-actions">' +
        (r.bookId ? '<button class="btn btn-gold uni-open-lib" type="button" data-uni-lib="' + esc(r.bookId) + '" data-uni-chapter="' + esc(String(r.id)) + '">افتح في المكتبة</button>' : '') +
        '<a class="btn btn-ghost" href="#content/' + esc(r.section) + '">صفحة المحتوى</a>' +
      '</div>' +
    '</article>';
  }

  function uniResultsHTML(key) {
    const list = UNI.results[key] || [];
    const shown = UNI.shown[key] || UNI_PAGE;
    const slice = list.slice(0, shown);
    if (!slice.length) return '';
    let html = '';
    if (key === 'quran') html = slice.map(uniQuranCard).join('');
    else if (key === 'tafsir') {
      const ed = (window.TAFSIRS || []).find((t) => t.slug === UNI.tafsirSlug);
      const edName = (ed && ed.name) || UNI.tafsirSlug;
      html = slice.map((r) => uniTafsirCard(r, edName)).join('');
    } else if (key === 'hadith') html = slice.map(uniHadithCard).join('');
    else if (key === 'azkar') html = slice.map(uniAzkarCard).join('');
    else if (key === 'duas') html = slice.map(uniDuaCard).join('');
    else html = slice.map(uniBookCard).join('');
    return html;
  }

  function uniLoadingNote(key) {
    if (key === 'quran') return 'جارٍ تحميل نص المصحف للبحث فيه…';
    if (key === 'tafsir') return 'جارٍ فحص التفسير: ' + arNum(UNI.scanned.tafsir) + ' من ' + arNum(114) + ' سورة…';
    if (key === 'hadith') return 'جارٍ فحص كتب السنة: ' + arNum(UNI.scanned.hadith) + ' من ' + arNum(UNI.scanned.hadithTotal || 10) + ' كتب…';
    if (key === 'books') return 'جارٍ تحميل الكتب المنشورة من لوحة الإدارة…';
    return '';
  }

  function uniKeyCount(key) {
    if (key === 'hadith' && UNI.hadithFound > (UNI.results.hadith || []).length) return UNI.hadithFound;
    if (key === 'tafsir' && UNI.tafsirFound > (UNI.results.tafsir || []).length) return UNI.tafsirFound;
    return (UNI.results[key] || []).length;
  }

  function uniTotal() {
    return ['quran', 'tafsir', 'hadith', 'azkar', 'duas', 'books'].reduce((a, k) => a + uniKeyCount(k), 0);
  }

  function uniRenderTabs() {
    const tabs = $('#uniTabs');
    if (!tabs) return;
    if (!UNI.ran) { tabs.innerHTML = ''; tabs.hidden = true; return; }
    tabs.hidden = false;
    const total = uniTotal();
    tabs.innerHTML = UNI_SECTIONS.map((s) => {
      const n = s.id === 'all' ? total : uniKeyCount(s.id);
      const busy = s.id !== 'all' && UNI.loading[s.id] && !n;
      return '<button class="lib-tab' + (s.id === UNI.sec ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (s.id === UNI.sec ? 'true' : 'false') + '" data-uni-sec="' + esc(s.id) + '">' + esc(s.name) + '<span class="lib-tab-count">' + (busy ? '…' : arNum(n)) + '</span></button>';
    }).join('');
  }

  function uniRenderSection(key) {
    const box = $('#uniResults');
    if (!box) return;
    if (!UNI.ran) { box.innerHTML = ''; return; }
    if (UNI.sec !== 'all' && UNI.sec !== key) return;
    const group = box.querySelector('[data-uni-group="' + key + '"]');
    const list = UNI.results[key] || [];
    const total = uniKeyCount(key);
    const shown = UNI.shown[key] || UNI_PAGE;
    const busy = UNI.loading[key];
    const note = key === 'tafsir' ? UNI.notes.tafsir : key === 'hadith' ? UNI.notes.hadith : '';
    if (UNI.sec === 'all' && !list.length && !busy && !note) {
      if (group) group.remove();
      return;
    }
    let html = '';
    if (list.length) {
      html += uniResultsHTML(key);
      if (total > shown) {
        html += '<div class="uni-more-row"><button class="btn btn-ghost uni-more" type="button" data-uni-more="' + key + '">عرض المزيد (' + arNum(Math.min(total - shown, UNI_PAGE)) + ' من ' + arNum(total - shown) + ' متبقية)</button>' +
          (key === 'hadith' && UNI.hadithFound > UNI_HADITH_CAP ? '<button class="btn btn-ghost" type="button" data-uni-more-sunnah="1">عرض كل النتائج في بحث السنة</button>' : '') + '</div>';
      } else if (key === 'hadith' && UNI.hadithFound > UNI_HADITH_CAP && !busy) {
        html += '<div class="uni-more-row"><button class="btn btn-ghost" type="button" data-uni-more-sunnah="1">عرض كل النتائج في بحث السنة</button></div>';
      }
    } else if (busy) {
      html += '<p class="panel-hint">' + esc(uniLoadingNote(key)) + '</p>';
    } else if (!note) {
      html += '<p class="panel-hint uni-none">لا نتائج في ' + esc(UNI_SRC_LABEL[key]) + ' لهذه العبارة.</p>';
    }
    if (note) html += '<p class="panel-hint uni-warn">' + esc(note) + '</p>';
    const countLabel = busy ? (list.length ? arNum(total) + ' + جارٍ الفحص' : 'جارٍ الفحص…') : arNum(total) + ' نتيجة';
    const groupHTML = '<section class="uni-group" data-uni-group="' + key + '">' +
      '<div class="uni-group-head"><h2>' + esc(UNI_SRC_LABEL[key]) + '</h2><span class="uni-group-count">' + esc(countLabel) + '</span></div>' +
      html +
    '</section>';
    if (group) {
      group.outerHTML = groupHTML;
    } else {
      box.insertAdjacentHTML('beforeend', groupHTML);
      // إعادة الترتيب حسب ترتيب المصادر المعتمد
      ['quran', 'tafsir', 'hadith', 'azkar', 'duas', 'books'].forEach((k) => {
        const g = box.querySelector('[data-uni-group="' + k + '"]');
        if (g) box.appendChild(g);
      });
    }
  }

  function uniRenderStatus() {
    const el = $('#uniStatus');
    if (!el) return;
    const loading = ['quran', 'tafsir', 'hadith', 'books'].filter((k) => UNI.loading[k]);
    if (loading.length) {
      const parts = [];
      if (UNI.loading.quran) parts.push('نص المصحف');
      if (UNI.loading.tafsir) parts.push('التفسير ' + arNum(UNI.scanned.tafsir) + '/' + arNum(114));
      if (UNI.loading.hadith) parts.push('كتب السنة ' + arNum(UNI.scanned.hadith) + '/' + arNum(UNI.scanned.hadithTotal || 10));
      if (UNI.loading.books) parts.push('الكتب المنشورة');
      el.textContent = 'جارٍ البحث في: ' + parts.join('، ') + '…';
      return;
    }
    if (!UNI.ran) { el.textContent = ''; return; }
    const notes = [UNI.notes.tafsir, UNI.notes.hadith].filter(Boolean).join(' ');
    el.textContent = 'اكتمل البحث: ' + arNum(uniTotal()) + ' نتيجة في ' + arNum(['quran', 'tafsir', 'hadith', 'azkar', 'duas', 'books'].filter((k) => uniKeyCount(k) > 0).length) + ' مصدر.' + (notes ? ' ' + notes : '');
  }

  function uniChips(list, attr) {
    return list.map((x) => '<button class="lib-tab uni-chip" type="button" ' + attr + '="' + esc(x) + '">' + esc(x) + '</button>').join('');
  }

  function uniRenderRelated() {
    const box = $('#uniRelated');
    if (!box) return;
    const parts = [];
    if (!UNI.q || !UNI.ran) {
      parts.push('<div class="card uni-related-card"><h3>اقتراحات للبحث</h3><div class="uni-chips" id="uniSuggest">' + uniChips(UNI_SUGGESTIONS, 'data-uni-q') + '</div>');
      const recent = Store.get('uniRecent', []);
      if (Array.isArray(recent) && recent.length) {
        parts.push('<h3>آخر ما بحثت عنه</h3><div class="uni-chips">' + uniChips(recent, 'data-uni-q') + '</div>');
      }
      parts.push('<p class="panel-hint">يمكنك البحث بكلمة واحدة أو جملة، أو برقم حديث (مثل «٤٢» أو «رقم 5») للوصول إلى الأحاديث المرقمة في الكتب العشرة.</p></div>');
      box.innerHTML = parts.join('');
      return;
    }
    const rel = UNI.related;
    const anyLoading = ['quran', 'tafsir', 'hadith', 'books'].some((k) => UNI.loading[k]);
    if (rel) {
      if (rel.topics.length || rel.subs.length) {
        parts.push('<div class="card uni-related-card"><h3>مواضيع ذات صلة</h3><div class="uni-chips">' +
          rel.topics.map((t) => '<button class="lib-tab uni-chip is-strong" type="button" data-uni-q="' + esc(t.q) + '">موضوع: ' + esc(t.label) + '</button>').join('') +
          rel.subs.map((t) => '<button class="lib-tab uni-chip" type="button" data-uni-q="' + esc(t.q) + '">' + esc(t.label) + '</button>').join('') +
        '</div></div>');
      }
      if (rel.books.length) {
        parts.push('<div class="card uni-related-card"><h3>كتب ذات صلة</h3><div class="uni-chips">' +
          rel.books.map((b) => '<a class="lib-tab uni-chip" href="#library/' + esc(b.id) + '">' + esc(b.title) + '</a>').join('') +
        '</div></div>');
      }
    }
    if (rel && !anyLoading && uniTotal() > 0 && !rel.topics.length && !rel.subs.length && !rel.books.length) {
      const sugg = UNI_SUGGESTIONS.filter((x) => sunnahNorm(x) !== sunnahNorm(UNI.q));
      parts.push('<div class="card uni-related-card"><h3>اقتراحات للبحث</h3><div class="uni-chips">' + uniChips(sugg, 'data-uni-q') + '</div></div>');
    }
    if (UNI.ran && !anyLoading && uniTotal() === 0) {
      parts.push('<div class="card uni-related-card"><h3>لم نجد نتائج مطابقة</h3><p class="panel-hint">جرّب كلمة أقصر أو جذر الكلمة، أو ابدأ من أحد هذه الموضوعات:</p><div class="uni-chips">' + uniChips(UNI_SUGGESTIONS, 'data-uni-q') + '</div></div>');
    }
    box.innerHTML = parts.join('');
  }

  function uniRenderAll() {
    uniRenderTabs();
    const box = $('#uniResults');
    if (box) {
      box.innerHTML = '';
      if (UNI.ran) {
        const keys = ['quran', 'tafsir', 'hadith', 'azkar', 'duas', 'books'].filter((k) => UNI.sec === 'all' || UNI.sec === k);
        keys.forEach((k) => uniRenderSection(k));
        if (!keys.length) box.innerHTML = '';
      }
    }
    uniRenderStatus();
    uniRenderRelated();
  }

  function uniSearch(raw) {
    if (UNI.timer) { clearTimeout(UNI.timer); UNI.timer = null; }
    const q = String(raw == null ? UNI.q : raw).trim();
    UNI.q = q;
    const seq = ++UNI.seq;
    ['quran', 'tafsir', 'hadith', 'azkar', 'duas', 'books'].forEach((k) => {
      UNI.results[k] = [];
      UNI.loading[k] = false;
      UNI.shown[k] = UNI_PAGE;
    });
    UNI.notes = { tafsir: '', hadith: '' };
    UNI.related = null;
    UNI.hadithFound = 0;
    UNI.tafsirFound = 0;
    UNI.ran = false;
    if (!q) { uniRenderAll(); return; }
    UNI.ran = true;
    const parsed = uniParse(q);
    UNI.parsed = parsed;
    UNI.tokens = parsed.tokens;
    UNI.cores = parsed.cores;
    UNI.qCores = parsed.qCores;
    UNI.related = uniRelatedCompute(parsed);
    uniAddRecent(q);
    const inp = $('#uniQuery');
    if (inp && inp.value.trim() !== q) inp.value = q;

    /* المصادر الفورية: الأذكار والأدعية */
    if (parsed.cores.length) {
      const azOut = [];
      (Array.isArray(window.AZKAR) ? window.AZKAR : []).forEach((cat) => {
        (cat.items || []).forEach((it) => {
          const nt = sunnahNorm([it.text || '', it.fadl || ''].join(' '));
          const sc = uniScoreText(nt, parsed.cores);
          if (sc > 0) azOut.push({ cat: cat.name || '', catId: cat.id || '', text: it.text || '', fadl: it.fadl || '', repeat: it.repeat || 1, score: sc });
        });
      });
      UNI.results.azkar = azOut.sort((a, b) => b.score - a.score);

      const duaOut = [];
      (Array.isArray(DUAS) ? DUAS : []).forEach((it) => {
        const nt = sunnahNorm([it.text || '', it.ref || ''].join(' '));
        const sc = uniScoreText(nt, parsed.cores);
        if (sc > 0) duaOut.push({ text: it.text || '', ref: it.ref || '', score: sc });
      });
      UNI.results.duas = duaOut.sort((a, b) => b.score - a.score);
    }

    /* القرآن الكريم: من النص المحلي */
    if (parsed.qCores.length) {
      if (window.QURAN_TEXT) {
        UNI.results.quran = uniQuranSearch(parsed.qCores);
      } else {
        UNI.loading.quran = true;
        ensureQuran()
          .then(() => {
            if (seq !== UNI.seq) return;
            UNI.results.quran = uniQuranSearch(parsed.qCores);
            UNI.loading.quran = false;
            uniRenderSection('quran');
            uniRenderTabs();
            uniRenderStatus();
            uniRenderRelated();
          })
          .catch(() => {
            if (seq !== UNI.seq) return;
            UNI.loading.quran = false;
            uniRenderSection('quran');
            uniRenderTabs();
            uniRenderStatus();
          });
      }
    }

    /* الكتب والمقالات: الفهرس + المحتوى المنشور */
    if (parsed.cores.length) {
      if (syncConfig() && !ADMIN_EXTRAS.loaded) {
        UNI.loading.books = true;
        loadAdminExtras().then(() => {
          if (seq !== UNI.seq) return;
          UNI.results.books = uniBooksSearch(parsed.cores);
          UNI.loading.books = false;
          UNI.related = uniRelatedCompute(parsed);
          uniRenderSection('books');
          uniRenderTabs();
          uniRenderStatus();
          uniRenderRelated();
        });
      } else {
        UNI.results.books = uniBooksSearch(parsed.cores);
      }
    }

    uniRenderAll();

    /* التفسير: تحميل نسخة التفسير المختارة (مرة واحدة لكل جلسة) ثم الفحص */
    if (parsed.cores.length && UNI.tafsirSlug) {
      UNI.loading.tafsir = true;
      UNI.scanned.tafsir = 0;
      uniRenderStatus();
      uniRenderSection('tafsir');
      uniRunTafsir(seq, parsed.cores, UNI.tafsirSlug);
    }

    /* السنة النبوية: فحص الكتب العشرة تدريجيًا */
    if (parsed.num != null || parsed.cores.length || parsed.narratorOnly) {
      UNI.loading.hadith = true;
      UNI.scanned.hadith = 0;
      UNI.scanned.hadithTotal = uniHadithBookKeys().filter((k) => parsed.book === 'all' || k === parsed.book).length;
      uniRenderStatus();
      uniRenderSection('hadith');
      uniRunHadith(seq, parsed);
    }
  }

  function uniOpenAyah(s, a) {
    jumpToAyah(s, a);
    const mark = () => {
      const el = document.querySelector('#verses .verse[data-s="' + s + '"][data-a="' + a + '"]');
      if (!el) return false;
      el.classList.add('is-uni-hit');
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setTimeout(() => el.classList.remove('is-uni-hit'), 3600);
      return true;
    };
    if (!mark()) setTimeout(mark, 280);
  }

  function uniOpenTafsirDialog(s, a) {
    if (location.hash !== '#quran') location.hash = '#quran';
    setTimeout(() => openTafsir(s, a), 200);
  }

  function uniOpenLibraryBook(bookId, opts) {
    const o = opts || {};
    if (!bookId) return;
    if (location.hash !== '#library/' + bookId) location.hash = '#library/' + bookId;
    setTimeout(() => {
      if (o.surah) LIB_READER.surah = clamp(Number(o.surah) || 1, 1, 114);
      if (o.chapter) LIB_READER.chapter = String(o.chapter);
      renderLibraryPage();
      if (o.chapter) {
        setTimeout(() => {
          const el = document.querySelector('#libReaderBody [data-content-id="' + o.chapter + '"]');
          if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }, 120);
      }
    }, 160);
  }

  function uniOpenSunnahFull() {
    const q = UNI.q;
    location.hash = '#sunnah';
    setTimeout(() => {
      const inp = $('#sunnahQuery');
      if (inp) inp.value = q;
      try { sunnahRunSearch(); } catch (e) { /* تجاهل */ }
    }, 260);
  }

  function initSearch() {
    const page = $('#search');
    if (!page) return;
    uniFillTafsirSelect();
    if (page.dataset.uniBound) return;
    page.dataset.uniBound = '1';
    const run = () => {
      const inp = $('#uniQuery');
      uniSearch(inp ? inp.value : '');
    };
    const inp = $('#uniQuery');
    if (inp) {
      inp.addEventListener('input', () => {
        if (UNI.timer) clearTimeout(UNI.timer);
        UNI.timer = setTimeout(run, 420);
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); run(); }
      });
    }
    const btn = $('#uniSearchBtn');
    if (btn) btn.addEventListener('click', run);
    const sel = $('#uniTafsirSel');
    if (sel) {
      sel.addEventListener('change', () => {
        UNI.tafsirSlug = sel.value;
        Store.set('uniTafsir', UNI.tafsirSlug);
        if (UNI.q) uniSearch(UNI.q);
      });
    }
    const tabs = $('#uniTabs');
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const b = e.target.closest('[data-uni-sec]');
        if (!b) return;
        UNI.sec = b.getAttribute('data-uni-sec') || 'all';
        uniRenderAll();
      });
    }
    const res = $('#uniResults');
    if (res) {
      res.addEventListener('click', (e) => {
        const more = e.target.closest('[data-uni-more]');
        if (more) {
          const k = more.getAttribute('data-uni-more');
          UNI.shown[k] = (UNI.shown[k] || UNI_PAGE) + UNI_PAGE;
          uniRenderSection(k);
          return;
        }
        if (e.target.closest('[data-uni-more-sunnah]')) { uniOpenSunnahFull(); return; }
        const ay = e.target.closest('.uni-open-ayah');
        if (ay) { uniOpenAyah(Number(ay.getAttribute('data-uni-s')), Number(ay.getAttribute('data-uni-a'))); return; }
        const tf = e.target.closest('.uni-open-tafsir');
        if (tf) { uniOpenTafsirDialog(Number(tf.getAttribute('data-uni-s')), Number(tf.getAttribute('data-uni-a'))); return; }
        const lb = e.target.closest('.uni-open-lib');
        if (lb) {
          uniOpenLibraryBook(lb.getAttribute('data-uni-lib'), { chapter: lb.getAttribute('data-uni-chapter') || '' });
          return;
        }
        const libLink = e.target.closest('[data-uni-lib-surah]');
        if (libLink) {
          uniOpenLibraryBook(libLink.getAttribute('data-uni-lib-surah'), { surah: Number(libLink.getAttribute('data-uni-surah')) || 1 });
        }
      });
    }
    const rel = $('#uniRelated');
    if (rel) {
      rel.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-uni-q]');
        if (!chip) return;
        const q = chip.getAttribute('data-uni-q') || '';
        const field = $('#uniQuery');
        if (field) field.value = q;
        UNI.sec = 'all';
        uniSearch(q);
        const top = $('#search');
        if (top) top.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    }
  }

  function uniFillTafsirSelect() {
    const sel = $('#uniTafsirSel');
    if (!sel) return;
    const list = window.TAFSIRS || [];
    if (!list.length) { sel.innerHTML = '<option value="">التفسير غير متاح</option>'; return; }
    const saved = Store.get('uniTafsir', '');
    const pick = list.some((t) => t.slug === saved) ? saved : list[0].slug;
    UNI.tafsirSlug = pick;
    if (sel.options.length !== list.length) {
      sel.innerHTML = list.map((t) => '<option value="' + esc(t.slug) + '">' + esc(t.name) + (t.author ? ' — ' + esc(t.author) : '') + '</option>').join('');
    }
    sel.value = pick;
  }

  function searchOnShow() {
    initSearch();
    const sub = decodeURIComponent((location.hash || '').replace(/^#/, '')).split('/')[1] || '';
    const q = sub.trim();
    if (q) {
      const inp = $('#uniQuery');
      if (inp) inp.value = q;
      if (q !== UNI.q || !UNI.ran) uniSearch(q);
      else uniRenderAll();
      return;
    }
    uniRenderAll();
  }

  /* ------------------------- المزامنة السحابية (Supabase) ------------------------- */

  const SYNC_SETTING_KEYS = [
    'theme', 'accent', 'darkTheme', 'lightTheme',
    'quranFont', 'quranFontFamily', 'quranMode', 'tapMode', 'surahRate', 'surahAutoNext', 'listenRepeat', 'tafsir',
    'reciterServer', 'ayahReciterServer', 'adhanVoice', 'salawatVoice',
    'radioSyncTransLang', 'radioSyncTransSize', 'radioSyncTafsirSize'
  ];
  let syncBusy = false;
  let syncSyncedHash = '';
  let syncNeedsOwnerDecision = false;
  let syncOwnerMergeApproved = '';
  let syncAlertKind = '';
  let syncAlertText = '';
  let syncTimer = null;
  let cloudClient = null;
  let cloudReady = null;
  state.cloudProfile = null;
  state.cloudIdentities = [];
  state.cloudRecovery = false;

  function hasCloudSdk() {
    return !!(window.supabase && typeof window.supabase.createClient === 'function');
  }

  function cloudRedirect() {
    return location.origin + location.pathname.replace(/index\.html?$/i, '');
  }

  function cloudProviderEnabled(name) {
    const cfg = window.NOOR_CONFIG || {};
    return !!(cfg.oauth && cfg.oauth[name] === true);
  }

  function mirrorCloudSession(session) {
    if (!session || !session.access_token || !session.user) {
      Store.set('syncSession', null);
      return;
    }
    Store.set('syncSession', {
      access_token: session.access_token,
      refresh_token: session.refresh_token || '',
      expires_at: Number(session.expires_at) ? Number(session.expires_at) * 1000 : Date.now() + 3600 * 1000,
      user: {
        id: session.user.id,
        email: session.user.email || '',
        user_metadata: session.user.user_metadata || {}
      }
    });
  }

  function pkceRecoveryPending() {
    try {
      const raw = localStorage.getItem('noor.cloud.auth-code-verifier');
      const val = raw ? JSON.parse(raw) : '';
      return typeof val === 'string' && /\/PASSWORD_RECOVERY$/.test(val);
    } catch (e) {
      return false;
    }
  }

  function enterRecoveryMode() {
    if (state.cloudRecovery) return;
    state.cloudRecovery = true;
    cloudSetError('#settingsRecoveryMsg', '');
    if (location.hash !== '#settings') location.hash = '#settings';
    setTimeout(() => {
      toast('اختر كلمة مرور جديدة لحسابك');
      const input = $('#settingsPasswordNew');
      if (input) input.focus();
    }, 350);
  }

  function showRecoveryLinkError() {
    const msg = 'رابط استعادة كلمة المرور غير صالح أو منتهي الصلاحية — اطلب رابطًا جديدًا من صفحة الحساب.';
    if (location.hash !== '#settings') location.hash = '#settings';
    cloudSetError('#settingsRecoveryMsg', msg);
    toast('رابط الاستعادة غير صالح أو منتهي الصلاحية — اطلب رابطًا جديدًا');
  }

  function initCloud() {
    if (cloudReady) return cloudReady;
    const cfg = syncConfig();
    if (!cfg || !hasCloudSdk()) return Promise.resolve(null);
    try {
      cloudClient = window.supabase.createClient(cfg.url, cfg.key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce',
          storageKey: 'noor.cloud.auth'
        }
      });
    } catch (e) {
      cloudClient = null;
      return Promise.resolve(null);
    }
    cloudClient.auth.onAuthStateChange((event, session) => {
      mirrorCloudSession(session);
      if (event === 'PASSWORD_RECOVERY') enterRecoveryMode();
      if (event === 'SIGNED_OUT') {
        state.cloudRecovery = false;
        state.cloudProfile = null;
        state.cloudIdentities = [];
      }
      if (session) {
        loadCloudProfile().then(syncRender);
        loadCloudIdentities().then(renderCloudSettings);
      }
      syncRender();
      renderCloudProfile();
      renderCloudSettings();
      renderChallenges();
    });
    const legacy = syncSession();
    const recoveryLink = pkceRecoveryPending() && /[?&]code=/.test(location.search);
    cloudReady = cloudClient.auth.getSession()
      .then(({ data }) => {
        let session = data && data.session;
        if (!session && legacy && legacy.access_token && legacy.refresh_token) {
          return cloudClient.auth.setSession({
            access_token: legacy.access_token,
            refresh_token: legacy.refresh_token
          }).then(({ data: d }) => (d && d.session) || null).catch(() => null);
        }
        return session;
      })
      .then((session) => {
        mirrorCloudSession(session);
        if (recoveryLink) {
          if (session) enterRecoveryMode();
          else showRecoveryLinkError();
        }
        return cloudClient;
      })
      .catch(() => cloudClient);
    return cloudReady;
  }

  async function cloudCall(fn) {
    await initCloud();
    if (!cloudClient) throw new Error('cloud-off');
    return fn(cloudClient);
  }

  function cloudUser() {
    const s = syncSession();
    return s ? s.user : null;
  }

  function cloudErrorText(err) {
    const code = (err && (err.code || err.error_code)) || '';
    const msg = String((err && (err.message || err.error_description)) || '');
    if (!navigator.onLine) return 'لا يوجد اتصال بالإنترنت الآن.';
    if (code === 'invalid_credentials' || /invalid login credentials/i.test(msg)) return 'البريد أو كلمة المرور غير صحيحة.';
    if (code === 'email_not_confirmed' || /email not confirmed/i.test(msg)) return 'لم يُؤكَّد بريدك بعد — افتح رسالة التأكيد ثم حاول الدخول.';
    if (code === 'user_already_exists' || /already registered|already exists/i.test(msg)) return 'هذا البريد مسجّل بالفعل — استخدم تسجيل الدخول أو استعد كلمة المرور.';
    if (code === 'over_email_send_rate_limit' || /rate limit|too many/i.test(msg)) return 'تم إرسال رسائل كثيرة حديثًا. انتظر دقيقة ثم أعد المحاولة.';
    if (code === 'weak_password' || /password should be|password.*least/i.test(msg)) return 'كلمة المرور ضعيفة — استخدم 8 أحرف على الأقل.';
    if (code === 'email_exists' || /email.*already/i.test(msg)) return 'هذا البريد مستخدم في حساب آخر بالفعل.';
    if (code === 'session_not_found' || code === 'refresh_token_not_found') return 'انتهت الجلسة — سجّل الدخول من جديد.';
    if (/provider is not enabled|unsupported provider/i.test(msg)) return 'هذه الوسيلة غير مفعّلة في إعدادات الخادم بعد.';
    if (/manual linking/i.test(msg)) return 'ربط الحسابات يحتاج تفعيل «Manual linking» في إعدادات Supabase.';
    if (/bucket not found/i.test(msg)) return 'حاوية الصور غير مهيأة — نفّذ ملف schema.sql أولًا.';
    if (/row-level security|permission denied/i.test(msg)) return 'تعذّر حفظ البيانات: تحقق من سياسات RLS في القاعدة.';
    return 'تعذّر إكمال العملية الآن. حاول مرة أخرى بعد قليل.';
  }

  async function cloudSignUp(name, email, password) {
    return cloudCall((c) => c.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { display_name: name },
        emailRedirectTo: cloudRedirect() + '#account'
      }
    })).then(({ data, error }) => {
      if (error) throw error;
      if (data && data.session) {
        mirrorCloudSession(data.session);
        afterCloudSignIn(true);
      }
      return data;
    });
  }

  async function cloudSignIn(email, password) {
    return cloudCall((c) => c.auth.signInWithPassword({ email: email, password: password }))
      .then(({ data, error }) => {
        if (error) throw error;
        mirrorCloudSession(data && data.session);
        afterCloudSignIn(true);
        return data;
      });
  }

  async function cloudSignInOauth(provider) {
    if (!cloudProviderEnabled(provider)) throw new Error('provider-off');
    return cloudCall((c) => c.auth.signInWithOAuth({
      provider: provider,
      options: { redirectTo: cloudRedirect() + '#account' }
    })).then(({ error }) => {
      if (error) throw error;
    });
  }

  async function cloudMagicLink(email) {
    return cloudCall((c) => c.auth.signInWithOtp({
      email: email,
      options: { emailRedirectTo: cloudRedirect() + '#account', shouldCreateUser: true }
    })).then(({ error }) => {
      if (error) throw error;
    });
  }

  async function cloudForgot(email) {
    return cloudCall((c) => c.auth.resetPasswordForEmail(email, {
      redirectTo: cloudRedirect() + '#settings'
    })).then(({ error }) => {
      if (error) throw error;
    });
  }

  async function cloudSignOut(opts) {
    const scope = opts && opts.scope === 'global' ? 'global' : 'local';
    try {
      await cloudCall((c) => c.auth.signOut({ scope: scope }));
    } catch (e) {
      /* الجلسة قد تكون منتهية بالفعل */
    }
    Store.set('syncSession', null);
    Store.set('syncPending', false);
    Store.set('syncLastAt', 0);
    Store.set('syncLocalStamp', 0);
    syncSyncedHash = '';
    syncNeedsOwnerDecision = false;
    syncOwnerMergeApproved = '';
    syncSetAlert('', '');
    state.cloudProfile = null;
    state.cloudIdentities = [];
    syncRender();
    renderCloudProfile();
    renderCloudSettings();
  }

  function afterCloudSignIn(showToast) {
    const user = cloudUser();
    if (!user) return;
    if (showToast) toast('تم تسجيل الدخول — جارٍ دمج تقدم هذا الجهاز مع حسابك');
    setTimeout(() => syncRun(true), 500);
    setTimeout(() => {
      renderCloudProfile();
      renderCloudSettings();
      loadCloudProfile();
    }, 700);
  }

  async function loadCloudProfile() {
    const user = cloudUser();
    if (!user) {
      state.cloudProfile = null;
      return null;
    }
    try {
      const res = await cloudCall((c) => c.from('profiles').select('*').eq('id', user.id).maybeSingle());
      if (res.error) throw res.error;
      let row = res.data;
      if (!row) {
        const meta = user.user_metadata || {};
        const name = meta.display_name || meta.full_name || meta.name || String(user.email || '').split('@')[0];
        const created = await cloudCall((c) => c.from('profiles').upsert({
          id: user.id,
          display_name: name,
          avatar_url: meta.avatar_url || null
        }, { onConflict: 'id' }).select('*').maybeSingle());
        if (created.error) throw created.error;
        row = created.data;
      }
      state.cloudProfile = row || null;
      return state.cloudProfile;
    } catch (e) {
      state.cloudProfile = null;
      return null;
    }
  }

  async function loadCloudIdentities() {
    if (!cloudUser()) {
      state.cloudIdentities = [];
      return [];
    }
    try {
      const { data, error } = await cloudCall((c) => c.auth.getUser());
      if (error) throw error;
      state.cloudIdentities = (data && data.user && data.user.identities) || [];
    } catch (e) {
      state.cloudIdentities = [];
    }
    return state.cloudIdentities;
  }

  function cloudIdentity(provider) {
    return state.cloudIdentities.find((x) => x.provider === provider) || null;
  }

  async function cloudUpdateProfile(patch) {
    const user = cloudUser();
    if (!user) throw new Error('no-session');
    const res = await cloudCall((c) => c.from('profiles').update(patch).eq('id', user.id).select('*').maybeSingle());
    if (res.error) throw res.error;
    state.cloudProfile = res.data || Object.assign({}, state.cloudProfile, patch);
    renderCloudProfile();
    renderCloudSettings();
    return state.cloudProfile;
  }

  async function cloudUploadAvatar(file) {
    const user = cloudUser();
    if (!user) throw new Error('no-session');
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.indexOf(file.type) === -1) throw new Error('نوع الصورة غير مدعوم — استخدم JPG أو PNG أو WebP.');
    if (file.size > 2 * 1024 * 1024) throw new Error('حجم الصورة أكبر من 2 ميجابايت.');
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = user.id + '/avatar-' + Date.now() + '.' + ext;
    const prev = state.cloudProfile && state.cloudProfile.avatar_url;
    const up = await cloudCall((c) => c.storage.from('avatars').upload(path, file, {
      cacheControl: '31536000',
      upsert: true,
      contentType: file.type
    }));
    if (up.error) throw up.error;
    const pub = await cloudCall((c) => c.storage.from('avatars').getPublicUrl(path));
    const url = pub && pub.data && pub.data.publicUrl;
    if (!url) throw new Error('تعذّر إنشاء رابط الصورة.');
    await cloudUpdateProfile({ avatar_url: url });
    try {
      await cloudCall((c) => c.auth.updateUser({ data: { avatar_url: url } }));
    } catch (e) {}
    const marker = '/storage/v1/object/public/avatars/';
    const at = typeof prev === 'string' ? prev.indexOf(marker) : -1;
    if (at > -1) {
      const oldPath = prev.slice(at + marker.length);
      if (oldPath && oldPath !== path) {
        cloudCall((c) => c.storage.from('avatars').remove([oldPath])).catch(() => {});
      }
    }
    return url;
  }

  async function cloudRemoveAvatar() {
    const user = cloudUser();
    if (!user) return;
    const prev = state.cloudProfile && state.cloudProfile.avatar_url;
    await cloudUpdateProfile({ avatar_url: null });
    const marker = '/storage/v1/object/public/avatars/';
    const at = typeof prev === 'string' ? prev.indexOf(marker) : -1;
    if (at > -1) {
      const path = prev.slice(at + marker.length);
      if (path) await cloudCall((c) => c.storage.from('avatars').remove([path])).catch(() => {});
    }
  }

  async function cloudLink(provider) {
    if (!cloudProviderEnabled(provider)) throw new Error('provider-off');
    const { error } = await cloudCall((c) => c.auth.linkIdentity({
      provider: provider,
      options: { redirectTo: cloudRedirect() + '#settings' }
    }));
    if (error) throw error;
  }

  async function cloudUnlink(provider) {
    const identity = cloudIdentity(provider);
    if (!identity) return;
    if (state.cloudIdentities.length <= 1) throw new Error('لا يمكن فصل وسيلة الدخول الوحيدة.');
    const { error } = await cloudCall((c) => c.auth.unlinkIdentity(identity));
    if (error) throw error;
    await loadCloudIdentities();
    renderCloudSettings();
  }

  async function cloudDeleteAccount() {
    const { error } = await cloudCall((c) => c.rpc('delete_own_account'));
    if (error) throw error;
    await cloudSignOut();
  }

  function syncConfig() {
    const cfg = window.NOOR_CONFIG || {};
    const url = typeof cfg.supabaseUrl === 'string' ? cfg.supabaseUrl.replace(/\/+$/, '') : '';
    const publishable = typeof cfg.supabasePublishableKey === 'string' ? cfg.supabasePublishableKey.trim() : '';
    const legacy = typeof cfg.supabaseAnonKey === 'string' ? cfg.supabaseAnonKey.trim() : '';
    const key = publishable || legacy;
    return url && key ? { url: url, key: key } : null;
  }

  function syncOwnerId() {
    const owner = Store.get('syncOwnerId', null);
    return typeof owner === 'string' && owner ? owner : '';
  }

  function syncSettingIsExplicit(key) {
    const p = activeProfile();
    if (p && p.settings && Object.prototype.hasOwnProperty.call(p.settings, key)) return true;
    try {
      return localStorage.getItem('noor.' + key) !== null;
    } catch (e) {
      return false;
    }
  }

  function mergeSyncSettings(local, remote, remoteNewer) {
    const base = Store.get('syncLastSettings', null);
    const hasBase = base && typeof base === 'object';
    const settings = {};
    SYNC_SETTING_KEYS.forEach((key) => {
      const lv = local.settings ? local.settings[key] : undefined;
      const rv = remote.settings ? remote.settings[key] : undefined;
      let chosen;
      if (!hasBase) {
        // أول مزامنة: ننقل ما اختاره الزائر صراحة من هذا الجهاز ونكمل من السحابة.
        chosen = syncSettingIsExplicit(key) && lv !== undefined ? lv : (rv !== undefined ? rv : lv);
      } else {
        const last = base[key];
        const localChanged = String(lv) !== String(last);
        const remoteChanged = String(rv) !== String(last);
        if (localChanged && !remoteChanged) chosen = lv;
        else if (remoteChanged && !localChanged) chosen = rv;
        else if (localChanged && remoteChanged) chosen = remoteNewer ? rv : lv;
        else chosen = remoteNewer ? (rv !== undefined ? rv : lv) : (lv !== undefined ? lv : rv);
      }
      if (chosen !== undefined) settings[key] = chosen;
    });
    return settings;
  }

  function syncSession() {
    const s = Store.get('syncSession', null);
    return s && s.access_token && s.user && s.user.id ? s : null;
  }

  function syncSessionValid(s) {
    return !!(s && s.expires_at && Date.now() < Number(s.expires_at) - 45000);
  }

  function jwtPayload(token) {
    try {
      const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const pad = part + '==='.slice((part.length + 3) % 4);
      return JSON.parse(atob(pad));
    } catch (e) {
      return null;
    }
  }

  function syncHashParams() {
    const raw = location.hash ? location.hash.slice(1) : '';
    if (!raw || raw.indexOf('=') === -1) return null;
    if (raw.indexOf('access_token=') === -1 && raw.indexOf('error_description=') === -1) return null;
    try {
      return new URLSearchParams(raw);
    } catch (e) {
      return null;
    }
  }

  function consumeSyncAuthHash() {
    const params = syncHashParams();
    if (!params) return false;
    try {
      if (params.get('error_description')) {
        try { sessionStorage.setItem('noor.syncHashError', params.get('error_description')); } catch (e) {}
        history.replaceState(null, '', '#account');
        return false;
      }
      const token = params.get('access_token');
      if (!token) return false;
      const payload = jwtPayload(token) || {};
      const session = {
        access_token: token,
        refresh_token: params.get('refresh_token') || '',
        expires_at: Date.now() + (Number(params.get('expires_in')) || 3600) * 1000,
        user: {
          id: payload.sub || params.get('user_id') || '',
          email: payload.email || ''
        }
      };
      if (!session.user.id) return false;
      Store.set('syncSession', session);
      try { sessionStorage.setItem('noor.syncJustSignedIn', '1'); } catch (e) {}
      history.replaceState(null, '', '#account');
      return true;
    } catch (e) {
      return false;
    }
  }

  async function syncRefresh() {
    const s = syncSession();
    if (!s) return false;
    if (syncSessionValid(s)) return true;
    if (cloudClient) {
      try {
        const { data, error } = await cloudClient.auth.refreshSession();
        if (error) throw error;
        mirrorCloudSession(data && data.session);
        return !!syncSession();
      } catch (e) {
        return false;
      }
    }
    if (!s.refresh_token) return false;
    const cfg = syncConfig();
    if (!cfg) return false;
    try {
      const res = await fetch(cfg.url + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        headers: { apikey: cfg.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: s.refresh_token })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.access_token) return false;
      const payload = jwtPayload(data.access_token) || {};
      Store.set('syncSession', {
        access_token: data.access_token,
        refresh_token: data.refresh_token || s.refresh_token,
        expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
        user: {
          id: (data.user && data.user.id) || payload.sub || s.user.id,
          email: (data.user && data.user.email) || payload.email || s.user.email
        }
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  async function sbFetch(path, options) {
    const cfg = syncConfig();
    if (!cfg) throw new Error('sync-off');
    const session = syncSession();
    const baseHeaders = { apikey: cfg.key, 'Content-Type': 'application/json' };
    if (session && session.access_token) baseHeaders.Authorization = 'Bearer ' + session.access_token;
    const headers = Object.assign(baseHeaders, (options && options.headers) || {});
    const res = await fetch(cfg.url + path, Object.assign({ cache: 'no-store' }, options, { headers: headers }));
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      const err = new Error((data && (data.msg || data.error_description || data.error || data.message)) || ('HTTP ' + res.status));
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function syncErrorText(err) {
    if (!navigator.onLine) return 'لا يوجد اتصال بالإنترنت الآن — سنحاول تلقائيًا عند عودته.';
    const status = err && err.status;
    const msg = String((err && err.message) || '');
    if (status === 429) return 'طلبات كثيرة إلى خدمة المزامنة. انتظر دقيقة ثم أعد المحاولة.';
    if (status === 400) return 'بيانات المزامنة غير صالحة — أعد المحاولة، وإن تكرر الخطأ راجع إعداد المشروع.';
    if (status === 401) return 'انتهت الجلسة — سجّل الدخول من جديد.';
    if (status === 403 || /row-level security|permission denied/i.test(msg)) return 'تعذّر الوصول إلى بيانات حسابك: تحقق من سياسات RLS وصلاحيات الجداول في Supabase.';
    if (status === 404 || /relation .*does not exist|schema cache/i.test(msg)) return 'جدول المزامنة غير مثبّت — نفّذ ملف supabase/schema.sql أولًا.';
    if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return 'تعذّر الوصول إلى خادم المزامنة. تحقق من الاتصال بصفحة المشروع ثم أعد المحاولة.';
    return 'تعذّرت المزامنة الآن. بياناتك محفوظة على هذا الجهاز، وسيُعاد المحاولة تلقائيًا.';
  }

  async function syncSendLink(email) {
    const cfg = syncConfig();
    if (!cfg) throw new Error('sync-off');
    const res = await fetch(cfg.url + '/auth/v1/otp', {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: email, create_user: true })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const err = new Error((data && (data.msg || data.error_description || data.error || data.message)) || ('HTTP ' + res.status));
      err.status = res.status;
      throw err;
    }
    return true;
  }

  function syncCollect() {
    const settings = {};
    SYNC_SETTING_KEYS.forEach((key) => {
      const value = settingValue(key, undefined);
      if (value !== undefined && value !== null) settings[key] = value;
    });
    return {
      app: 'noor-islam',
      schema: 3,
      challenges: challengeCollect(),
      settings: settings,
      favs: Array.from(favorites).slice(0, 500),
      lastRead: state.lastRead || null,
      quranFavSurahs: Array.from(quranFav.surahs).sort((a, b) => a - b),
      quranFavAyat: Array.from(quranFav.ayat).slice(0, 500),
      quranBookmarks: quranMarks.bookmarks.map((b) => ({ surah: b.surah, ayah: b.ayah, page: b.page || 0, at: b.at || 0 })),
      quranNotes: Object.assign({}, quranMarks.notes),
      sunnahFavs: sunnahFavs(),
      libFavs: libFavIds(),
      libLast: libLastMap(),
      sunnahLast: sunnahLastRead(),
      sunnahLastSection: Store.get('sunnahLastSection', null),
      azkar: (() => {
        const raw = azkarRaw();
        return raw ? {
          date: raw.date || '',
          counts: raw.counts || {},
          completed: raw.completed || {},
          history: raw.history || {}
        } : { date: todayKey(), counts: state.azkarCounts, completed: state.azkarCompleted, history: state.azkarHistory };
      })(),
      wird: Store.get('wirdPlan', null),
      prayerLog: Store.get('prayerLog', null),
      fastingLog: Store.get('fastingLog', null),
      zakat: Store.get('zakatData', null),
      friday: Store.get('fridaySalawat', null),
      readLog: readLogAll(),
      khatmas: khatmasAll(),
      goals: (() => { const g = goalsData(); return g.saved ? { weekly: g.weekly, monthly: g.monthly, updatedAt: g.updatedAt } : null; })(),
      updatedAt: new Date().toISOString()
    };
  }

  function syncTs(value) {
    if (typeof value === 'number' && isFinite(value)) return value;
    const t = Date.parse(value || '');
    return isFinite(t) ? t : 0;
  }

  function syncPickNewer(a, b, field) {
    if (!a) return b || null;
    if (!b) return a;
    return syncTs(b[field]) > syncTs(a[field]) ? b : a;
  }

  function mergeWirdData(local, remote) {
    if (!local) return remote || null;
    if (!remote) return local;
    const base = syncTs(remote.savedAt || remote.startedAt) > syncTs(local.savedAt || local.startedAt) ? remote : local;
    const history = {};
    const addHistory = (plan) => {
      if (!plan || !plan.history || typeof plan.history !== 'object') return;
      Object.keys(plan.history).forEach((day) => {
        const n = Math.max(0, Number(plan.history[day]) || 0);
        if (n > 0) history[day] = Math.max(history[day] || 0, n);
      });
    };
    addHistory(local);
    addHistory(remote);
    const kept = {};
    Object.keys(history).sort().slice(-120).forEach((day) => { kept[day] = history[day]; });
    return {
      startPage: Math.max(1, Number(base.startPage) || 1),
      currentPage: Math.max(1, Number(local.currentPage) || 1, Number(remote.currentPage) || 1),
      daily: Math.max(1, Number(base.daily) || 4),
      startedAt: base.startedAt || new Date().toISOString().slice(0, 10),
      history: kept,
      savedAt: new Date().toISOString()
    };
  }

  function mergePrayerData(local, remote) {
    if (!local) return remote || null;
    if (!remote) return local;
    const out = Object.assign({}, local);
    Object.keys(remote).forEach((day) => {
      const a = local[day] && typeof local[day] === 'object' ? local[day] : {};
      const b = remote[day] && typeof remote[day] === 'object' ? remote[day] : {};
      const merged = Object.assign({}, a);
      Object.keys(b).forEach((prayer) => { merged[prayer] = !!(a[prayer] || b[prayer]); });
      out[day] = merged;
    });
    return out;
  }

  function mergeDayFlags(local, remote) {
    if (!local) return remote || null;
    if (!remote) return local;
    const out = Object.assign({}, local);
    Object.keys(remote).forEach((day) => { out[day] = !!(local[day] || remote[day]); });
    return out;
  }

  function mergeFridayData(local, remote) {
    if (!local) return remote || null;
    if (!remote) return local;
    if (local.date === remote.date) {
      return { date: local.date, count: Math.max(Number(local.count) || 0, Number(remote.count) || 0) };
    }
    return String(remote.date || '') > String(local.date || '') ? remote : local;
  }

  function mergeAzkarData(local, remote) {
    if (!local) return remote || null;
    if (!remote) return local;
    const history = {};
    const addHistory = (state) => {
      if (!state || !state.history || typeof state.history !== 'object') return;
      Object.keys(state.history).forEach((day) => {
        const list = Array.isArray(state.history[day]) ? state.history[day] : [];
        history[day] = Array.from(new Set((history[day] || []).concat(list))).slice(0, 20);
      });
    };
    addHistory(local);
    addHistory(remote);
    const kept = {};
    Object.keys(history).sort().slice(-120).forEach((day) => { if (history[day].length) kept[day] = history[day]; });
    const sameDay = String(local.date || '') === String(remote.date || '');
    const base = sameDay ? local : (String(remote.date || '') > String(local.date || '') ? remote : local);
    const other = sameDay ? remote : (base === local ? remote : local);
    const counts = {};
    if (sameDay) {
      const keys = new Set(Object.keys(local.counts || {}).concat(Object.keys(remote.counts || {})));
      keys.forEach((k) => { counts[k] = Math.max(Number(local.counts && local.counts[k]) || 0, Number(remote.counts && remote.counts[k]) || 0); });
    } else {
      Object.keys(base.counts || {}).forEach((k) => { counts[k] = Number(base.counts[k]) || 0; });
    }
    const completed = Object.assign({}, (base.completed || {}));
    Object.keys(other.completed || {}).forEach((k) => {
      completed[k] = Math.max(Number(completed[k]) || 0, Number(other.completed[k]) || 0);
    });
    return { date: base.date || '', counts: counts, completed: completed, history: kept };
  }

  function mergeLibFavs(local, remote) {
    const out = [];
    (Array.isArray(local) ? local : []).concat(Array.isArray(remote) ? remote : []).forEach((x) => {
      if (typeof x !== 'string' || !x || out.indexOf(x) > -1) return;
      out.push(x);
    });
    return out.slice(0, 200);
  }

  function mergeLibLast(local, remote) {
    const out = {};
    const src = [remote, local];
    src.forEach((m) => {
      if (!m || typeof m !== 'object' || Array.isArray(m)) return;
      Object.keys(m).forEach((id) => {
        const rec = m[id];
        if (!id || !rec || typeof rec !== 'object' || Array.isArray(rec)) return;
        if (!out[id] || (Number(rec.at) || 0) > (Number(out[id].at) || 0)) out[id] = rec;
      });
    });
    const sorted = {};
    Object.keys(out).sort((a, b) => (Number(out[b] && out[b].at) || 0) - (Number(out[a] && out[a].at) || 0)).slice(0, 40).forEach((k) => { sorted[k] = out[k]; });
    return sorted;
  }

  function mergeSunnahFavs(local, remote) {
    const out = [];
    const seen = {};
    (Array.isArray(local) ? local : []).concat(Array.isArray(remote) ? remote : []).forEach((x) => {
      if (!x || typeof x.ref !== 'string' || seen[x.ref]) return;
      seen[x.ref] = 1;
      out.push(x);
    });
    return out.sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0)).slice(0, 200);
  }

  function mergeSyncData(local, remote) {
    const remoteNewer = syncTs(remote.updatedAt) > syncTs(Store.get('syncLocalStamp', 0));
    const settings = mergeSyncSettings(local, remote, remoteNewer);
    const favs = [];
    const seen = {};
    (local.favs || []).concat(remote.favs || []).forEach((url) => {
      if (typeof url === 'string' && !seen[url]) { seen[url] = 1; favs.push(url); }
    });
    return {
      app: 'noor-islam',
      schema: 3,
      challenges: mergeChallengeState(local.challenges, remote.challenges),
      settings: settings,
      favs: favs.slice(0, 500),
      lastRead: syncPickNewer(local.lastRead, remote.lastRead, 'at'),
      quranFavSurahs: Array.from(new Set(
        (Array.isArray(local.quranFavSurahs) ? local.quranFavSurahs : [])
          .concat(Array.isArray(remote.quranFavSurahs) ? remote.quranFavSurahs : [])
          .map((n) => Number(n))
          .filter((n) => n >= 1 && n <= 114)
      )).sort((a, b) => a - b),
      quranFavAyat: Array.from(new Set(
        (Array.isArray(local.quranFavAyat) ? local.quranFavAyat : [])
          .concat(Array.isArray(remote.quranFavAyat) ? remote.quranFavAyat : [])
          .map(String)
          .filter((r) => /^\d{1,3}:\d{1,3}$/.test(r))
      )).slice(0, 500),
      sunnahFavs: mergeSunnahFavs(local.sunnahFavs, remote.sunnahFavs),
      libFavs: mergeLibFavs(local.libFavs, remote.libFavs),
      libLast: mergeLibLast(local.libLast, remote.libLast),
      sunnahLast: syncPickNewer(local.sunnahLast, remote.sunnahLast, 'at'),
      sunnahLastSection: syncPickNewer(local.sunnahLastSection, remote.sunnahLastSection, 'at'),
      azkar: mergeAzkarData(local.azkar, remote.azkar),
      wird: mergeWirdData(local.wird, remote.wird),
      prayerLog: mergePrayerData(local.prayerLog, remote.prayerLog),
      fastingLog: mergeDayFlags(local.fastingLog, remote.fastingLog),
      zakat: syncPickNewer(local.zakat, remote.zakat, 'savedAt'),
      friday: mergeFridayData(local.friday, remote.friday),
      readLog: mergeReadLog(local.readLog, remote.readLog),
      khatmas: mergeKhatmas(local.khatmas, remote.khatmas),
      goals: mergeGoals(local.goals, remote.goals),
      updatedAt: new Date().toISOString()
    };
  }

  function syncApply(data) {
    const result = { changed: false, settings: false };
    if (!data) return result;
    if (Array.isArray(data.favs)) {
      const next = new Set(data.favs.filter((u) => typeof u === 'string').slice(0, 500));
      const same = next.size === favorites.size && Array.from(next).every((u) => favorites.has(u));
      if (!same) {
        favorites.clear();
        next.forEach((u) => favorites.add(u));
        const list = Array.from(favorites);
        if (activeProfileId()) updateActiveProfile((p) => { p.favs = list; });
        else Store.set('favs', list);
        renderRadioTabs();
        renderRadio();
        renderHomeFeatured();
        result.changed = true;
      }
    }
    if (data.lastRead && typeof data.lastRead === 'object') {
      const current = state.lastRead;
      if (!current || syncTs(data.lastRead.at) > syncTs(current.at)) {
        state.lastRead = data.lastRead;
        if (activeProfileId()) updateActiveProfile((p) => { p.lastRead = data.lastRead; Store.set('lastRead', data.lastRead); });
        else Store.set('lastRead', data.lastRead);
        result.changed = true;
      }
    }
    if (Array.isArray(data.quranFavSurahs)) {
      const next = new Set(data.quranFavSurahs.map((n) => Number(n)).filter((n) => n >= 1 && n <= 114));
      if (next.size !== quranFav.surahs.size || Array.from(next).some((n) => !quranFav.surahs.has(n))) {
        quranFav.surahs = next;
        saveQuranFav();
        renderSurahFavButton();
        result.changed = true;
      }
    }
    if (Array.isArray(data.quranFavAyat)) {
      const next = new Set(data.quranFavAyat.filter((r) => /^\d{1,3}:\d{1,3}$/.test(r)));
      if (next.size !== quranFav.ayat.size || Array.from(next).some((r) => !quranFav.ayat.has(r))) {
        quranFav.ayat = next;
        saveQuranFav();
        renderTafsirFavButton();
        result.changed = true;
      }
    }
    if (Array.isArray(data.quranBookmarks)) {
      const map = {};
      const addBm = (b) => {
        if (!b || Number(b.surah) < 1 || Number(b.surah) > 114 || Number(b.ayah) < 1) return;
        const s = Number(b.surah);
        const a = Number(b.ayah);
        const k = s + ':' + a;
        const entry = { surah: s, ayah: a, page: Number(b.page) || 0, at: Number(b.at) || 0 };
        if (!map[k] || entry.at > map[k].at) map[k] = entry;
      };
      quranMarks.bookmarks.forEach(addBm);
      data.quranBookmarks.forEach(addBm);
      const mergedBm = Object.keys(map).map((k) => map[k]).sort((a, b) => b.at - a.at).slice(0, 50);
      if (JSON.stringify(mergedBm) !== JSON.stringify(quranMarks.bookmarks)) {
        quranMarks.bookmarks = mergedBm;
        Store.set('bookmarks', mergedBm);
        Store.set('bookmark', mergedBm[0] || null);
        state.bookmark = mergedBm[0] || null;
        result.changed = true;
      }
    }
    if (data.quranNotes && typeof data.quranNotes === 'object' && !Array.isArray(data.quranNotes)) {
      let notesChanged = false;
      Object.keys(data.quranNotes).forEach((k) => {
        if (!/^\d{1,3}:\d{1,3}$/.test(k)) return;
        const nr = data.quranNotes[k];
        if (!nr || typeof nr.text !== 'string') return;
        const text = nr.text.slice(0, 2000);
        const cur = quranMarks.notes[k];
        const at = Number(nr.updatedAt || nr.at) || 0;
        if (text.trim()) {
          if (!cur || at > (cur.updatedAt || 0)) { quranMarks.notes[k] = { text: text, updatedAt: at }; notesChanged = true; }
        } else if (cur && at > (cur.updatedAt || 0)) {
          delete quranMarks.notes[k];
          notesChanged = true;
        }
      });
      if (notesChanged) {
        Store.set('quranNotes', quranMarks.notes);
        result.changed = true;
      }
    }
    if (Array.isArray(data.libFavs)) {
      const current = JSON.stringify(libFavIds());
      const merged = mergeLibFavs(libFavIds(), data.libFavs);
      if (JSON.stringify(merged) !== current) {
        Store.set('libFavs', merged);
        result.changed = true;
      }
    }
    if (data.libLast && typeof data.libLast === 'object' && !Array.isArray(data.libLast)) {
      const current = libLastMap();
      const merged = mergeLibLast(current, data.libLast);
      const canon = (m) => JSON.stringify(Object.keys(m).sort().map((k) => [k, m[k]]));
      if (canon(merged) !== canon(current)) {
        Store.set('libLast', merged);
        result.changed = true;
      }
    }
    if (Array.isArray(data.sunnahFavs)) {
      const current = JSON.stringify(sunnahFavs());
      if (current !== JSON.stringify(data.sunnahFavs)) {
        Store.set('sunnahFavs', data.sunnahFavs.slice(0, 200));
        result.changed = true;
      }
    }
    if (data.sunnahLast && typeof data.sunnahLast === 'object') {
      const current = sunnahLastRead();
      if (!current || syncTs(data.sunnahLast.at) > syncTs(current.at)) {
        Store.set('sunnahLast', data.sunnahLast);
        result.changed = true;
      }
    }
    if (data.sunnahLastSection && typeof data.sunnahLastSection === 'object') {
      const current = Store.get('sunnahLastSection', null);
      if (!current || syncTs(data.sunnahLastSection.at) > syncTs(current.at)) {
        Store.set('sunnahLastSection', data.sunnahLastSection);
        result.changed = true;
      }
    }
    if (data.azkar && typeof data.azkar === 'object') {
      const current = azkarRaw();
      if (JSON.stringify(current) !== JSON.stringify(data.azkar)) {
        Store.set('azkar', data.azkar);
        if (data.azkar.date === todayKey()) {
          state.azkarCounts = data.azkar.counts || {};
          state.azkarCompleted = data.azkar.completed || {};
          if (state.page === 'azkar') renderAzkar();
        }
        state.azkarHistory = data.azkar.history || state.azkarHistory;
        result.changed = true;
      }
    }
    if (data.wird) {
      const current = Store.get('wirdPlan', null);
      if (JSON.stringify(current) !== JSON.stringify(data.wird)) {
        Store.set('wirdPlan', data.wird);
        result.changed = true;
      }
    }
    if (data.prayerLog) {
      if (JSON.stringify(Store.get('prayerLog', null)) !== JSON.stringify(data.prayerLog)) {
        Store.set('prayerLog', data.prayerLog);
        result.changed = true;
      }
    }
    if (data.fastingLog) {
      if (JSON.stringify(Store.get('fastingLog', null)) !== JSON.stringify(data.fastingLog)) {
        Store.set('fastingLog', data.fastingLog);
        result.changed = true;
      }
    }
    if (data.zakat) {
      if (JSON.stringify(Store.get('zakatData', null)) !== JSON.stringify(data.zakat)) {
        Store.set('zakatData', data.zakat);
        result.changed = true;
      }
    }
    if (data.friday) {
      if (JSON.stringify(Store.get('fridaySalawat', null)) !== JSON.stringify(data.friday)) {
        Store.set('fridaySalawat', data.friday);
        result.changed = true;
      }
    }
    if (data.challenges && typeof data.challenges === 'object') {
      const next = normalizeChallengeState(data.challenges);
      if (JSON.stringify(next) !== JSON.stringify(challengeState())) {
        state.challenges = next;
        saveChallengeState();
        if (state.page === 'challenges') renderChallenges();
        result.changed = true;
      }
    }
    if (data.readLog && typeof data.readLog === 'object') {
      const next = mergeReadLog(readLogAll(), data.readLog);
      if (JSON.stringify(next) !== JSON.stringify(readLogAll())) {
        Store.set(READ_LOG_KEY, next);
        result.changed = true;
      }
    }
    if (Array.isArray(data.khatmas)) {
      const next = mergeKhatmas(khatmasAll(), data.khatmas);
      if (JSON.stringify(next) !== JSON.stringify(khatmasAll())) {
        Store.set(KHATMAS_KEY, next);
        result.changed = true;
      }
    }
    if (data.goals && typeof data.goals === 'object' && data.goals.updatedAt) {
      const current = goalsData();
      if (syncTs(data.goals.updatedAt) > syncTs(current.updatedAt)) {
        Store.set(GOALS_KEY, data.goals);
        result.changed = true;
      }
    }
    if (data.settings) {
      Object.keys(data.settings).forEach((key) => {
        if (SYNC_SETTING_KEYS.indexOf(key) === -1) return;
        const current = settingValue(key, undefined);
        if (String(current) !== String(data.settings[key])) {
          persistSetting(key, data.settings[key]);
          result.settings = true;
          result.changed = true;
        }
      });
    }
    paintQuranMarks();
    const marksDlg = $('#marksDialog');
    if (marksDlg && marksDlg.open) renderMarksDialog();
    return result;
  }

  function syncRenderUI() {
    renderWird();
    renderZakat(true);
    renderRamadan();
    renderDashboard();
    renderProgressPage();
    if (state.page === 'library') renderLibraryPage();
    renderNotifySetting();
    renderAccount();
    renderCloudProfile();
    renderCloudSettings();
  }

  function syncMaybeReload(settingsChanged) {
    if (!settingsChanged) return;
    try {
      const last = Number(sessionStorage.getItem('noor.syncReloadAt')) || 0;
      if (Date.now() - last < 15000) return;
      sessionStorage.setItem('noor.syncReloadAt', String(Date.now()));
      location.reload();
    } catch (e) {}
  }

  function syncSetStatus(kind, text) {
    const chip = $('#syncState');
    if (!chip) return;
    chip.classList.toggle('is-on', kind === 'on');
    chip.classList.toggle('is-error', kind === 'error');
    chip.textContent = text;
  }

  function syncSetAlert(kind, text) {
    syncAlertKind = kind || '';
    syncAlertText = text || '';
    syncRenderAlert();
  }

  function syncRenderAlert() {
    const alert = $('#syncAlert');
    if (alert) {
      alert.hidden = !syncAlertText;
      alert.textContent = syncAlertText;
      alert.classList.toggle('is-error', syncAlertKind === 'error');
      alert.classList.toggle('is-ok', syncAlertKind === 'ok');
      alert.classList.toggle('is-warn', syncAlertKind === 'warn');
    }
    const settingsMsg = $('#settingsSyncMsg');
    if (settingsMsg) {
      settingsMsg.hidden = !syncAlertText;
      settingsMsg.textContent = syncAlertText;
      settingsMsg.classList.toggle('is-ok', syncAlertKind === 'ok');
    }
  }

  function syncToggleConfigNote() {
    const note = $('#cloudConfigNote');
    if (note) note.hidden = !!syncConfig();
  }

  function syncRender() {
    renderAcctDevice();
    const card = $('#syncCard');
    if (!card) return;
    syncToggleConfigNote();
    if (!syncConfig()) { card.hidden = true; return; }
    card.hidden = false;
    const session = syncSession();
    const signedOut = $('#syncSignedOut');
    const signedIn = $('#syncSignedIn');
    if (signedOut) signedOut.hidden = !!session;
    if (signedIn) signedIn.hidden = !session;
    if (session) {
      const email = $('#syncUserEmail');
      if (email) email.textContent = session.user.email || 'حسابك السحابي';
      const name = $('#cloudUserName');
      if (name) {
        const p = state.cloudProfile;
        const meta = session.user.user_metadata || {};
        name.textContent = (p && p.display_name) || meta.display_name || meta.full_name || String(session.user.email || '').split('@')[0] || 'حسابك';
      }
      const avatar = $('#cloudUserAvatar');
      if (avatar) {
        const url = state.cloudProfile ? safeAvatarUrl(state.cloudProfile.avatar_url) : '';
        avatar.innerHTML = url
          ? '<img src="' + esc(url) + '" alt="" referrerpolicy="no-referrer" />'
          : esc((($('#cloudUserName') || {}).textContent || 'ن').trim().charAt(0) || 'ن');
      }
      const lastAt = $('#syncLastAt');
      if (lastAt) {
        const stamp = Number(Store.get('syncLastAt', 0)) || 0;
        lastAt.textContent = stamp
          ? 'آخر مزامنة: ' + new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(stamp))
          : 'لم تُزامن بعد على هذا الجهاز';
      }
      syncSetStatus(
        syncNeedsOwnerDecision ? 'error' : (navigator.onLine ? 'on' : 'off'),
        syncNeedsOwnerDecision ? 'مراجعة مطلوبة' : (navigator.onLine ? 'متصل' : 'دون اتصال')
      );
      const decision = $('#syncOwnerDecision');
      if (decision) decision.hidden = !syncNeedsOwnerDecision;
    } else {
      syncNeedsOwnerDecision = false;
      syncSetStatus('off', 'محلي فقط');
      const decision = $('#syncOwnerDecision');
      if (decision) decision.hidden = true;
      try {
        const hashError = sessionStorage.getItem('noor.syncHashError');
        if (hashError) {
          const err = $('#syncError');
          if (err) err.textContent = 'تعذّر إكمال الدخول: ' + hashError;
          sessionStorage.removeItem('noor.syncHashError');
        }
      } catch (e) {}
    }
    syncRenderAlert();
  }

  async function syncFetchRemote(userId) {
    try {
      const rows = await sbFetch('/rest/v1/progress?select=data,updated_at&user_id=eq.' + encodeURIComponent(userId));
      return Array.isArray(rows) && rows[0] ? rows[0].data : null;
    } catch (err) {
      if (err.status === 404) return null;
      throw err;
    }
  }

  function syncResetManagedData() {
    favorites.clear();
    if (activeProfileId()) updateActiveProfile((p) => { p.favs = []; p.lastRead = null; });
    Store.set('favs', []);
    state.lastRead = null;
    Store.set('lastRead', null);
    quranFav.surahs.clear();
    quranFav.ayat.clear();
    saveQuranFav();
    Store.set('sunnahFavs', []);
    Store.set('libFavs', []);
    Store.set('libLast', {});
    Store.set('sunnahLast', null);
    Store.set('sunnahLastSection', null);
    Store.set('azkar', null);
    state.azkarCounts = {};
    state.azkarCompleted = {};
    state.azkarHistory = {};
    Store.set('wirdPlan', null);
    Store.set('prayerLog', null);
    Store.set('fastingLog', null);
    Store.set('zakatData', null);
    Store.set('fridaySalawat', null);
    state.challenges = normalizeChallengeState(null);
    saveChallengeState();
    renderSurahFavButton();
    renderTafsirFavButton();
    renderRadioTabs();
    renderRadio();
    renderHomeFeatured();
  }

  async function syncApproveDeviceMerge() {
    const session = syncSession();
    if (!session) return;
    if (!window.confirm('سيتم دمج بيانات هذا الجهاز مع الحساب الحالي ورفعها إلى حسابك السحابي. هل تريد المتابعة؟')) return;
    syncOwnerMergeApproved = session.user.id;
    syncNeedsOwnerDecision = false;
    syncSetAlert('warn', 'جارٍ دمج بيانات الجهاز مع الحساب…');
    syncRender();
    syncRun(true);
  }

  async function syncUseAccountOnly() {
    const session = syncSession();
    if (!session) return;
    if (!window.confirm('ستُحفظ نسخة من بيانات هذا الجهاز محليًا، ثم تُعرض بيانات الحساب السحابي فقط. هل تريد المتابعة؟')) return;
    syncBusy = true;
    syncSetStatus('off', 'جارٍ فتح بيانات الحساب…');
    syncSetAlert('warn', 'نحفظ نسخة من بيانات الجهاز ثم نطبّق بيانات الحساب…');
    try {
      if (!(await syncRefresh())) throw Object.assign(new Error('expired'), { status: 401 });
      const current = syncSession();
      const remote = await syncFetchRemote(current.user.id);
      Store.set('syncDeviceBackup', { createdAt: new Date().toISOString(), data: syncCollect() });
      syncResetManagedData();
      const applied = remote ? syncApply(remote) : { changed: false, settings: false };
      const fallback = syncCollect();
      Store.set('syncOwnerId', current.user.id);
      Store.set('syncLastSettings', (remote && remote.settings) || fallback.settings || {});
      Store.set('syncLocalStamp', (remote && remote.updatedAt) || new Date().toISOString());
      Store.set('syncLastAt', Date.now());
      Store.set('syncPending', false);
      syncOwnerMergeApproved = '';
      syncNeedsOwnerDecision = false;
      syncSyncedHash = JSON.stringify(Object.assign({}, fallback, { updatedAt: '' }));
      Store.set('syncLastHash', syncSyncedHash);
      syncRenderUI();
      syncSetStatus('on', 'متصل');
      syncSetAlert('ok', remote ? 'تم فتح بيانات الحساب. نُسخ بيانات الجهاز السابقة محفوظة محليًا.' : 'هذا الحساب لا يحتوي بيانات بعد، وبيانات الجهاز السابقة محفوظة محليًا.');
      toast('تم فتح بيانات الحساب');
      syncMaybeReload(applied.settings);
    } catch (err) {
      if (err && err.status === 401) {
        Store.set('syncSession', null);
        syncSetStatus('error', 'انتهت الجلسة');
        syncSetAlert('error', 'انتهت الجلسة — سجّل الدخول من جديد.');
      } else {
        syncSetStatus('error', 'تعذّرت العملية');
        syncSetAlert('error', syncErrorText(err));
      }
      syncRender();
    } finally {
      syncBusy = false;
    }
  }

  async function syncRun(manual) {
    const session = syncSession();
    if (!session || syncBusy) return;
    const owner = syncOwnerId();
    if (owner && owner !== session.user.id && syncOwnerMergeApproved !== session.user.id) {
      syncNeedsOwnerDecision = true;
      syncSetStatus('error', 'مراجعة مطلوبة');
      syncSetAlert('warn', 'هذا الجهاز يحتوي بيانات مرتبطة بحساب سحابي آخر. اختر دمج بيانات الجهاز مع هذا الحساب، أو فتح بيانات الحساب فقط.');
      syncRender();
      return;
    }
    if (!navigator.onLine) {
      syncSetStatus('off', 'دون اتصال');
      syncSetAlert('warn', 'لا يوجد اتصال — التغييرات محفوظة على الجهاز وستتم المزامنة تلقائيًا عند عودة الإنترنت.');
      if (manual) toast('لا يوجد اتصال — ستتم المزامنة تلقائيًا عند عودته');
      Store.set('syncPending', true);
      return;
    }
    syncBusy = true;
    syncSetStatus('off', 'جارٍ المزامنة…');
    try {
      if (!(await syncRefresh())) throw Object.assign(new Error('expired'), { status: 401 });
      const current = syncSession();
      const remote = await syncFetchRemote(current.user.id);
      const local = syncCollect();
      const merged = remote ? mergeSyncData(local, remote) : local;
      merged.updatedAt = new Date().toISOString();
      const applied = syncApply(merged);
      await sbFetch('/rest/v1/progress', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify([{ user_id: current.user.id, data: merged, updated_at: merged.updatedAt }])
      });
      Store.set('syncOwnerId', current.user.id);
      Store.set('syncLastSettings', merged.settings || {});
      Store.set('syncLocalStamp', merged.updatedAt);
      Store.set('syncLastAt', Date.now());
      Store.set('syncPending', false);
      syncOwnerMergeApproved = '';
      syncNeedsOwnerDecision = false;
      syncSyncedHash = JSON.stringify(Object.assign({}, merged, { updatedAt: '' }));
      Store.set('syncLastHash', syncSyncedHash);
      syncRenderUI();
      syncSetStatus('on', 'متصل');
      syncSetAlert(manual ? 'ok' : '', manual ? (applied.changed ? 'تمت المزامنة وتحديث بياناتك على كل الأجهزة.' : 'كل شيء محدَّث بالفعل.') : '');
      if (manual) toast(applied.changed ? 'تمت المزامنة وتحديث بياناتك' : 'كل شيء محدَّث بالفعل');
      syncMaybeReload(applied.settings);
    } catch (err) {
      if (err && err.status === 401) {
        Store.set('syncSession', null);
        syncSetStatus('error', 'انتهت الجلسة');
        syncSetAlert('error', 'انتهت الجلسة — سجّل الدخول من جديد ثم أعد المحاولة.');
        renderSyncCardSafe();
        if (manual) toast('انتهت الجلسة — أرسل رابط دخول جديدًا');
      } else {
        Store.set('syncPending', true);
        syncRender();
        syncSetStatus('error', navigator.onLine ? 'تعذّرت المزامنة' : 'دون اتصال');
        syncSetAlert('error', syncErrorText(err));
        if (manual) toast(syncErrorText(err));
      }
    } finally {
      syncBusy = false;
    }
  }

  function renderSyncCardSafe() {
    try { syncRender(); } catch (e) {}
  }

  function syncTick() {
    const session = syncSession();
    if (!session || syncBusy || syncNeedsOwnerDecision || !navigator.onLine) return;
    const snapshot = syncCollect();
    const hash = JSON.stringify(Object.assign({}, snapshot, { updatedAt: '' }));
    if (hash === syncSyncedHash) return;
    syncRun(false);
  }

  function initSync() {
    const card = $('#syncCard');
    if (!card) return;
    syncSyncedHash = Store.get('syncLastHash', '') || '';
    syncToggleConfigNote();
    if (!syncConfig()) { card.hidden = true; return; }
    card.hidden = false;
    syncRender();
    if (Store.get('syncPending', false) && syncSession() && navigator.onLine) {
      syncSetAlert('warn', 'لم تكتمل آخر مزامنة. سنعيد المحاولة تلقائيًا.');
    }
    const mergeDeviceBtn = $('#syncMergeDevice');
    if (mergeDeviceBtn) mergeDeviceBtn.addEventListener('click', syncApproveDeviceMerge);
    const accountOnlyBtn = $('#syncUseAccount');
    if (accountOnlyBtn) accountOnlyBtn.addEventListener('click', syncUseAccountOnly);
    if (hasCloudSdk()) {
      initCloud().then(() => {
        syncRender();
        if (cloudUser()) {
          loadCloudProfile().then(syncRender);
          loadCloudIdentities();
          renderCloudProfile();
          renderCloudSettings();
        }
      });
    }

    const form = $('#syncForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = $('#syncEmail');
        const errEl = $('#syncError');
        const btn = $('#syncSendBtn');
        const email = input ? String(input.value || '').trim() : '';
        if (errEl) errEl.textContent = '';
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (errEl) errEl.textContent = 'أدخل بريدًا إلكترونيًا صحيحًا.';
          if (input) input.focus();
          return;
        }
        if (btn) btn.disabled = true;
        try {
          if (hasCloudSdk()) {
            await cloudMagicLink(email);
          } else {
            await syncSendLink(email);
          }
          toast('أرسلنا رابط الدخول إلى ' + email + ' — افتح بريدك واضغط الرابط');
          const hint = $('#syncHint');
          if (hint) hint.textContent = 'تم إرسال الرابط. إن لم يظهر خلال دقيقة، تحقق من مجلد غير المرغوب فيه ثم أعد المحاولة.';
          if (input) input.value = '';
        } catch (err) {
          if (errEl) errEl.textContent = syncErrorText(err);
        } finally {
          if (btn) btn.disabled = false;
        }
      });
    }

    const now = $('#syncNow');
    if (now) now.addEventListener('click', () => { syncRun(true); });
    const out = $('#syncSignOut');
    if (out) {
      out.addEventListener('click', async () => {
        out.disabled = true;
        try {
          await cloudSignOut();
          toast('تم تسجيل الخروج — بياناتك المحلية باقية على هذا الجهاز');
        } finally {
          out.disabled = false;
        }
      });
    }

    window.addEventListener('online', () => {
      syncRender();
      if (syncSession()) syncRun(false);
    });
    window.addEventListener('offline', () => { syncRender(); });

    if (syncSession()) {
      setTimeout(() => {
        let fresh = false;
        try {
          fresh = sessionStorage.getItem('noor.syncJustSignedIn') === '1';
          if (fresh) sessionStorage.removeItem('noor.syncJustSignedIn');
        } catch (e) {}
        if (fresh) toast('تم تسجيل الدخول — جارٍ مزامنة بياناتك');
        syncRun(true);
      }, 700);
    }
    clearInterval(syncTimer);
    syncTimer = setInterval(() => {
      if (syncSession() && !document.hidden) syncTick();
    }, 20000);

    window.addEventListener('pagehide', () => {
      const session = syncSession();
      if (!session || !navigator.onLine) return;
      if (syncNeedsOwnerDecision) return;
      const owner = syncOwnerId();
      if (owner && owner !== session.user.id && syncOwnerMergeApproved !== session.user.id) return;
      const snapshot = syncCollect();
      const hash = JSON.stringify(Object.assign({}, snapshot, { updatedAt: '' }));
      if (hash === syncSyncedHash) return;
      const cfg = syncConfig();
      if (!cfg) return;
      snapshot.updatedAt = new Date().toISOString();
      try {
        fetch(cfg.url + '/rest/v1/progress', {
          method: 'POST',
          keepalive: true,
          headers: {
            apikey: cfg.key,
            Authorization: 'Bearer ' + session.access_token,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal'
          },
          body: JSON.stringify([{ user_id: session.user.id, data: snapshot, updated_at: snapshot.updatedAt }])
        }).catch(() => {});
      } catch (e) {}
    });
  }

  /* ------------------------- واجهات الملف والإعدادات ------------------------- */

  function cloudDisplayName() {
    const user = cloudUser();
    if (!user) return '';
    const p = state.cloudProfile;
    const meta = user.user_metadata || {};
    return (p && p.display_name) || meta.display_name || meta.full_name || meta.name || String(user.email || '').split('@')[0] || 'مستخدم';
  }

  function sunnahTopicLabel(id) {
    const cat = SUNNAH_CAT();
    if (!cat || !id) return '';
    const t = cat.topics.find((x) => x.id === id);
    return t ? t.name : '';
  }

  function sunnahSubLabel(topicId, subId) {
    const cat = SUNNAH_CAT();
    if (!cat || !topicId || !subId) return '';
    const t = cat.topics.find((x) => x.id === topicId);
    const s = t && t.subs ? t.subs.find((x) => x.id === subId) : null;
    return s ? s.name : '';
  }

  function cloudSetAvatar(el, url, name) {
    if (!el) return;
    const safe = safeAvatarUrl(url);
    el.innerHTML = safe
      ? '<img src="' + esc(safe) + '" alt="" referrerpolicy="no-referrer" />'
      : esc((String(name || 'ن').trim().charAt(0) || 'ن'));
  }

  function azkarCategoryProgress(catId) {
    const cat = AZKAR.find((c) => c.id === catId);
    if (!cat) return { done: 0, total: 0, label: '' };
    let done = 0;
    cat.items.forEach((item, i) => {
      if ((state.azkarCounts[zikrKey(catId, i)] || 0) >= item.repeat) done++;
    });
    return { done: done, total: cat.items.length, label: cat.name };
  }

  function renderCloudProfile() {
    const user = cloudUser();
    const guest = $('#profileGuest');
    const body = $('#profileBody');
    if (guest) guest.hidden = !!user;
    if (body) body.hidden = !user;
    if (!user) return;

    const p = state.cloudProfile;
    const name = cloudDisplayName();
    const url = p && p.avatar_url;
    cloudSetAvatar($('#profilePageAvatar'), url, name);
    const nameEl = $('#profilePageName');
    if (nameEl) nameEl.textContent = name;
    const emailEl = $('#profilePageEmail');
    if (emailEl) emailEl.textContent = user.email || '—';
    const sinceEl = $('#profilePageSince');
    if (sinceEl) {
      sinceEl.textContent = p && p.created_at
        ? 'عضو منذ ' + formatProfileDate(p.created_at)
        : 'عضو في نور الإسلام';
    }
    const nameInput = $('#profileNameInput');
    if (nameInput && document.activeElement !== nameInput) nameInput.value = name;

    const lr = state.lastRead;
    const qLast = $('#profileQuranLast');
    const qBar = $('#profileQuranBar');
    const qProgress = $('#profileQuranProgress');
    if (lr) {
      const info = readingMeta(lr);
      const page = Number(lr.page) || 1;
      const juz = lr.juz || (window.QURAN_PAGE_JUZ && window.QURAN_PAGE_JUZ[page - 1]) || null;
      if (qLast) qLast.textContent = 'سورة ' + info.surah + ' — الآية ' + arNum(info.ayah) + (juz ? ' — الجزء ' + arNum(juz) : '');
      if (qBar) qBar.style.width = Math.max(1.5, Math.round((page / 604) * 100)) + '%';
      if (qProgress) qProgress.textContent = 'صفحة ' + arNum(page) + ' من 604' + (lr.at ? ' • آخر قراءة ' + formatProfileDate(lr.at) : '');
    } else {
      if (qLast) qLast.textContent = 'لم تبدأ القراءة بعد.';
      if (qBar) qBar.style.width = '0%';
      if (qProgress) qProgress.textContent = 'افتح المصحف وسيُحفظ موضعك تلقائيًا.';
    }

    const sl = sunnahLastRead();
    const slEl = $('#profileSunnahLast');
    if (slEl) {
      if (sl) {
        const sec = Store.get('sunnahLastSection', null);
        const topic = sec ? sunnahTopicLabel(sec.topic) : '';
        const sub = sec ? sunnahSubLabel(sec.topic, sec.sub) : '';
        slEl.textContent = (sl.bookName || 'الحديث') + ' — الحديث ' + arNum(sl.n) + (topic ? ' • ' + topic : '') + (sub ? ' / ' + sub : '');
      } else {
        const sec = Store.get('sunnahLastSection', null);
        const topic = sec ? sunnahTopicLabel(sec.topic) : '';
        slEl.textContent = topic ? 'آخر باب: ' + topic + (sec.sub ? ' — ' + sunnahSubLabel(sec.topic, sec.sub) : '') : 'لم تفتح حديثًا بعد.';
      }
    }
    const sCount = $('#profileSunnahCount');
    if (sCount) sCount.textContent = sunnahFavs().length ? arNum(sunnahFavs().length) + ' حديثًا في المفضلة' : 'لا مفضلات بعد.';

    const az = $('#profileAzkarToday');
    if (az) {
      const m = azkarCategoryProgress('morning');
      const e = azkarCategoryProgress('evening');
      const todayDone = state.azkarHistory[todayKey()] || [];
      az.textContent = 'الصباح ' + arNum(m.done) + ' / ' + arNum(m.total) + ' • المساء ' + arNum(e.done) + ' / ' + arNum(e.total) + (todayDone.length ? ' • اكتملت ' + arNum(todayDone.length) + ' فئات اليوم' : '');
    }
    const w = $('#profileWird');
    if (w) {
      const plan = wirdPlan();
      const stats = wirdStats(plan);
      w.textContent = 'الورد: صفحة ' + arNum(plan.currentPage) + ' من 604 • اليوم ' + arNum(stats.today) + ' صفحة • ختمة ' + arNum(stats.pct) + '٪';
    }

    const qf = $('#profileQuranFavs');
    if (qf) {
      const items = [];
      Array.from(quranFav.surahs).sort((a, b) => a - b).forEach((n) => {
        items.push(
          '<div class="cloud-fav-row"><button class="cloud-fav-item" type="button" data-qf-surah="' + n + '">' +
          '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-book"></use></svg><span>سورة ' + esc((SURAH_META[n - 1] || {}).name || '') + '</span></button>' +
          '<button class="cloud-fav-x" type="button" data-qf-remove-surah="' + n + '" aria-label="إزالة سورة من المفضلة">×</button></div>'
        );
      });
      Array.from(quranFav.ayat).forEach((ref) => {
        const parts = ref.split(':');
        const s = Number(parts[0]);
        const a = Number(parts[1]);
        const meta = SURAH_META[s - 1];
        if (!meta) return;
        items.push(
          '<div class="cloud-fav-row"><button class="cloud-fav-item" type="button" data-qf-ayah="' + s + ':' + a + '">' +
          '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-heart"></use></svg><span>سورة ' + esc(meta.name) + ' — الآية ' + arNum(a) + '</span></button>' +
          '<button class="cloud-fav-x" type="button" data-qf-remove-ayah="' + s + ':' + a + '" aria-label="إزالة آية من المفضلة">×</button></div>'
        );
      });
      qf.innerHTML = items.length ? items.join('') : '<p class="panel-hint">لا مفضلات قرآنية بعد — افتح المصحف واضغط قلب السورة، أو احفظ الآية من نافذة التفسير.</p>';
    }

    const sf = $('#profileSunnahFavs');
    if (sf) {
      const list = sunnahFavs().slice(0, 30);
      sf.innerHTML = list.length
        ? list.map((x) =>
            '<div class="cloud-fav-row"><button class="cloud-fav-item" type="button" data-sf-ref="' + esc(x.ref) + '">' +
            '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-star"></use></svg><span>' + esc(x.bookName || x.book) + ' — الحديث ' + arNum(x.n) + '</span></button>' +
            '<button class="cloud-fav-x" type="button" data-sf-remove="' + esc(x.ref) + '" aria-label="إزالة حديث من المفضلة">×</button></div>'
          ).join('')
        : '<p class="panel-hint">لا أحاديث مفضلة بعد — اضغط «مفضلة» على أي حديث في صفحة السنة.</p>';
    }

    const chip = $('#profileSyncState');
    if (chip) {
      const on = !!syncSession() && navigator.onLine;
      chip.textContent = on ? 'متصل' : 'دون اتصال';
      chip.classList.toggle('is-on', on);
    }
  }

  function renderCloudSettings() {
    const user = cloudUser();
    const guest = $('#settingsGuest');
    const body = $('#settingsBody');
    if (guest) guest.hidden = !!user;
    if (body) body.hidden = !user;
    if (!user) return;

    const emailNow = $('#settingsEmailNow');
    if (emailNow) emailNow.value = user.email || '';
    const p = state.cloudProfile;
    const emailId = cloudIdentity('email');
    const googleId = cloudIdentity('google');
    const facebookId = cloudIdentity('facebook');

    const emailState = $('#identityEmailState');
    if (emailState) {
      const on = !!emailId;
      emailState.textContent = on ? 'مرتبط' : 'غير مرتبط';
      emailState.classList.toggle('is-linked', on);
    }
    const emailText = $('#identityEmailText');
    if (emailText) emailText.textContent = emailId ? (user.email || 'بريد مسجّل') : 'لم تعيّن كلمة مرور بعد';
    const emailMethod = $('#identityEmail');
    if (emailMethod) emailMethod.textContent = emailId ? 'بريد وكلمة مرور' : 'بريد فقط (بدون كلمة مرور)';

    const setIdentityUi = (provider, identity, btn, state, text, label) => {
      const configured = cloudProviderEnabled(provider);
      if (state) {
        state.textContent = identity ? 'مرتبط' : configured ? 'غير مرتبط' : 'غير مهيأ';
        state.classList.toggle('is-linked', !!identity);
      }
      if (text) text.textContent = identity ? label + ' مرتبط بالحساب' : configured ? 'لم يُربط بعد' : 'يتطلب إعداد المزوّد في Supabase';
      if (btn) {
        btn.hidden = !configured;
        btn.textContent = identity ? 'فصل' : 'ربط';
      }
    };
    setIdentityUi('google', googleId, $('#identityGoogleBtn'), $('#identityGoogleState'), $('#identityGoogleText'), 'Google');
    setIdentityUi('facebook', facebookId, $('#identityFacebookBtn'), $('#identityFacebookState'), $('#identityFacebookText'), 'Facebook');

    const hint = $('#settingsPasswordHint');
    if (hint) {
      hint.textContent = emailId
        ? 'يمكنك تغيير كلمة المرور في أي وقت. ستبقى وسائل الدخول الأخرى مرتبطة بالحساب نفسه.'
        : 'لم تعيّن كلمة مرور بعد. عيّن واحدة الآن لتصبح قادرًا على الدخول بالبريد أيضًا مع بقاء Google/Facebook مربوطين.';
    }
  }

  async function cloudUpdatePassword(password) {
    const { error } = await cloudCall((c) => c.auth.updateUser({ password: password }));
    if (error) throw error;
    state.cloudRecovery = false;
  }

  async function cloudUpdateEmail(email) {
    const { error } = await cloudCall((c) => c.auth.updateUser({ email: email }));
    if (error) throw error;
  }

  function cloudSetError(sel, message) {
    const el = $(sel);
    if (el) el.textContent = message || '';
  }

  function cloudSwitchTab(tab) {
    const login = tab !== 'signup';
    const loginForm = $('#cloudLoginForm');
    const signupForm = $('#cloudSignupForm');
    if (loginForm) loginForm.hidden = !login;
    if (signupForm) signupForm.hidden = login;
    $('#cloudTabLogin') && $('#cloudTabLogin').classList.toggle('is-active', login);
    $('#cloudTabSignup') && $('#cloudTabSignup').classList.toggle('is-active', !login);
    const tl = $('#cloudTabLogin');
    const ts = $('#cloudTabSignup');
    if (tl) tl.setAttribute('aria-selected', login ? 'true' : 'false');
    if (ts) ts.setAttribute('aria-selected', login ? 'false' : 'true');
    cloudSetError('#syncError', '');
  }

  function initCloudUI() {
    const cfg = syncConfig();
    if (!cfg) return;
    const tabs = document.querySelectorAll('[data-cloud-tab]');
    tabs.forEach((b) => b.addEventListener('click', () => cloudSwitchTab(b.getAttribute('data-cloud-tab'))));

    const g = cloudProviderEnabled('google');
    const f = cloudProviderEnabled('facebook');
    const oauthRow = $('#cloudOauthRow');
    if (oauthRow) oauthRow.hidden = !(g || f);
    const gBtn = $('#cloudGoogle');
    if (gBtn) gBtn.hidden = !g;
    const fBtn = $('#cloudFacebook');
    if (fBtn) fBtn.hidden = !f;

    const loginForm = $('#cloudLoginForm');
    if (loginForm) loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      cloudSetError('#syncError', '');
      const email = String(($('#cloudLoginEmail') || {}).value || '').trim();
      const password = String(($('#cloudLoginPassword') || {}).value || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { cloudSetError('#syncError', 'أدخل بريدًا إلكترونيًا صحيحًا.'); return; }
      if (password.length < 1) { cloudSetError('#syncError', 'أدخل كلمة المرور.'); return; }
      const btn = $('#cloudLoginBtn');
      if (btn) btn.disabled = true;
      try {
        await cloudSignIn(email, password);
        loginForm.reset();
        toast('تم تسجيل الدخول بنجاح');
      } catch (err) {
        cloudSetError('#syncError', cloudErrorText(err));
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    const signupForm = $('#cloudSignupForm');
    if (signupForm) signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      cloudSetError('#syncError', '');
      const name = String(($('#cloudSignupName') || {}).value || '').trim();
      const email = String(($('#cloudSignupEmail') || {}).value || '').trim();
      const password = String(($('#cloudSignupPassword') || {}).value || '');
      const confirm = String(($('#cloudSignupConfirm') || {}).value || '');
      if (name.length < 2 || name.length > 60) { cloudSetError('#syncError', 'أدخل اسمًا من حرفين إلى 60 حرفًا.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { cloudSetError('#syncError', 'أدخل بريدًا إلكترونيًا صحيحًا.'); return; }
      if (password.length < 8) { cloudSetError('#syncError', 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.'); return; }
      if (password !== confirm) { cloudSetError('#syncError', 'كلمتا المرور غير متطابقتين.'); return; }
      const btn = $('#cloudSignupBtn');
      if (btn) btn.disabled = true;
      try {
        const data = await cloudSignUp(name, email, password);
        if (data && data.session) {
          signupForm.reset();
          toast('تم إنشاء الحساب وتسجيل دخولك');
        } else {
          signupForm.reset();
          const note = $('#cloudAuthNote');
          if (note) note.textContent = 'أُنشئ الحساب. افتح رسالة التأكيد على ' + email + ' ثم سجّل الدخول.';
          toast('أُنشئ الحساب — أكّد بريدك ثم سجّل الدخول');
        }
      } catch (err) {
        cloudSetError('#syncError', cloudErrorText(err));
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    const forgot = $('#cloudForgot');
    if (forgot) forgot.addEventListener('click', async () => {
      cloudSetError('#syncError', '');
      const email = String(($('#cloudLoginEmail') || {}).value || ($('#syncEmail') || {}).value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        cloudSetError('#syncError', 'أدخل بريدك في خانة الدخول أولًا ثم اضغط «نسيت كلمة المرور».');
        return;
      }
      forgot.disabled = true;
      try {
        await cloudForgot(email);
        cloudSetError('#settingsRecoveryMsg', '');
        toast('أرسلنا رابط استعادة كلمة المرور إلى ' + email);
      } catch (err) {
        cloudSetError('#syncError', cloudErrorText(err));
      } finally {
        forgot.disabled = false;
      }
    });

    ['google', 'facebook'].forEach((provider) => {
      const btn = $(provider === 'google' ? '#cloudGoogle' : '#cloudFacebook');
      if (!btn) return;
      btn.addEventListener('click', async () => {
        cloudSetError('#syncError', '');
        btn.disabled = true;
        try {
          await cloudSignInOauth(provider);
        } catch (err) {
          cloudSetError('#syncError', err && err.message === 'provider-off' ? 'هذه الوسيلة غير مفعّلة بعد.' : cloudErrorText(err));
          btn.disabled = false;
        }
      });
    });

    const nameForm = $('#profileNameForm');
    if (nameForm) nameForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      cloudSetError('#profileNameMsg', '');
      const name = String(($('#profileNameInput') || {}).value || '').trim();
      if (name.length < 2 || name.length > 60) { cloudSetError('#profileNameMsg', 'الاسم من حرفين إلى 60 حرفًا.'); return; }
      const btn = $('#profileNameSave');
      if (btn) btn.disabled = true;
      try {
        await cloudUpdateProfile({ display_name: name });
        await cloudCall((c) => c.auth.updateUser({ data: { display_name: name } })).catch(() => {});
        syncRender();
        toast('تم حفظ الاسم');
      } catch (err) {
        cloudSetError('#profileNameMsg', cloudErrorText(err));
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    const avatarBtn = $('#profileAvatarBtn');
    const avatarInput = $('#profileAvatarInput');
    if (avatarBtn && avatarInput) {
      avatarBtn.addEventListener('click', () => avatarInput.click());
      avatarInput.addEventListener('change', async () => {
        const file = avatarInput.files && avatarInput.files[0];
        avatarInput.value = '';
        if (!file) return;
        cloudSetError('#profileAvatarMsg', '');
        avatarBtn.disabled = true;
        try {
          await cloudUploadAvatar(file);
          syncRender();
          toast('تم تحديث صورتك');
        } catch (err) {
          cloudSetError('#profileAvatarMsg', err && err.message && /الصورة|ميجابايت|نوع/.test(err.message) ? err.message : cloudErrorText(err));
        } finally {
          avatarBtn.disabled = false;
        }
      });
    }
    const avatarRemove = $('#profileAvatarRemove');
    if (avatarRemove) avatarRemove.addEventListener('click', async () => {
      if (!window.confirm('إزالة الصورة الشخصية من حسابك؟')) return;
      try {
        await cloudRemoveAvatar();
        syncRender();
        toast('تمت إزالة الصورة');
      } catch (err) {
        cloudSetError('#profileAvatarMsg', cloudErrorText(err));
      }
    });

    const emailForm = $('#settingsEmailForm');
    if (emailForm) emailForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      cloudSetError('#settingsEmailMsg', '');
      const email = String(($('#settingsEmailNew') || {}).value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { cloudSetError('#settingsEmailMsg', 'أدخل بريدًا صحيحًا.'); return; }
      if (cloudUser() && email === cloudUser().email) { cloudSetError('#settingsEmailMsg', 'هذا هو بريدك الحالي.'); return; }
      const btn = $('#settingsEmailBtn');
      if (btn) btn.disabled = true;
      try {
        await cloudUpdateEmail(email);
        cloudSetError('#settingsEmailMsg', 'أرسلنا رسالة تأكيد إلى البريد الجديد. لن يتغير البريد قبل الضغط على الرابط.');
        toast('تحقق من بريدك الجديد لتأكيد التغيير');
        emailForm.reset();
        const now = $('#settingsEmailNow');
        if (now) now.value = (cloudUser() && cloudUser().email) || '';
        renderCloudSettings();
      } catch (err) {
        cloudSetError('#settingsEmailMsg', cloudErrorText(err));
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    const passForm = $('#settingsPasswordForm');
    if (passForm) passForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      cloudSetError('#settingsPasswordMsg', '');
      const p1 = String(($('#settingsPasswordNew') || {}).value || '');
      const p2 = String(($('#settingsPasswordConfirm') || {}).value || '');
      if (p1.length < 8) { cloudSetError('#settingsPasswordMsg', 'كلمة المرور 8 أحرف على الأقل.'); return; }
      if (p1 !== p2) { cloudSetError('#settingsPasswordMsg', 'كلمتا المرور غير متطابقتين.'); return; }
      const btn = $('#settingsPasswordBtn');
      if (btn) btn.disabled = true;
      try {
        await cloudUpdatePassword(p1);
        passForm.reset();
        toast('تم تعيين كلمة المرور');
        await loadCloudIdentities();
        renderCloudSettings();
      } catch (err) {
        cloudSetError('#settingsPasswordMsg', cloudErrorText(err));
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    $('#identityGoogleBtn') && $('#identityGoogleBtn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      cloudSetError('#identityMsg', '');
      btn.disabled = true;
      try {
        if (cloudIdentity('google')) {
          if (!window.confirm('فصل Google عن هذا الحساب؟')) return;
          await cloudUnlink('google');
          toast('تم فصل Google');
        } else {
          await cloudLink('google');
        }
      } catch (err) {
        cloudSetError('#identityMsg', err && err.message === 'provider-off' ? 'هذه الوسيلة غير مفعّلة بعد.' : cloudErrorText(err));
      } finally {
        btn.disabled = false;
      }
    });
    $('#identityFacebookBtn') && $('#identityFacebookBtn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      cloudSetError('#identityMsg', '');
      btn.disabled = true;
      try {
        if (cloudIdentity('facebook')) {
          if (!window.confirm('فصل Facebook عن هذا الحساب؟')) return;
          await cloudUnlink('facebook');
          toast('تم فصل Facebook');
        } else {
          await cloudLink('facebook');
        }
      } catch (err) {
        cloudSetError('#identityMsg', err && err.message === 'provider-off' ? 'هذه الوسيلة غير مفعّلة بعد.' : cloudErrorText(err));
      } finally {
        btn.disabled = false;
      }
    });

    const settingsSync = $('#settingsSyncNow');
    if (settingsSync) settingsSync.addEventListener('click', () => syncRun(true));
    const settingsLogout = $('#settingsLogout');
    if (settingsLogout) settingsLogout.addEventListener('click', async () => {
      await cloudSignOut();
      toast('تم تسجيل الخروج من هذا الجهاز');
      location.hash = '#account';
    });
    const settingsLogoutAll = $('#settingsLogoutAll');
    if (settingsLogoutAll) settingsLogoutAll.addEventListener('click', async () => {
      if (!window.confirm('تسجيل الخروج من كل الأجهزة المرتبطة بهذا الحساب؟ ستحتاج إعادة الدخول على كل جهاز.')) return;
      await cloudSignOut({ scope: 'global' });
      toast('تم تسجيل الخروج من كل الأجهزة');
      location.hash = '#account';
    });

    const delForm = $('#deleteAccountForm');
    if (delForm) delForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      cloudSetError('#deleteAccountMsg', '');
      const val = String(($('#deleteAccountConfirm') || {}).value || '').trim();
      if (val !== 'حذف') { cloudSetError('#deleteAccountMsg', 'اكتب كلمة «حذف» للتأكيد.'); return; }
      if (!window.confirm('سيُحذف حسابك وبياناتك من الخادم نهائيًا. سننزّل نسخة احتياطية كاملة قبل الحذف. هل أنت متأكد؟')) return;
      acctDownloadFullBackup(true);
      const btn = $('#deleteAccountBtn');
      if (btn) btn.disabled = true;
      try {
        await cloudDeleteAccount();
        delForm.reset();
        toast('تم حذف الحساب من الخادم — بيانات هذا الجهاز باقية');
        location.hash = '#account';
      } catch (err) {
        cloudSetError('#deleteAccountMsg', /could not find|function/i.test(String(err && err.message || '')) ? 'دالة الحذف غير مثبّتة في القاعدة — نفّذ schema.sql أولًا.' : cloudErrorText(err));
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    const pBody = $('#profile') || document;
    pBody.addEventListener('click', (e) => {
      const sBtn = e.target.closest('[data-qf-surah]');
      if (sBtn) { location.hash = '#quran'; selectSurah(Number(sBtn.getAttribute('data-qf-surah')), { scroll: true }); return; }
      const aBtn = e.target.closest('[data-qf-ayah]');
      if (aBtn) {
        const parts = aBtn.getAttribute('data-qf-ayah').split(':');
        location.hash = '#quran';
        jumpToAyah(Number(parts[0]), Number(parts[1]));
        return;
      }
      const hBtn = e.target.closest('[data-sf-ref]');
      if (hBtn) { location.hash = '#sunnah/' + hBtn.getAttribute('data-sf-ref'); return; }
      const rs = e.target.closest('[data-qf-remove-surah]');
      if (rs) {
        quranFav.surahs.delete(Number(rs.getAttribute('data-qf-remove-surah')));
        saveQuranFav(); renderSurahFavButton(); renderCloudProfile(); return;
      }
      const ra = e.target.closest('[data-qf-remove-ayah]');
      if (ra) {
        quranFav.ayat.delete(ra.getAttribute('data-qf-remove-ayah'));
        saveQuranFav(); renderTafsirFavButton(); renderCloudProfile(); return;
      }
      const rh = e.target.closest('[data-sf-remove]');
      if (rh) {
        const ref = rh.getAttribute('data-sf-remove');
        Store.set('sunnahFavs', sunnahFavs().filter((x) => x.ref !== ref));
        renderCloudProfile();
      }
    });
  }

  function openShortcutsDialog() {
    const dialog = $('#shortcutsDialog');
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function initKeyboard() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-shortcuts]');
      if (trigger) {
        e.preventDefault();
        openShortcutsDialog();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMenu();
        const menu = $('#sleepMenu');
        const btn = $('#sleepBtn');
        if (menu && !menu.hidden) {
          menu.hidden = true;
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      }
      const target = e.target;
      const typing = target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]');
      if (e.altKey && !e.ctrlKey && !e.metaKey && /^Digit[1-8]$/.test(e.code)) {
        e.preventDefault();
        const order = ['home', 'quran', 'radio', 'prayer', 'azkar', 'wird', 'more', 'account'];
        location.hash = '#' + order[Number(e.code.slice(5)) - 1];
        return;
      }
      if (typing) return;
      if ((e.key === '?' || e.key === '؟' || (e.shiftKey && e.code === 'Slash')) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        openShortcutsDialog();
        return;
      }
      if (e.code === 'KeyD' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        const toggle = $('#modeToggle');
        if (toggle) toggle.click();
        return;
      }
      if (e.code === 'Space') {
        if (state.page === 'tasbih') {
          e.preventDefault();
          tapTasbih();
          return;
        }
        if (state.page === 'radio') {
          e.preventDefault();
          const bar = $('#playerBar');
          const play = $('#playerPlay');
          if (state.currentStation && bar && !bar.hidden && play) play.click();
          else playCairo();
          return;
        }
      }
      if (state.page === 'quran' && state.quranMode === 'pages' && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const total = 604;
        const current = Number(state.quranPage) || 1;
        let next = 0;
        if (e.key === 'ArrowLeft') next = clamp(current + 1, 1, total);
        else if (e.key === 'ArrowRight') next = clamp(current - 1, 1, total);
        else if (e.key === 'Home') next = 1;
        else if (e.key === 'End') next = total;
        if (next && next !== current) {
          e.preventDefault();
          gotoPage(next);
          return;
        }
        if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          setQuranFont(state.quranFont + 2);
          return;
        }
        if (e.key === '-') {
          e.preventDefault();
          setQuranFont(state.quranFont - 2);
          return;
        }
      }
    });
  }

  function initServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    let updateNotified = false;
    const notifyUpdate = () => {
      if (updateNotified) return;
      updateNotified = true;
      toast('يتوفر تحديث جديد للموقع — أعد تحميل الصفحة لتطبيقه', 6000);
    };
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
        const trackInstalling = (worker) => {
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) notifyUpdate();
          });
        };
        reg.addEventListener('updatefound', () => trackInstalling(reg.installing));
        if (reg.installing) trackInstalling(reg.installing);
        if (reg.waiting && navigator.serviceWorker.controller) notifyUpdate();
        window.addEventListener('online', () => {
          reg.update().catch(() => {});
        });
      }).catch(() => {});
    });
  }

  /* ------------------------- حماية الأخطاء العامة ------------------------- */

  window.__noorErrors = [];
  let lastErrorToastAt = 0;

  function recordAppError(source, err) {
    try {
      const message = (err && err.message) ? err.message : String(err || '');
      window.__noorErrors.push({ source: source, message: message, at: Date.now() });
      if (window.__noorErrors.length > 20) window.__noorErrors.shift();
      const now = Date.now();
      if (now - lastErrorToastAt > 30000) {
        lastErrorToastAt = now;
        toast('حدث خطأ غير متوقع — إذا استمرت المشكلة فحدّث الصفحة أو أعد فتحها', 5000);
      }
    } catch (e) {
      /* تجاهل */
    }
  }

  function initErrorGuards() {
    window.addEventListener('error', (e) => {
      if (e && e.target && e.target !== window && e.target.tagName) return;
      recordAppError('error', (e && (e.error || e.message)) || 'error');
    });
    window.addEventListener('unhandledrejection', (e) => {
      recordAppError('promise', (e && e.reason) || 'rejection');
    });
  }

  function runInit(name, fn) {
    try {
      fn();
    } catch (e) {
      recordAppError('init:' + name, e);
    }
  }

  /* ------------------------- لغة الموقع ------------------------- */

  const LANG_KEY = 'lang';
  const RTL_LANGS = ['ar', 'iw', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb', 'bal'];
  let langScriptLoading = false;

  function currentLang() {
    const saved = Store.get(LANG_KEY, 'ar');
    return typeof saved === 'string' && saved ? saved : 'ar';
  }

  function setHtmlLang(code) {
    document.documentElement.lang = code;
    document.documentElement.dir = RTL_LANGS.indexOf(code) > -1 ? 'rtl' : 'ltr';
  }

  function writeGoogtrans(code) {
    if (typeof location.hostname !== 'string' || !location.hostname) return;
    if (code && code !== 'ar') {
      document.cookie = 'googtrans=/ar/' + code + ';path=/;max-age=31536000';
    } else {
      document.cookie = 'googtrans=;path=/;max-age=0';
      document.cookie = 'googtrans=;path=/;domain=' + location.hostname + ';max-age=0';
      document.cookie = 'googtrans=;path=/;domain=.' + location.hostname + ';max-age=0';
    }
  }

  function setLangStatus(text) {
    const el = $('#langStatus');
    if (el) el.textContent = text || '';
  }

  function langName(code) {
    const table = window.LANGUAGES || {};
    return table[code] || (code === 'ar' ? 'العربية' : code);
  }

  function populateLangSelect() {
    const select = $('#langSelect');
    if (!select) return;
    if (select.dataset.ready !== '1') {
      const table = window.LANGUAGES || {};
      const items = Object.keys(table).map((code) => ({ code: code, name: table[code] }));
      if (!items.some((i) => i.code === 'ar')) items.push({ code: 'ar', name: 'العربية' });
      items.sort((a, b) => {
        if (a.code === 'ar') return -1;
        if (b.code === 'ar') return 1;
        return a.name.localeCompare(b.name, 'ar');
      });
      select.innerHTML = items
        .map((i) => '<option value="' + esc(i.code) + '">' + esc(i.name) + '</option>')
        .join('');
      select.dataset.ready = '1';
    }
    select.value = currentLang();
  }

  function mountGoogleWidget() {
    const box = $('#googleTranslate');
    if (!box || !window.google || !window.google.translate) return false;
    if (box.dataset.ready !== '1') {
      try {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'ar',
            includedLanguages: '',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false
          },
          'googleTranslate'
        );
        box.dataset.ready = '1';
      } catch (e) {
        return false;
      }
    }
    return true;
  }

  function ensureGoogleTranslate(silent) {
    if (window.google && window.google.translate && window.google.translate.TranslateElement) {
      return mountGoogleWidget();
    }
    if (langScriptLoading) return true;
    if (!navigator.onLine) {
      if (!silent) setLangStatus('يلزم اتصال بالإنترنت لتحميل خدمة الترجمة. يمكنك التصفح بالعربية دون اتصال.');
      return false;
    }
    langScriptLoading = true;
    if (!silent) setLangStatus('جارٍ تحميل خدمة الترجمة…');
    window.googleTranslateElementInit = () => {
      langScriptLoading = false;
      mountGoogleWidget();
      if (!silent) {
        const code = currentLang();
        setLangStatus(
          code === 'ar'
            ? 'اختر اللغة، وتبقى نصوص المصحف والتفسير والأذكار بالعربية دائمًا.'
            : 'اللغة الحالية: ' + langName(code) + ' — اختر لغة أخرى أو عُد إلى العربية.'
        );
      }
    };
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.onerror = () => {
      langScriptLoading = false;
      if (!silent) setLangStatus('تعذر تحميل خدمة الترجمة الآن — تحقق من الاتصال ثم أعد المحاولة.');
    };
    document.head.appendChild(script);
    return true;
  }

  function applyLanguageChoice(code) {
    code = code || 'ar';
    const previous = currentLang();
    const label = code === 'ar' ? 'العربية' : langName(code);
    Store.set(LANG_KEY, code);
    writeGoogtrans(code);
    setHtmlLang(code);
    populateLangSelect();
    if (!navigator.onLine) {
      setLangStatus(
        code === 'ar'
          ? 'حُفظ اختيار العربية — يعود الموقع للعربية عند عودة الاتصال.'
          : 'حُفظ اختيار «' + label + '» — ستُترجم الواجهة عند عودة الاتصال.'
      );
      return;
    }
    if (code === previous) {
      setLangStatus(code === 'ar' ? 'واجهة الموقع بالعربية أصلًا.' : 'لغة الموقع مطبقة بالفعل: ' + label + '.');
      return;
    }
    try {
      sessionStorage.setItem('noor.langNotice', label);
    } catch (e) {
      /* تجاهل */
    }
    setLangStatus('جارٍ تطبيق الترجمة إلى ' + label + '…');
    setTimeout(() => location.reload(), 450);
  }

  function initLanguage() {
    const saved = currentLang();
    setHtmlLang(saved);
    populateLangSelect();
    if (saved !== 'ar') {
      writeGoogtrans(saved);
      const kick = () => {
        if (navigator.onLine) ensureGoogleTranslate(true);
      };
      if ('requestIdleCallback' in window) requestIdleCallback(kick, { timeout: 2500 });
      else setTimeout(kick, 1200);
    }

    let notice = '';
    try {
      notice = sessionStorage.getItem('noor.langNotice') || '';
      sessionStorage.removeItem('noor.langNotice');
    } catch (e) {
      notice = '';
    }
    if (notice) setTimeout(() => toast(notice === 'العربية' ? 'تمت العودة إلى العربية' : 'تم تطبيق ترجمة الواجهة إلى ' + notice, 3500), 900);

    const select = $('#langSelect');
    if (select) {
      select.addEventListener('change', () => applyLanguageChoice(select.value));
    }

    const btn = $('#langBtn');
    const dialog = $('#langDialog');
    if (btn && dialog) {
      btn.addEventListener('click', () => {
        if (!dialog.open) {
          if (typeof dialog.showModal === 'function') dialog.showModal();
          else dialog.setAttribute('open', '');
        }
        populateLangSelect();
        const code = currentLang();
        setLangStatus(
          code === 'ar'
            ? 'اختر اللغة، وتبقى نصوص المصحف والتفسير والأذكار بالعربية دائمًا.'
            : 'اللغة الحالية: ' + langName(code) + ' — اختر لغة أخرى أو عُد إلى العربية.'
        );
        ensureGoogleTranslate(false);
      });
    }

    const reset = $('#langReset');
    if (reset) {
      reset.addEventListener('click', () => {
        const already = currentLang() === 'ar';
        Store.set(LANG_KEY, 'ar');
        writeGoogtrans('ar');
        setHtmlLang('ar');
        populateLangSelect();
        if (already && !/translated/.test(document.documentElement.className)) {
          setLangStatus('واجهة الموقع بالعربية أصلًا.');
          return;
        }
        try {
          sessionStorage.setItem('noor.langNotice', 'العربية');
        } catch (e) {
          /* تجاهل */
        }
        location.reload();
      });
    }
  }

  /* ------------------------- تثبيت التطبيق ------------------------- */

  let installPromptEvent = null;

  function setInstallHint(text) {
    const hint = $('#installHint');
    if (hint && text) hint.textContent = text;
  }

  function refreshInstallHint() {
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      setInstallHint('أنت تستخدم نور الإسلام كتطبيق مثبت بالفعل. افتحه من الشاشة الرئيسية أو قائمة التطبيقات في أي وقت.');
      return;
    }
    if (installPromptEvent) {
      setInstallHint('جهازك يدعم التثبيت الآن — اضغط «ثبّت التطبيق الآن» وسيظهر رمز نور الإسلام بين تطبيقاتك.');
    }
  }

  function iosInstallHint() {
    return 'على آيفون وآيباد: افتح الموقع في Safari، اضغط زر «مشاركة» ثم «إضافة إلى الشاشة الرئيسية».';
  }

  function initInstall() {
    const btn = $('#installApp');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      installPromptEvent = e;
      if (btn) btn.disabled = false;
      refreshInstallHint();
    });
    window.addEventListener('appinstalled', () => {
      installPromptEvent = null;
      setInstallHint('تم تثبيت نور الإسلام على جهازك — ستجده في قائمة التطبيقات أو الشاشة الرئيسية.');
      toast('تم تثبيت التطبيق بنجاح');
    });
    if (btn) {
      btn.addEventListener('click', async () => {
        if (installPromptEvent) {
          const prompt = installPromptEvent;
          installPromptEvent = null;
          try {
            prompt.prompt();
            await prompt.userChoice;
          } catch (e) {
            /* المتصفح لم يعرض نافذة التثبيت */
          }
          return;
        }
        const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
        if (standalone) {
          toast('التطبيق مثبت بالفعل على جهازك');
          return;
        }
        const ua = navigator.userAgent || '';
        const iOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        if (iOS) {
          setInstallHint(iosInstallHint());
          toast('اتبع خطوات Safari لإضافة الموقع إلى الشاشة الرئيسية', 4200);
          return;
        }
        if (!/^https?:$/.test(location.protocol)) {
          setInstallHint('التثبيت يعمل عبر الرابط المنشور على الإنترنت (https) — افتح الموقع من رابطه الرسمي ثم اضغط التثبيت.');
          return;
        }
        setInstallHint('افتح قائمة المتصفح (⋮) واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» — وسيظهر نور الإسلام كتطبيق مستقل.');
        toast('افتح قائمة المتصفح واختر «تثبيت التطبيق»', 4200);
      });
    }
    refreshInstallHint();
  }

  /* ------------------------- الرقية الشرعية ------------------------- */

  let ruqyahPlaying = false;
  let ruqyahAudio = null;
  let ruqyahQueue = [];
  let ruqyahIndex = 0;
  let ruqyahPlan = [];
  let ruqyahPlanIdx = 0;
  let ruqyahSeq = 0;
  let ruqyahActiveBtn = null;
  let ruqyahTab = 0;

  function ruqyahSections() {
    const R = window.RUQYAH;
    if (!R) return [];
    return Object.keys(R)
      .map((k) => R[k])
      .filter((s) => s && Array.isArray(s.items));
  }

  function ruqyahSurahName(n) {
    return ((SURAH_META[n - 1] || {}).name || '') || '';
  }

  function ruqyahRef(s, from, to) {
    const one = from === to;
    return 'سورة ' + ruqyahSurahName(s) + ' • ' + (one ? 'الآية ' + arNum(from) : 'الآيات ' + arNum(from) + '–' + arNum(to));
  }

  function renderRuqyahTabs() {
    const tabs = $('#ruqyahTabs');
    const sections = ruqyahSections();
    if (!tabs || !sections.length) return;
    tabs.innerHTML = sections.map((s, i) =>
      '<button class="tab' + (i === ruqyahTab ? ' active' : '') + '" type="button" role="tab" aria-selected="' + (i === ruqyahTab) + '" data-tab="' + i + '">' + esc(s.name) + '</button>'
    ).join('');
  }

  function ruqyahItemHtml(si, ii, item) {
    if (item.kind === 'quran') {
      const body = '<div class="ruqyah-ayahs">' + (item.ayahs || []).map((ay) =>
        '<span class="ruqyah-ayah">' + esc(ay.t) + '<span class="rn">' + arNum(ay.a) + '</span></span>'
      ).join(' ') + '</div>';
      const actions =
        '<div class="ruqyah-actions">' +
          '<button class="ruqyah-play" type="button" data-ruqyah-play data-si="' + si + '" data-ii="' + ii + '">' +
            '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-play"></use></svg><span>استماع</span>' +
          '</button>' +
          '<button class="ruqyah-open" type="button" data-ruqyah-jump data-s="' + item.surah + '" data-a="' + item.from + '">' +
            '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-book"></use></svg>فتح في المصحف' +
          '</button>' +
        '</div>';
      const repeatChip = item.repeat > 1 ? '<span class="ruqyah-chip">تُكرَّر <b>' + arNum(item.repeat) + '</b> مرات</span>' : '';
      return (
        '<article class="ruqyah-item card reveal">' +
          '<div class="ruqyah-item-head"><h3>' + esc(item.title) + '</h3><span class="ruqyah-ref">' + esc(ruqyahRef(item.surah, item.from, item.to)) + '</span></div>' +
          body +
          (item.fadl ? '<p class="ruqyah-fadl">' + esc(item.fadl) + '</p>' : '') +
          '<div class="ruqyah-item-foot"><span class="ruqyah-chip">' + arNum((item.ayahs || []).length) + ' آية</span>' + repeatChip + actions + '</div>' +
        '</article>'
      );
    }
    if (item.kind === 'dua') {
      const foot = [];
      if (item.repeat > 1) foot.push('<span class="ruqyah-chip">تُكرَّر <b>' + arNum(item.repeat) + '</b> مرات</span>');
      return (
        '<article class="ruqyah-item card reveal">' +
          '<p class="ruqyah-dua">' + esc(item.text) + '</p>' +
          (item.manner ? '<p class="ruqyah-manner">' + esc(item.manner) + '</p>' : '') +
          (item.fadl ? '<p class="ruqyah-fadl">' + esc(item.fadl) + '</p>' : '') +
          (foot.length ? '<div class="ruqyah-item-foot">' + foot.join('') + '</div>' : '') +
        '</article>'
      );
    }
    return (
      '<article class="ruqyah-item card reveal">' +
        '<div class="ruqyah-item-head"><h3>' + esc(item.title || '') + '</h3></div>' +
        '<p class="ruqyah-text-item">' + esc(item.text) + '</p>' +
        (item.fadl ? '<p class="ruqyah-fadl">' + esc(item.fadl) + '</p>' : '') +
      '</article>'
    );
  }

  function renderRuqyah() {
    const box = $('#ruqyahContent');
    const sections = ruqyahSections();
    if (!box) return;
    if (!sections.length) {
      box.innerHTML = '<p class="source-note">تعذر تحميل بيانات الرقية — أعد تحميل الصفحة.</p>';
      return;
    }
    if (ruqyahTab < 0 || ruqyahTab >= sections.length) ruqyahTab = 0;
    renderRuqyahTabs();
    const section = sections[ruqyahTab];
    box.innerHTML =
      '<div class="ruqyah-section-head"><h2>' + esc(section.name) + '</h2>' +
      (section.intro ? '<p>' + esc(section.intro) + '</p>' : '') + '</div>' +
      section.items.map((item, ii) => ruqyahItemHtml(ruqyahTab, ii, item)).join('');
    observeReveals();
  }

  function ensureRuqyahAudio() {
    if (ruqyahAudio) return ruqyahAudio;
    ruqyahAudio = new Audio();
    ruqyahAudio.preload = 'none';
    ruqyahAudio.addEventListener('ended', () => ruqyahStep(1));
    return ruqyahAudio;
  }

  function ruqyahStop(finished, message) {
    if (ruqyahAudio) {
      ruqyahAudio.pause();
      ruqyahAudio.removeAttribute('src');
      try { ruqyahAudio.load(); } catch (e) { /* تجاهل */ }
    }
    ruqyahPlaying = false;
    ruqyahQueue = [];
    ruqyahIndex = 0;
    ruqyahPlan = [];
    ruqyahPlanIdx = 0;
    if (ruqyahActiveBtn) {
      ruqyahActiveBtn.classList.remove('is-on');
      const label = ruqyahActiveBtn.querySelector('span');
      if (label) label.textContent = 'استماع';
      ruqyahActiveBtn = null;
    }
    const stopBtn = $('#ruqyahStop');
    if (stopBtn) stopBtn.hidden = true;
    const now = $('#ruqyahNow');
    const sub = $('#ruqyahNowSub');
    if (now) now.textContent = finished ? 'تمت تلاوة الرقية' : 'لم يبدأ الاستماع بعد';
    if (sub) sub.textContent = message || (finished ? 'تقبّل الله — يمكنك اختيار قسم آخر أو إعادة التشغيل.' : 'اختر الشيخ ثم شغّل كل الآيات أو قسمًا بعينه.');
  }

  function ruqyahBuildPlan(surah, ayah) {
    const mapped = ayahEditionForCurrentReciter();
    const folder = ayahEveryAyahFolder();
    const number = globalAyahNumber(surah, ayah);
    const plan = [];
    if (mapped === DEFAULT_AYAH_EDITION) {
      plan.push(ayahAudioUrl(mapped, number, 128), ayahAudioUrl(mapped, number, 64));
    } else {
      if (mapped) {
        if (AYAH_LOW_EDITIONS.has(mapped)) plan.push(ayahAudioUrl(mapped, number, 64));
        else plan.push(ayahAudioUrl(mapped, number, 128), ayahAudioUrl(mapped, number, 64));
      }
      if (folder) plan.push(everyAyahUrl(folder, surah, ayah));
      plan.push(ayahAudioUrl(DEFAULT_AYAH_EDITION, number, 128), ayahAudioUrl(DEFAULT_AYAH_EDITION, number, 64));
      if (!mapped && !folder) {
        const recKey = String(state.ayahReciter);
        if (ayahFallbackNotified !== recKey) {
          ayahFallbackNotified = recKey;
          const recName = (RECITERS[state.ayahReciter] || {}).name || '';
          toast('لا يتوفر تسجيل آية بآية لـ ' + (recName || 'هذا القارئ') + ' — نستخدم صوت مشاري العفاسي', 3800);
        }
      }
    }
    return plan;
  }

  function ruqyahUpdateNow() {
    const cur = ruqyahQueue[ruqyahIndex];
    const now = $('#ruqyahNow');
    const sub = $('#ruqyahNowSub');
    if (!cur || !now || !sub) return;
    now.textContent = 'سورة ' + ruqyahSurahName(cur.s) + ' — الآية ' + arNum(cur.a);
    const rec = (RECITERS[state.ayahReciter] || {}).name || 'القارئ المختار';
    sub.textContent = 'بصوت ' + rec + ' • ' + arNum(ruqyahIndex + 1) + ' من ' + arNum(ruqyahQueue.length);
  }

  function ruqyahPlayCurrent() {
    const cur = ruqyahQueue[ruqyahIndex];
    if (!cur) {
      ruqyahStop(true);
      return;
    }
    const audio = ensureRuqyahAudio();
    ruqyahPlan = ruqyahBuildPlan(cur.s, cur.a);
    ruqyahPlanIdx = 0;
    ruqyahAudio.dataset.key = cur.s + ':' + cur.a;
    const seq = ++ruqyahSeq;
    ruqyahUpdateNow();
    audio.src = ruqyahPlan[0];
    const p = audio.play();
    if (p && p.catch) {
      p.catch((err) => {
        if (seq !== ruqyahSeq) return;
        if (err && err.name === 'AbortError') return;
        ruqyahHandleFailure();
      });
    }
  }

  function ruqyahHandleFailure() {
    if (!ruqyahPlaying) return;
    if (ruqyahPlanIdx + 1 < ruqyahPlan.length) {
      const next = ruqyahPlan[ruqyahPlanIdx + 1];
      if (ruqyahPlan[0].indexOf('/' + DEFAULT_AYAH_EDITION + '/') === -1 && next.indexOf('/' + DEFAULT_AYAH_EDITION + '/') > -1) {
        notifyAyahFallback();
      }
      ruqyahPlanIdx++;
      const seq = ++ruqyahSeq;
      ruqyahAudio.src = next;
      const p = ruqyahAudio.play();
      if (p && p.catch) {
        p.catch((err) => {
          if (seq !== ruqyahSeq) return;
          if (err && err.name === 'AbortError') return;
          ruqyahHandleFailure();
        });
      }
      return;
    }
    ruqyahStep(1, true);
  }

  function ruqyahStep(dir, failed) {
    if (!ruqyahPlaying) return;
    const next = ruqyahIndex + dir;
    if (next < 0 || next >= ruqyahQueue.length) {
      ruqyahStop(true);
      return;
    }
    ruqyahIndex = next;
    ruqyahPlayCurrent();
  }

  function ruqyahPlayList(list, btn) {
    if (!list || !list.length) return;
    if (!navigator.onLine) {
      toast('الاستماع للرقية يحتاج اتصال إنترنت');
      return;
    }
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    if (radio && !radio.paused) radio.pause();
    stopAyahPlayback();
    if (ruqyahRecCurrent) ruqyahRecStop();
    if (ruqyahActiveBtn) {
      ruqyahActiveBtn.classList.remove('is-on');
      const old = ruqyahActiveBtn.querySelector('span');
      if (old) old.textContent = 'استماع';
    }
    ruqyahActiveBtn = btn || null;
    if (ruqyahActiveBtn) {
      ruqyahActiveBtn.classList.add('is-on');
      const label = ruqyahActiveBtn.querySelector('span');
      if (label) label.textContent = 'إيقاف';
    }
    ruqyahPlaying = true;
    ruqyahQueue = list;
    ruqyahIndex = 0;
    const stopBtn = $('#ruqyahStop');
    if (stopBtn) stopBtn.hidden = false;
    ruqyahPlayCurrent();
  }

  function ruqyahQueueFromItem(item) {
    const surah = item.surah;
    const ayahs = (item.ayahs || []).map((ay) => ({ s: surah, a: Number(ay.a) || 1 }));
    const times = Math.max(1, Number(item.repeat) || 1);
    const list = [];
    for (let i = 0; i < times; i++) ayahs.forEach((x) => list.push(x));
    return list;
  }

  function ruqyahPlayAll() {
    const list = [];
    ruqyahSections().forEach((sec) => {
      sec.items.forEach((item) => {
        if (item.kind === 'quran') ruqyahQueueFromItem(item).forEach((x) => list.push(x));
      });
    });
    ruqyahPlayList(list, null);
  }

  /* ------------------------- اختبار القرآن ------------------------- */

  const QUIZ_ROUND = 10;
  const QUIZ_MODE_NAMES = {
    complete: 'أكمل الآية',
    surah: 'من أي سورة؟',
    ayahNum: 'رقم الآية',
    typing: 'اكتب الكلمة',
    trueFalse: 'صواب أم خطأ؟',
    order: 'رتّب الآيات',
    surahInfo: 'معلومات السورة',
    listen: 'استمع واختر'
  };
  const QUIZ_WORD_RE = /^[\u0600-\u06FF\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]+$/;
  const QUIZ_BADGE_RE = /[\u06DE\u06E9]/;

  const quizSession = {
    mode: '',
    questions: [],
    total: QUIZ_ROUND,
    i: 0,
    score: 0,
    answered: false,
    chosen: [],
    reviews: {},
    used: null,
    audio: null,
    audioTried: 0
  };

  const quizMeta = (s) => SURAH_META[clamp(Number(s) || 1, 1, SURAH_META.length) - 1] || SURAH_META[0];
  const quizRand = (n) => Math.floor(Math.random() * n);
  const quizPick = (list) => list[quizRand(list.length)];

  function quizShuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = quizRand(i + 1);
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  const quizBest = () => {
    const b = Store.get('quizBest', null);
    return b && typeof b === 'object' ? b : {};
  };
  const quizHasBest = (mode) => Object.prototype.hasOwnProperty.call(quizBest(), mode) && isFinite(Number(quizBest()[mode]));

  function renderQuizBestChips() {
    const best = quizBest();
    $$('#quizModes [data-best]').forEach((el) => {
      const mode = el.dataset.best;
      if (Object.prototype.hasOwnProperty.call(best, mode) && isFinite(Number(best[mode]))) {
        el.textContent = 'أفضل نتيجة ' + arNum(Math.round(Number(best[mode]))) + '٪';
        el.classList.add('has-best');
      } else {
        el.textContent = 'لم تُختبر بعد';
        el.classList.remove('has-best');
      }
    });
    const head = $('#quizHeadBest');
    if (head) {
      const vals = Object.keys(best)
        .filter((k) => QUIZ_MODE_NAMES[k] && isFinite(Number(best[k])))
        .map((k) => Number(best[k]));
      head.textContent = vals.length ? arNum(Math.round(Math.max.apply(null, vals))) + '٪' : '—';
    }
  }

  function quizSaveBest(mode, pct) {
    if (!mode) return;
    const best = quizBest();
    const prev = Number(best[mode]);
    if (!Object.prototype.hasOwnProperty.call(best, mode) || !isFinite(prev) || pct > prev) {
      best[mode] = Math.round(pct);
      Store.set('quizBest', best);
    }
    renderQuizBestChips();
  }

  const QUIZ_PAGE_MAX = 604;

  function quizNormalizeRange(from, to) {
    let a = clamp(Math.round(Number(from) || 1), 1, QUIZ_PAGE_MAX);
    let b = clamp(Math.round(Number(to) || QUIZ_PAGE_MAX), 1, QUIZ_PAGE_MAX);
    if (a > b) {
      const t = a;
      a = b;
      b = t;
    }
    return { from: a, to: b };
  }

  function quizNormalizeSurah(n) {
    const v = Math.round(Number(n));
    const max = window.SURAH_META ? window.SURAH_META.length : 114;
    return v >= 1 && v <= max ? v : null;
  }

  function quizSurahSpan(n) {
    const pages = window.QURAN_PAGES;
    const meta = window.SURAH_META;
    if (!pages || !meta || !meta[n - 1]) return [1, QUIZ_PAGE_MAX];
    let g = 0;
    for (let s = 1; s < n; s++) g += Number(meta[s - 1].count) || 0;
    const count = Number(meta[n - 1].count) || 0;
    if (!count) return [1, QUIZ_PAGE_MAX];
    return [Number(pages[g]) || 1, Number(pages[g + count - 1]) || QUIZ_PAGE_MAX];
  }

  let quizRange = (function () {
    const saved = Store.get('quizRange', null);
    const base = quizNormalizeRange(saved && saved.from, saved && saved.to);
    const surah = quizNormalizeSurah(saved && saved.surah);
    if (surah != null) {
      const span = quizSurahSpan(surah);
      return { surah: surah, from: span[0], to: span[1] };
    }
    return { surah: null, from: base.from, to: base.to };
  })();

  let quizJuzSpansCache = null;
  function quizJuzSpans() {
    if (quizJuzSpansCache) return quizJuzSpansCache;
    const juz = window.QURAN_PAGE_JUZ;
    const spans = {};
    if (juz && juz.length >= QUIZ_PAGE_MAX) {
      for (let p = 1; p <= QUIZ_PAGE_MAX; p++) {
        const z = clamp(Number(juz[p - 1]) || 1, 1, 30);
        if (!spans[z]) spans[z] = [p, p];
        else spans[z][1] = p;
      }
    }
    quizJuzSpansCache = [];
    for (let z = 1; z <= 30; z++) quizJuzSpansCache.push(spans[z] || [1, QUIZ_PAGE_MAX]);
    return quizJuzSpansCache;
  }

  function quizRangePool(from, to) {
    const pages = window.QURAN_PAGES;
    const meta = window.SURAH_META;
    const out = [];
    if (!pages || !meta) return out;
    let g = 0;
    for (let s = 1; s <= meta.length; s++) {
      const count = Number(meta[s - 1].count) || 0;
      for (let a = 1; a <= count; a++) {
        const p = Number(pages[g + a - 1]);
        if (p >= from && p <= to) out.push({ s: s, a: a });
      }
      g += count;
    }
    return out;
  }

  function quizCurrentPool() {
    const meta = window.SURAH_META;
    if (quizRange.surah != null && meta && meta[quizRange.surah - 1]) {
      const out = [];
      const count = Number(meta[quizRange.surah - 1].count) || 0;
      for (let a = 1; a <= count; a++) out.push({ s: quizRange.surah, a: a });
      return out;
    }
    return quizRangePool(quizRange.from, quizRange.to);
  }

  function quizArabicCount(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return arNum(n) + ' ' + few;
    return arNum(n) + ' ' + many;
  }

  function quizRangeSummaryText() {
    const stats = quizCurrentPool();
    if (quizRange.surah != null && window.SURAH_META && window.SURAH_META[quizRange.surah - 1]) {
      const name = window.SURAH_META[quizRange.surah - 1].name;
      if (!stats.length) return 'سورة ' + name + ' — لا توجد آيات في هذا النطاق';
      return 'سورة ' + name + ' — ' + quizArabicCount(stats.length, 'آية واحدة', 'آيتين', 'آيات', 'آية');
    }
    const surahs = new Set();
    for (let i = 0; i < stats.length; i++) surahs.add(stats[i].s);
    let label = quizRange.from === quizRange.to
      ? 'صفحة واحدة (' + arNum(quizRange.from) + ')'
      : (quizRange.from === 1 && quizRange.to === QUIZ_PAGE_MAX)
        ? 'كل المصحف'
        : 'الصفحات ' + arNum(quizRange.from) + ' – ' + arNum(quizRange.to);
    if (!stats.length) return label + ' — لا توجد آيات في هذا النطاق';
    return label + ' — ' + quizArabicCount(stats.length, 'آية واحدة', 'آيتين', 'آيات', 'آية') +
      ' في ' + quizArabicCount(surahs.size, 'سورة واحدة', 'سورتين', 'سور', 'سورة');
  }

  function quizUpdateRangeUI() {
    const fromEl = $('#quizPageFrom');
    const toEl = $('#quizPageTo');
    const juzEl = $('#quizJuzSelect');
    const surahEl = $('#quizSurahSelect');
    const summary = $('#quizRangeSummary');
    const locked = quizRange.surah != null;
    if (fromEl) fromEl.value = quizRange.from;
    if (toEl) toEl.value = quizRange.to;
    if (surahEl) surahEl.value = locked ? String(quizRange.surah) : 'all';
    if (juzEl) {
      const spans = quizJuzSpans();
      let match = 'all';
      for (let z = 0; z < spans.length; z++) {
        if (spans[z][0] === quizRange.from && spans[z][1] === quizRange.to) {
          match = String(z + 1);
          break;
        }
      }
      juzEl.value = locked ? 'all' : match;
      juzEl.disabled = locked;
    }
    if (fromEl) fromEl.disabled = locked;
    if (toEl) toEl.disabled = locked;
    if (summary) {
      summary.textContent = quizRangeSummaryText();
      summary.classList.toggle('is-empty', !quizCurrentPool().length);
    }
  }

  function setQuizRange(from, to, surah) {
    const base = quizNormalizeRange(from, to);
    quizRange = { surah: quizNormalizeSurah(surah), from: base.from, to: base.to };
    Store.set('quizRange', quizRange);
    quizUpdateRangeUI();
  }

  function setQuizSurah(surah) {
    if (surah == null) {
      setQuizRange(1, QUIZ_PAGE_MAX, null);
      return;
    }
    const span = quizSurahSpan(surah);
    setQuizRange(span[0], span[1], surah);
  }

  function initQuizRange() {
    const surahEl = $('#quizSurahSelect');
    if (surahEl && !surahEl.options.length) {
      let html = '<option value="all">كل السور</option>';
      const meta = window.SURAH_META || [];
      for (let s = 1; s <= meta.length; s++) html += '<option value="' + s + '">' + esc(meta[s - 1].name) + '</option>';
      surahEl.innerHTML = html;
      surahEl.addEventListener('change', () => {
        if (surahEl.value === 'all') setQuizSurah(null);
        else setQuizSurah(Number(surahEl.value));
      });
    }
    const juzEl = $('#quizJuzSelect');
    if (juzEl && !juzEl.options.length) {
      let html = '<option value="all">كل الأجزاء</option>';
      for (let z = 1; z <= 30; z++) html += '<option value="' + z + '">الجزء ' + arNum(z) + '</option>';
      juzEl.innerHTML = html;
      juzEl.addEventListener('change', () => {
        if (juzEl.value === 'all') {
          setQuizRange(1, QUIZ_PAGE_MAX, null);
          return;
        }
        const span = quizJuzSpans()[Number(juzEl.value) - 1] || [1, QUIZ_PAGE_MAX];
        setQuizRange(span[0], span[1], null);
      });
    }
    const fromEl = $('#quizPageFrom');
    const toEl = $('#quizPageTo');
    if (fromEl) fromEl.addEventListener('change', () => setQuizRange(fromEl.value, toEl ? toEl.value : quizRange.to, null));
    if (toEl) toEl.addEventListener('change', () => setQuizRange(fromEl ? fromEl.value : quizRange.from, toEl.value, null));
    quizUpdateRangeUI();
  }

  function quizWords(text) {
    return String(text || '').split(/\s+/).filter(Boolean);
  }

  function quizCleanWord(w) {
    return !!w && !QUIZ_BADGE_RE.test(w) && QUIZ_WORD_RE.test(w) && searchNorm(w).length >= 3 && w.length <= 16;
  }

  function quizRandomAyah(maxLen, minWords) {
    if (!window.QURAN_TEXT) return null;
    const used = quizSession.used || new Set();
    const pool = quizSession.pool && quizSession.pool.length ? quizSession.pool : null;
    for (let tries = 0; tries < (pool ? 240 : 120); tries++) {
      let s;
      let a;
      if (pool) {
        const ref = pool[quizRand(pool.length)];
        s = ref.s;
        a = ref.a;
      } else {
        s = quizRand(114) + 1;
        a = 0;
      }
      const ayahs = window.QURAN_TEXT[s - 1];
      if (!ayahs || !ayahs.length) continue;
      if (!a) a = quizRand(ayahs.length) + 1;
      const key = s + ':' + a;
      if (used.has(key)) continue;
      const text = ayahs[a - 1];
      if (!text || text.length > (maxLen || 200)) continue;
      if (minWords && quizWords(text).length < minWords) continue;
      used.add(key);
      return { s: s, a: a, text: text };
    }
    return null;
  }

  function quizSurahOptions(correctS) {
    const set = new Set([correctS]);
    const pool = quizSession.poolSurahs && quizSession.poolSurahs.length ? quizSession.poolSurahs : null;
    let guard = 0;
    if (pool) {
      while (set.size < 4 && guard++ < 300) set.add(quizPick(pool));
    }
    while (set.size < 4 && guard++ < 600) set.add(quizRand(114) + 1);
    return quizShuffle(Array.from(set)).map((s) => ({ label: 'سورة ' + quizMeta(s).name, correct: s === correctS }));
  }

  function quizNumberOptions(correct, max, count) {
    const set = new Set([correct]);
    const hi = Math.max(2, Math.floor(max || 1));
    let guard = 0;
    while (set.size < count && guard++ < 300) {
      const span = 1 + quizRand(Math.min(6, Math.max(1, hi - 1)));
      let v = correct + (quizRand(2) ? span : -span);
      if (v < 1 || v > hi) v = 1 + quizRand(hi);
      set.add(v);
    }
    return quizShuffle(Array.from(set)).map((v) => ({ label: arNum(v), correct: v === correct }));
  }

  function quizRefText(ref) {
    if (!ref) return '';
    const meta = quizMeta(ref.s);
    return 'سورة ' + meta.name + ' — الآية ' + arNum(ref.a);
  }

  function quizAyahCard(innerHtml, sub) {
    return '<div class="quiz-ayah-card"><p class="quiz-ayah">' + innerHtml + '</p>' +
      (sub ? '<span class="quiz-ayah-ref">' + esc(sub) + '</span>' : '') + '</div>';
  }

  function quizBlankAyah(text) {
    const words = quizWords(text);
    const idxs = [];
    for (let i = 1; i < words.length - 1; i++) if (quizCleanWord(words[i])) idxs.push(i);
    if (!idxs.length) {
      for (let i = 0; i < words.length; i++) if (quizCleanWord(words[i])) idxs.push(i);
    }
    if (!idxs.length) return null;
    const idx = quizPick(idxs);
    const word = words[idx];
    const before = words.slice(0, idx).join(' ');
    const after = words.slice(idx + 1).join(' ');
    const html = (before ? esc(before) + ' ' : '') +
      '<span class="quiz-blank" aria-label="كلمة ناقصة">؟؟؟</span>' +
      (after ? ' ' + esc(after) : '');
    return { word: word, idx: idx, html: html };
  }

  function quizDistractorWords(correctWord, count) {
    const out = [];
    const seen = new Set([searchNorm(correctWord)]);
    if (!window.QURAN_TEXT) return out;
    let guard = 0;
    while (out.length < count && guard++ < 900) {
      const s = quizRand(114) + 1;
      const ayahs = window.QURAN_TEXT[s - 1];
      if (!ayahs || !ayahs.length) continue;
      const words = quizWords(ayahs[quizRand(ayahs.length)]);
      if (!words.length) continue;
      const w = words[quizRand(words.length)];
      if (!quizCleanWord(w)) continue;
      const k = searchNorm(w);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(w);
    }
    return out;
  }

  function quizRandomAyahForBlank(maxLen) {
    return quizRandomAyah(maxLen, 5) || quizRandomAyah(maxLen, 3) || quizRandomAyah(maxLen, 2);
  }

  function quizBuildComplete() {
    const ay = quizRandomAyahForBlank(150);
    if (!ay) return null;
    const blank = quizBlankAyah(ay.text);
    if (!blank) return null;
    const distractors = quizDistractorWords(blank.word, 3);
    if (distractors.length < 3) return null;
    const options = quizShuffle(
      [{ label: blank.word, correct: true }].concat(distractors.map((w) => ({ label: w, correct: false })))
    );
    return {
      mode: 'complete',
      kind: 'mcq',
      title: 'أكمل الآية',
      promptHtml: '<p class="quiz-ask">اختر الكلمة التي تكمل الآية:</p>' +
        quizAyahCard(blank.html, quizRefText(ay)),
      options: options,
      correctLabel: blank.word,
      explainHtml: 'الكلمة الناقصة: «' + esc(blank.word) + '» — ' + esc(quizRefText(ay) + '.'),
      ref: ay
    };
  }

  function quizBuildSurah() {
    const ay = quizRandomAyah(170, 2);
    if (!ay) return null;
    return {
      mode: 'surah',
      kind: 'mcq',
      title: 'من أي سورة؟',
      promptHtml: '<p class="quiz-ask">من أي سورة هذه الآية؟</p>' + quizAyahCard(esc(ay.text), ''),
      options: quizSurahOptions(ay.s),
      correctLabel: 'سورة ' + quizMeta(ay.s).name,
      explainHtml: 'الآية من سورة ' + esc(quizMeta(ay.s).name) + ' — الآية ' + arNum(ay.a) + '.',
      ref: ay
    };
  }

  function quizBuildAyahNum() {
    if (!window.QURAN_TEXT) return null;
    const used = quizSession.used;
    const pool = quizSession.pool && quizSession.pool.length ? quizSession.pool : null;
    for (let tries = 0; tries < 240; tries++) {
      let s;
      let a;
      if (pool) {
        const ref = pool[quizRand(pool.length)];
        s = ref.s;
        a = ref.a;
      } else {
        s = quizRand(114) + 1;
        a = 0;
      }
      const meta = quizMeta(s);
      if (Number(meta.count) < 3) continue;
      if (!a) a = quizRand(Number(meta.count)) + 1;
      const key = s + ':' + a;
      if (used.has(key)) continue;
      const text = window.QURAN_TEXT[s - 1][a - 1];
      if (!text || text.length > 160) continue;
      used.add(key);
      return {
        mode: 'ayahNum',
        kind: 'mcq',
        title: 'رقم الآية',
        promptHtml: '<p class="quiz-ask">في سورة «' + esc(meta.name) + '»، ما رقم هذه الآية؟</p>' +
          quizAyahCard(esc(text), ''),
        options: quizNumberOptions(a, Number(meta.count), Math.min(4, Number(meta.count))),
        correctLabel: 'الآية ' + arNum(a),
        explainHtml: 'هذه الآية رقم ' + arNum(a) + ' من سورة ' + esc(meta.name) + '.',
        ref: { s: s, a: a }
      };
    }
    return null;
  }

  function quizBuildTyping() {
    const ay = quizRandomAyahForBlank(140);
    if (!ay) return null;
    const blank = quizBlankAyah(ay.text);
    if (!blank) return null;
    const letters = searchNorm(blank.word).length;
    return {
      mode: 'typing',
      kind: 'typing',
      title: 'اكتب الكلمة',
      promptHtml: '<p class="quiz-ask">اكتب الكلمة الناقصة:</p>' +
        quizAyahCard(blank.html, quizRefText(ay)) +
        '<p class="quiz-hint">تلميح: الكلمة من ' + arNum(letters) + ' حروف (بدون التشكيل).</p>',
      options: null,
      correctLabel: blank.word,
      inputCorrect: searchNorm(blank.word),
      explainHtml: 'الكلمة الناقصة: «' + esc(blank.word) + '» — ' + esc(quizRefText(ay) + '.'),
      ref: ay
    };
  }

  function quizBuildTrueFalse() {
    const ay = quizRandomAyah(150, 2);
    if (!ay) return null;
    const truth = Math.random() < 0.5;
    let claim = ay.s;
    if (!truth) {
      const pool = quizSession.poolSurahs && quizSession.poolSurahs.length ? quizSession.poolSurahs : null;
      let guard = 0;
      while (guard++ < 300) {
        claim = pool ? quizPick(pool) : quizRand(114) + 1;
        if (claim !== ay.s) break;
      }
      if (claim === ay.s) return null;
    }
    return {
      mode: 'trueFalse',
      kind: 'mcq',
      title: 'صواب أم خطأ؟',
      promptHtml: '<p class="quiz-ask">هل هذه الآية من سورة «' + esc(quizMeta(claim).name) + '»؟</p>' +
        quizAyahCard(esc(ay.text), ''),
      options: [
        { label: 'صواب', correct: truth },
        { label: 'خطأ', correct: !truth }
      ],
      correctLabel: truth ? 'صواب' : 'خطأ',
      explainHtml: (truth ? 'صواب — ' : 'خطأ — ') + 'الآية من ' + esc(quizRefText(ay)) + '.',
      ref: ay
    };
  }

  function quizBuildOrder() {
    if (!window.QURAN_TEXT) return null;
    const used = quizSession.used;
    const pool = quizSession.pool && quizSession.pool.length ? quizSession.pool : null;
    for (let tries = 0; tries < 240; tries++) {
      let s;
      let start;
      if (pool) {
        const ref = pool[quizRand(pool.length)];
        s = ref.s;
        start = ref.a - 1;
        const g = globalAyahNumber(s, start + 1);
        const pages = window.QURAN_PAGES;
        if (pages && g && (Number(pages[g]) > quizRange.to || Number(pages[g + 1]) > quizRange.to)) continue;
      } else {
        s = quizRand(114) + 1;
        start = 0;
      }
      const list = window.QURAN_TEXT[s - 1];
      if (!list || list.length < 3) continue;
      if (!pool) start = quizRand(list.length - 2);
      if (start + 2 >= list.length) continue;
      const key = 'o:' + s + ':' + start;
      if (used.has(key)) continue;
      const three = [list[start], list[start + 1], list[start + 2]];
      if (three.some((t) => !t || t.length > 95 || quizWords(t).length < 2)) continue;
      used.add(key);
      const items = three.map((text, rank) => ({ text: text, rank: rank }));
      return {
        mode: 'order',
        kind: 'order',
        title: 'رتّب الآيات',
        promptHtml: '<p class="quiz-ask">اضغط الآيات الثلاث بترتيبها في سورة «' + esc(quizMeta(s).name) + '»:</p>' +
          '<p class="quiz-hint" id="quizOrderHint">اختر الآية الأولى ثم الثانية ثم الثالثة.</p>',
        orderItems: quizShuffle(items),
        correctLabel: 'الترتيب الصحيح',
        explainHtml: 'الترتيب الصحيح من الآية ' + arNum(start + 1) + ' إلى ' + arNum(start + 3) + ' في سورة ' + esc(quizMeta(s).name) + '.',
        ref: { s: s, a: start + 1 }
      };
    }
    return null;
  }

  function quizBuildSurahInfo() {
    const pool = quizSession.poolSurahs && quizSession.poolSurahs.length ? quizSession.poolSurahs : null;
    const s = pool ? quizPick(pool) : quizRand(114) + 1;
    const meta = quizMeta(s);
    if (!meta) return null;
    const key = 'i:' + s + ':' + (Math.random() < 0.5 ? 't' : 'c');
    const used = quizSession.used;
    if (used.has(key)) return null;
    used.add(key);
    if (key.slice(-1) === 't') {
      const type = meta.type === 'مدنية' ? 'مدنية' : 'مكية';
      return {
        mode: 'surahInfo',
        kind: 'mcq',
        title: 'معلومات السورة',
        promptHtml: '<p class="quiz-ask">سورة «' + esc(meta.name) + '» هي سورة:</p>',
        options: quizShuffle([
          { label: 'مكية', correct: type === 'مكية' },
          { label: 'مدنية', correct: type === 'مدنية' }
        ]),
        correctLabel: type,
        explainHtml: 'سورة ' + esc(meta.name) + ' ' + type + '، وفيها ' + arNum(Number(meta.count)) + ' آية.',
        ref: { s: s, a: 1 }
      };
    }
    return {
      mode: 'surahInfo',
      kind: 'mcq',
      title: 'معلومات السورة',
      promptHtml: '<p class="quiz-ask">كم عدد آيات سورة «' + esc(meta.name) + '»؟</p>',
      options: quizNumberOptions(Number(meta.count), Math.max(20, Number(meta.count) + 10), 4),
      correctLabel: arNum(Number(meta.count)) + ' آية',
      explainHtml: 'سورة ' + esc(meta.name) + ' ' + (meta.type === 'مدنية' ? 'مدنية' : 'مكية') +
        '، وفيها ' + arNum(Number(meta.count)) + ' آية.',
      ref: { s: s, a: 1 }
    };
  }

  const QUIZ_BUILDERS = {
    complete: quizBuildComplete,
    surah: quizBuildSurah,
    ayahNum: quizBuildAyahNum,
    typing: quizBuildTyping,
    trueFalse: quizBuildTrueFalse,
    order: quizBuildOrder,
    surahInfo: quizBuildSurahInfo,
    listen: quizBuildListen
  };

  function quizBuildListen() {
    if (!window.QURAN_TEXT) return null;
    const used = quizSession.used;
    const pool = quizSession.pool && quizSession.pool.length ? quizSession.pool : null;
    for (let tries = 0; tries < 240; tries++) {
      let s;
      let a;
      if (pool) {
        const ref = pool[quizRand(pool.length)];
        s = ref.s;
        a = ref.a;
      } else {
        s = quizRand(114) + 1;
        a = 1;
      }
      const key = 'l:' + s + ':' + a;
      if (used.has(key)) continue;
      const ayahs = window.QURAN_TEXT[s - 1];
      if (!ayahs || !ayahs.length || !ayahs[a - 1]) continue;
      used.add(key);
      return {
        mode: 'listen',
        kind: 'listen',
        title: 'استمع واختر',
        promptHtml: '<p class="quiz-ask">استمع للآية ثم اختر سورتها:</p>' +
          '<p class="quiz-hint">الاستماع بصوت الشيخ مشاري العفاسي — يحتاج اتصالًا بالإنترنت.</p>',
        options: quizSurahOptions(s),
        correctLabel: 'سورة ' + quizMeta(s).name,
        explainHtml: 'الآية من سورة ' + esc(quizMeta(s).name) + ' — الآية ' + arNum(a) + '.',
        audio: { s: s, a: a },
        ref: { s: s, a: a }
      };
    }
    return null;
  }

  function quizEnsureAudio() {
    if (!quizSession.audio) {
      const audio = new Audio();
      audio.preload = 'none';
      audio.addEventListener('play', quizSyncAudioIcon);
      audio.addEventListener('pause', quizSyncAudioIcon);
      audio.addEventListener('ended', quizSyncAudioIcon);
      quizSession.audio = audio;
    }
    return quizSession.audio;
  }

  function quizSyncAudioIcon() {
    const btn = $('#quizPlayBtn');
    if (!btn) return;
    const playing = quizSession.audio && !quizSession.audio.paused;
    btn.classList.toggle('is-playing', !!playing);
    btn.setAttribute('aria-label', playing ? 'إيقاف الآية' : 'تشغيل الآية');
  }

  function quizStopAudio() {
    const audio = quizSession.audio;
    if (!audio) return;
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch (e) {
      /* تجاهل */
    }
    quizSyncAudioIcon();
  }

  function quizSilenceOthers() {
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    stopAyahPlayback();
    if (ruqyahPlaying) ruqyahStop(false);
    if (radio && !radio.paused) radio.pause();
  }

  function quizPlayAyahAudio(q) {
    if (!q || !q.audio) return;
    if (!navigator.onLine) {
      toast('الاستماع للآية يحتاج اتصال إنترنت');
      return;
    }
    quizSilenceOthers();
    const audio = quizEnsureAudio();
    const number = globalAyahNumber(q.audio.s, q.audio.a);
    const urls = [
      ayahAudioUrl(DEFAULT_AYAH_EDITION, number, 128),
      ayahAudioUrl(DEFAULT_AYAH_EDITION, number, 64)
    ];
    const note = $('#quizAudioNote');
    if (note) note.textContent = 'جارٍ تحميل الصوت…';
    const tryNext = () => {
      const url = urls.shift();
      if (!url) {
        if (note) note.textContent = 'تعذر تحميل الصوت — تحقق من الاتصال';
        toast('تعذر تحميل صوت الآية');
        return;
      }
      audio.onerror = tryNext;
      audio.src = url;
      const p = audio.play();
      if (p && p.catch) {
        p.catch(() => {
          if (note) note.textContent = 'اضغط زر التشغيل للاستماع';
        });
      }
    };
    tryNext();
  }

  function quizProgressUpdate() {
    const total = quizSession.total || QUIZ_ROUND;
    const done = Object.keys(quizSession.reviews).length;
    const bar = $('#quizProgress');
    if (bar) bar.style.width = Math.round((done / total) * 100) + '%';
  }

  function quizJumpLink(ref) {
    if (!ref) return '';
    return '<button class="quiz-jump" type="button" data-quiz-jump="' + ref.s + ':' + ref.a + '">' +
      '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-book"></use></svg> افتح في المصحف</button>';
  }

  function quizShowFeedback(q, ok, chosenLabel) {
    const fb = $('#quizFeedback');
    if (!fb) return;
    fb.hidden = false;
    fb.className = 'quiz-feedback ' + (ok ? 'is-ok' : 'is-bad');
    fb.innerHTML =
      '<div class="qf-head"><span class="qf-mark" aria-hidden="true">' + (ok ? '✓' : '✗') + '</span>' +
      '<strong>' + (ok ? 'إجابة صحيحة' : 'الإجابة الصحيحة: ' + esc(q.correctLabel)) + '</strong></div>' +
      '<p>' + q.explainHtml + '</p>' +
      (!ok && chosenLabel ? '<p class="qf-chosen">إجابتك: ' + esc(chosenLabel) + '</p>' : '') +
      quizJumpLink(q.ref);
    const next = $('#quizNext');
    if (next) {
      next.hidden = false;
      next.textContent = quizSession.i >= quizSession.total - 1 ? 'عرض النتيجة' : 'السؤال التالي';
      setTimeout(() => {
        if (!next.hidden && document.activeElement !== next) next.focus({ preventScroll: true });
      }, 30);
    }
    quizProgressUpdate();
  }

  function quizMarkOptions(q, chosenIdx) {
    $$('#quizOptions .quiz-option').forEach((btn, idx) => {
      btn.disabled = true;
      if (q.options[idx] && q.options[idx].correct) btn.classList.add('is-correct');
      if (idx === chosenIdx && q.options[idx] && !q.options[idx].correct) btn.classList.add('is-wrong');
    });
  }

  function quizRecord(q, ok, chosenLabel) {
    quizSession.answered = true;
    if (ok) quizSession.score++;
    quizSession.reviews[quizSession.i] = { ok: ok, chosen: chosenLabel, q: q };
    const scoreEl = $('#quizScore');
    if (scoreEl) scoreEl.textContent = arNum(quizSession.score);
  }

  function quizAfterMcq(q, chosenIdx) {
    const opt = q.options[chosenIdx];
    const ok = !!(opt && opt.correct);
    quizMarkOptions(q, chosenIdx);
    quizRecord(q, ok, opt ? opt.label : '');
    quizShowFeedback(q, ok, opt ? opt.label : '');
  }

  function quizOrderTap(btn) {
    const q = quizSession.questions[quizSession.i];
    if (!q || q.kind !== 'order' || quizSession.answered || btn.disabled) return;
    const idx = Number(btn.dataset.i);
    quizSession.chosen.push(idx);
    btn.disabled = true;
    btn.classList.add('is-picked');
    const badge = btn.querySelector('.qo-badge');
    if (badge) {
      badge.textContent = arNum(quizSession.chosen.length);
      badge.hidden = false;
    }
    const hint = $('#quizOrderHint');
    if (quizSession.chosen.length < 3) {
      if (hint) hint.textContent = quizSession.chosen.length === 1
        ? 'اختر الآية الثانية الآن.'
        : 'اختر الآية الثالثة والأخيرة.';
      return;
    }
    let ok = true;
    quizSession.chosen.forEach((itemIdx, pos) => {
      if (q.orderItems[itemIdx].rank !== pos) ok = false;
    });
    $$('#quizOptions .quiz-option').forEach((b) => {
      b.disabled = true;
      const rank = q.orderItems[Number(b.dataset.i)].rank;
      const badge2 = b.querySelector('.qo-badge');
      if (badge2) {
        badge2.textContent = arNum(rank + 1);
        badge2.hidden = false;
      }
      if (rank === 0) b.classList.add('is-correct');
      const chosenPos = quizSession.chosen.indexOf(Number(b.dataset.i));
      if (chosenPos > -1 && chosenPos !== rank) b.classList.add('is-wrong');
    });
    quizRecord(q, ok, quizSession.chosen.map((x) => arNum(q.orderItems[x].rank + 1)).join(' ← '));
    quizShowFeedback(q, ok, '');
  }

  function quizSubmitTyping() {
    const q = quizSession.questions[quizSession.i];
    if (!q || q.kind !== 'typing' || quizSession.answered) return;
    const input = $('#quizInput');
    if (!input) return;
    const val = input.value.trim();
    if (!val) {
      input.focus();
      toast('اكتب إجابتك أولًا');
      return;
    }
    const ok = searchNorm(val) === q.inputCorrect;
    input.disabled = true;
    const submit = $('#quizSubmit');
    if (submit) submit.disabled = true;
    quizRecord(q, ok, val);
    quizShowFeedback(q, ok, val);
  }

  function quizRenderQuestion() {
    const q = quizSession.questions[quizSession.i];
    if (!q) {
      quizFinish(false);
      return;
    }
    quizSession.answered = false;
    quizSession.chosen = [];
    quizStopAudio();
    const stage = $('#quizStage');
    if (stage) stage.hidden = false;
    const modes = $('#quizModes');
    if (modes) modes.hidden = true;
    const result = $('#quizResult');
    if (result) result.hidden = true;
    $('#quizModeName').textContent = QUIZ_MODE_NAMES[quizSession.mode] || '';
    $('#quizStep').textContent = 'السؤال ' + arNum(quizSession.i + 1) + ' من ' + arNum(quizSession.total);
    $('#quizScore').textContent = arNum(quizSession.score);
    $('#quizQuestion').innerHTML = q.promptHtml;
    const opts = $('#quizOptions');
    const typing = $('#quizTyping');
    const audioBox = $('#quizAudioBox');
    const fb = $('#quizFeedback');
    const next = $('#quizNext');
    fb.hidden = true;
    fb.innerHTML = '';
    fb.className = 'quiz-feedback';
    next.hidden = true;
    opts.innerHTML = '';
    opts.hidden = false;
    typing.hidden = true;
    audioBox.hidden = true;
    if (q.kind === 'typing') {
      opts.hidden = true;
      typing.hidden = false;
      const input = $('#quizInput');
      input.value = '';
      input.disabled = false;
      const submit = $('#quizSubmit');
      if (submit) submit.disabled = false;
      setTimeout(() => {
        if (state.page === 'quiz' && !quizSession.answered) input.focus({ preventScroll: true });
      }, 120);
    } else if (q.kind === 'order') {
      opts.innerHTML = q.orderItems.map((item, idx) =>
        '<button class="quiz-option quiz-order-option" type="button" data-i="' + idx + '">' +
        '<span class="qo-badge" aria-hidden="true" hidden></span>' +
        '<span class="qo-text quiz-order-text">' + esc(item.text) + '</span>' +
        '</button>'
      ).join('');
    } else {
      opts.innerHTML = q.options.map((opt, idx) =>
        '<button class="quiz-option" type="button" data-i="' + idx + '">' +
        '<span class="qo-key" aria-hidden="true">' + ['أ', 'ب', 'ج', 'د'][idx] + '</span>' +
        '<span class="qo-text">' + esc(opt.label) + '</span>' +
        '</button>'
      ).join('');
    }
    if (q.kind === 'listen') {
      audioBox.hidden = false;
      const note = $('#quizAudioNote');
      if (note) note.textContent = 'جارٍ تحميل الصوت…';
      quizPlayAyahAudio(q);
      const audio = quizSession.audio;
      if (audio && !audio.dataset.quizNoteBound) {
        audio.dataset.quizNoteBound = '1';
        audio.addEventListener('playing', () => {
          const n2 = $('#quizAudioNote');
          if (n2) n2.textContent = 'اضغط لإعادة الاستماع';
        });
      }
    }
    quizProgressUpdate();
    const stageBox = $('#quizStage');
    if (stageBox && stageBox.getBoundingClientRect().top < 0) {
      stageBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function quizStart(mode) {
    if (!QUIZ_MODE_NAMES[mode]) return;
    quizSession.mode = mode;
    quizSession.questions = [];
    quizSession.total = QUIZ_ROUND;
    quizSession.i = 0;
    quizSession.score = 0;
    quizSession.reviews = {};
    quizSession.used = new Set();
    quizSession.pool = (window.QURAN_PAGES || quizRange.surah != null) ? quizCurrentPool() : null;
    quizSession.poolSurahs = null;
    if (quizSession.pool) {
      quizSession.poolSurahs = [];
      for (let i = 0; i < quizSession.pool.length; i++) {
        const s = quizSession.pool[i].s;
        if (quizSession.poolSurahs.indexOf(s) < 0) quizSession.poolSurahs.push(s);
      }
      if (!quizSession.pool.length) {
        toast('لا توجد آيات في النطاق المحدد — عدّل الجزء أو الصفحات');
        quizReset();
        return;
      }
    }
    quizSession.answered = false;
    quizSession.chosen = [];
    quizStopAudio();
    const stage = $('#quizStage');
    const modes = $('#quizModes');
    const rangeBox = $('#quizRange');
    const result = $('#quizResult');
    if (modes) modes.hidden = true;
    if (rangeBox) rangeBox.hidden = true;
    if (result) result.hidden = true;
    if (stage) stage.hidden = false;
    $('#quizModeName').textContent = QUIZ_MODE_NAMES[mode];
    $('#quizStep').textContent = 'السؤال ١ من ' + arNum(QUIZ_ROUND);
    $('#quizScore').textContent = '٠';
    $('#quizProgress').style.width = '0%';
    $('#quizQuestion').innerHTML = '<p class="quiz-loading">جارٍ تجهيز الأسئلة من نص المصحف…</p>';
    $('#quizOptions').innerHTML = '';
    $('#quizTyping').hidden = true;
    $('#quizAudioBox').hidden = true;
    $('#quizFeedback').hidden = true;
    $('#quizNext').hidden = true;
    if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const build = () => {
      if (state.page !== 'quiz' || quizSession.mode !== mode) return;
      const builder = QUIZ_BUILDERS[mode];
      let guard = 0;
      while (quizSession.questions.length < QUIZ_ROUND && guard++ < 600) {
        const q = builder();
        if (q) quizSession.questions.push(q);
      }
      if (!quizSession.questions.length) {
        toast('تعذر تجهيز الأسئلة — تأكد من وجود ملف نص المصحف ثم أعد المحاولة');
        quizReset();
        return;
      }
      quizSession.total = quizSession.questions.length;
      quizRenderQuestion();
    };
    if (window.QURAN_TEXT) build();
    else ensureQuran().then(build).catch(() => {
      toast('تعذر تحميل نص المصحف — تحقق من الاتصال أو الملفات');
      quizReset();
    });
  }

  function quizReset() {
    quizStopAudio();
    quizSession.mode = '';
    quizSession.questions = [];
    quizSession.i = 0;
    quizSession.score = 0;
    quizSession.reviews = {};
    quizSession.answered = false;
    quizSession.chosen = [];
    const stage = $('#quizStage');
    const modes = $('#quizModes');
    const rangeBox = $('#quizRange');
    const result = $('#quizResult');
    if (stage) stage.hidden = true;
    if (result) result.hidden = true;
    if (rangeBox) rangeBox.hidden = false;
    if (modes) modes.hidden = false;
    renderQuizBestChips();
    quizUpdateRangeUI();
  }

  function quizQuit() {
    if (!quizSession.mode) return;
    const done = Object.keys(quizSession.reviews).length;
    if (!done) {
      quizReset();
      return;
    }
    quizFinish(true);
  }

  function quizFinish(aborted) {
    quizStopAudio();
    const done = Object.keys(quizSession.reviews).length;
    const total = aborted ? Math.max(1, quizSession.total) : quizSession.total;
    const pct = Math.round((quizSession.score / Math.max(1, aborted ? done : total)) * 100);
    if (!aborted) quizSaveBest(quizSession.mode, pct);
    const stage = $('#quizStage');
    const result = $('#quizResult');
    if (stage) stage.hidden = true;
    if (result) result.hidden = false;
    $('#quizResultMode').textContent = QUIZ_MODE_NAMES[quizSession.mode] || '';
    const title = aborted
      ? 'أنهيت الاختبار مبكرًا'
      : pct === 100
        ? 'ما شاء الله! علامة كاملة'
        : pct >= 80
          ? 'ممتاز — حفظ متين'
          : pct >= 60
            ? 'جيد جدًا'
            : pct >= 40
              ? 'بداية طيبة'
              : 'لا بأس — التكرار يعلم';
    $('#quizResultTitle').textContent = title;
    $('#quizResultText').textContent = 'أجبت إجابة صحيحة على ' + arNum(quizSession.score) + ' من ' +
      arNum(aborted ? done : quizSession.total) + ' سؤالًا في «' + (QUIZ_MODE_NAMES[quizSession.mode] || '') + '».';
    $('#quizResultPct').textContent = arNum(pct) + '٪';
    $('#quizResultScoreFrac').textContent = arNum(quizSession.score) + ' من ' + arNum(aborted ? done : quizSession.total);
    const ring = $('#quizRing');
    if (ring) ring.style.setProperty('--pct', pct + '%');
    const bestEl = $('#quizResultBest');
    if (aborted) {
      bestEl.textContent = 'أكمل الاختبار كاملًا لتُحفظ نتيجتك ضمن أفضل النتائج.';
    } else if (quizHasBest(quizSession.mode)) {
      bestEl.textContent = 'أفضل نتيجة لك في هذا النوع: ' + arNum(Math.round(Number(quizBest()[quizSession.mode]))) + '٪';
    } else {
      bestEl.textContent = '';
    }
    const review = $('#quizReview');
    if (review) {
      review.innerHTML = quizSession.questions.map((q, idx) => {
        const r = quizSession.reviews[idx];
        if (!r) {
          return '<li class="quiz-review-item is-skip"><span class="qr-mark" aria-hidden="true">—</span>' +
            '<div class="qr-body"><small>' + esc(q.title) + '</small><p>لم تُجب عن هذا السؤال.</p></div></li>';
        }
        return '<li class="quiz-review-item ' + (r.ok ? 'is-ok' : 'is-bad') + '">' +
          '<span class="qr-mark" aria-hidden="true">' + (r.ok ? '✓' : '✗') + '</span>' +
          '<div class="qr-body"><small>' + esc(q.title) + '</small>' +
          '<p>الإجابة الصحيحة: <strong>' + esc(q.correctLabel) + '</strong></p>' +
          (!r.ok && r.chosen ? '<p class="qr-chosen">إجابتك: ' + esc(r.chosen) + '</p>' : '') +
          (q.ref ? '<button class="quiz-jump" type="button" data-quiz-jump="' + q.ref.s + ':' + q.ref.a + '">افتح في المصحف</button>' : '') +
          '</div></li>';
      }).join('');
    }
    if (result) result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    renderQuizBestChips();
  }

  function renderQuizPage() {
    renderQuizBestChips();
  }

  let quizRangeReady = false;

  function ensureQuizRange() {
    if (quizRangeReady) return;
    quizRangeReady = true;
    initQuizRange();
  }

  function initQuiz() {
    const modes = $('#quizModes');
    if (modes) {
      modes.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mode]');
        if (btn) quizStart(btn.dataset.mode);
      });
    }
    const opts = $('#quizOptions');
    if (opts) {
      opts.addEventListener('click', (e) => {
        const btn = e.target.closest('.quiz-option');
        if (!btn || quizSession.answered) return;
        const q = quizSession.questions[quizSession.i];
        if (!q) return;
        if (q.kind === 'order') {
          quizOrderTap(btn);
          return;
        }
        quizAfterMcq(q, Number(btn.dataset.i));
      });
    }
    const next = $('#quizNext');
    if (next) {
      next.addEventListener('click', () => {
        if (quizSession.i >= quizSession.total - 1) {
          quizFinish(false);
          return;
        }
        quizSession.i++;
        quizRenderQuestion();
      });
    }
    const back = $('#quizBack');
    if (back) back.addEventListener('click', () => quizReset());
    const quit = $('#quizQuit');
    if (quit) quit.addEventListener('click', quizQuit);
    const submit = $('#quizSubmit');
    if (submit) submit.addEventListener('click', quizSubmitTyping);
    const input = $('#quizInput');
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          quizSubmitTyping();
        }
      });
    }
    const play = $('#quizPlayBtn');
    if (play) {
      play.addEventListener('click', () => {
        const q = quizSession.questions[quizSession.i];
        if (!q || !q.audio) return;
        if (quizSession.audio && !quizSession.audio.paused) {
          quizSession.audio.pause();
          return;
        }
        quizPlayAyahAudio(q);
      });
    }
    const fb = $('#quizFeedback');
    if (fb) {
      fb.addEventListener('click', (e) => {
        const jump = e.target.closest('[data-quiz-jump]');
        if (!jump) return;
        const parts = String(jump.dataset.quizJump).split(':').map(Number);
        quizReset();
        jumpToAyah(parts[0], parts[1]);
      });
    }
    const retry = $('#quizRetry');
    if (retry) {
      retry.addEventListener('click', () => quizStart(quizSession.mode || 'complete'));
    }
    const types = $('#quizTypes');
    if (types) types.addEventListener('click', () => quizReset());
    renderQuizBestChips();
  }

  function initRuqyah() {
    const tabs = $('#ruqyahTabs');
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const tab = e.target.closest('[data-tab]');
        if (!tab) return;
        ruqyahTab = Number(tab.dataset.tab) || 0;
        renderRuqyah();
        const active = tabs.querySelector('.tab.active');
        if (active) active.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
      });
    }
    const box = $('#ruqyahContent');
    if (box) {
      box.addEventListener('click', (e) => {
        const jump = e.target.closest('[data-ruqyah-jump]');
        if (jump) {
          jumpToAyah(Number(jump.dataset.s), Number(jump.dataset.a));
          return;
        }
        const play = e.target.closest('[data-ruqyah-play]');
        if (play) {
          if (ruqyahPlaying && ruqyahActiveBtn === play) {
            ruqyahStop(false);
            return;
          }
          const sections = ruqyahSections();
          const item = ((sections[Number(play.dataset.si)] || {}).items || [])[Number(play.dataset.ii)];
          if (item) ruqyahPlayList(ruqyahQueueFromItem(item), play);
        }
      });
    }
    const playAll = $('#ruqyahPlayAll');
    if (playAll) playAll.addEventListener('click', ruqyahPlayAll);
    const stopBtn = $('#ruqyahStop');
    if (stopBtn) stopBtn.addEventListener('click', () => ruqyahStop(false));
    const reciter = $('#ruqyahReciter');
    if (reciter) {
      reciter.addEventListener('change', () => {
        setAyahReciter(reciter.value);
        if (ruqyahPlaying) {
          ruqyahPlan = [];
          ruqyahPlanIdx = 0;
          ruqyahSeq++;
          ruqyahPlayCurrent();
        }
      });
    }
  }

  /* ------------------ تسجيلات الرقية الكاملة ------------------ */

  const RUQYAH_REC_TAGS = [
    { key: 'all', label: 'الكل' },
    { key: 'fav', label: 'المفضلة' },
    { key: 'عين', label: 'للعين' },
    { key: 'حسد', label: 'للحسد' },
    { key: 'سحر', label: 'للسحر' },
    { key: 'مس', label: 'للمس' },
    { key: 'منزل', label: 'للمنزل' },
    { key: 'شامل', label: 'شاملة لكل شيء' }
  ];
  let ruqyahRecTag = 'all';
  let ruqyahRecQuery = '';
  let ruqyahRecAudio = null;
  let ruqyahRecCurrent = null;
  let ruqyahRecSeeking = false;
  let ruqyahRecSeekTarget = null;
  let ruqyahRecSeekFrac = null;
  let ruqyahRecSeekRetry = 0;
  let ruqyahRecErrRetry = 0;
  let ruqyahRecErrTimer = null;

  function ruqyahRecFavs() {
    const raw = Store.get('ruqyahFav', []);
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string' && x.length <= 60).slice(0, 200) : [];
  }

  function ruqyahRecFavHas(id) {
    return ruqyahRecFavs().indexOf(id) > -1;
  }

  function toggleRuqyahRecFav(id) {
    const list = ruqyahRecFavs();
    const i = list.indexOf(id);
    if (i > -1) list.splice(i, 1);
    else list.push(id);
    Store.set('ruqyahFav', list.slice(0, 200));
    return i === -1;
  }

  function ruqyahRecSubText(ra, extra) {
    return ruqyahRecSheikh(ra) + ' • ' + ra.tags.join('، ') + ' • ' + ruqyahRecDur(ra.sec) + (extra ? ' • ' + extra : '');
  }

  function ruqyahRecBuffering(on) {
    if (!ruqyahRecCurrent) return;
    const player = $('#ruqyahRecPlayer');
    const sub = $('#ruqyahRecNowSub');
    if (player) player.classList.toggle('is-buffering', !!on);
    if (sub) sub.textContent = ruqyahRecSubText(ruqyahRecCurrent, on ? 'جارٍ التحميل…' : '');
  }

  function ruqyahRecList() {
    return Array.isArray(window.RUQYAH_AUDIO) ? window.RUQYAH_AUDIO : [];
  }

  function ruqyahRecUrl(ra) {
    return 'https://archive.org/download/' + ra.archiveId + '/' + encodeURIComponent(ra.file);
  }

  function ruqyahRecSheikh(ra) {
    return ra.sheikh || 'قارئ غير مذكور';
  }

  function ruqyahRecDur(sec) {
    const m = Math.max(1, Math.round(Number(sec) / 60));
    if (m < 60) return arNum(m) + ' دقيقة';
    const h = Math.floor(m / 60);
    const rest = m % 60;
    const hTxt = h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : arNum(h) + ' ساعات';
    return hTxt + (rest ? ' و' + arNum(rest) + ' دقيقة' : '');
  }

  function ruqyahRecClock(sec) {
    const total = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return arNum(m) + ':' + (s < 10 ? '٠' : '') + arNum(s);
  }

  function ruqyahRecMatches(ra) {
    if (ruqyahRecTag === 'fav') {
      if (!ruqyahRecFavHas(ra.id)) return false;
    } else if (ruqyahRecTag !== 'all' && ra.tags.indexOf(ruqyahRecTag) < 0) return false;
    if (!ruqyahRecQuery) return true;
    const q = normalizeArabicName(ruqyahRecQuery);
    if (!q) return true;
    return normalizeArabicName(ra.title + ' ' + (ra.sheikh || '')).indexOf(q) >= 0;
  }

  function ruqyahRecSyncUI() {
    const playingId = ruqyahRecAudio && !ruqyahRecAudio.paused && ruqyahRecCurrent ? ruqyahRecCurrent.id : '';
    $$('#ruqyahRecList .rr-item').forEach((item) => {
      const btn = item.querySelector('[data-ra]');
      if (!btn) return;
      const on = btn.dataset.ra === playingId;
      item.classList.toggle('is-playing', on);
      btn.setAttribute('aria-label', (on ? 'إيقاف: ' : 'تشغيل: ') + (btn.dataset.title || ''));
      const use = btn.querySelector('use');
      if (use) use.setAttribute('href', on ? '#i-pause' : '#i-play');
    });
  }

  function ruqyahRecPaintSeek() {
    const audio = ruqyahRecAudio;
    const seek = $('#ruqyahRecSeek');
    const time = $('#ruqyahRecTime');
    if (!audio || !seek || !ruqyahRecCurrent) return;
    const dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : Number(ruqyahRecCurrent.sec) || 0;
    const target = ruqyahRecSeekTarget != null
      ? ruqyahRecSeekTarget
      : ruqyahRecSeekFrac != null && dur
        ? ruqyahRecSeekFrac * dur
        : null;
    const pct = ruqyahRecSeeking
      ? Math.min(100, Math.max(0, Number(seek.value) / 10))
      : target != null && dur
        ? Math.min(100, Math.max(0, (target / dur) * 100))
        : (dur ? Math.min(100, Math.max(0, (audio.currentTime / dur) * 100)) : 0);
    if (!ruqyahRecSeeking) seek.value = String(Math.round(pct * 10));
    seek.style.background = 'linear-gradient(to right, var(--gold) ' + pct + '%, var(--gold-line) ' + pct + '%)';
    if (time) {
      const shown = target != null ? target : audio.currentTime;
      time.textContent = ruqyahRecClock(shown) + ' / ' + ruqyahRecClock(dur);
    }
  }

  function ruqyahRecTick() {
    const audio = ruqyahRecAudio;
    if (audio && ruqyahRecSeekFrac != null && isFinite(audio.duration) && audio.duration > 0) {
      const at = ruqyahRecSeekFrac * audio.duration;
      ruqyahRecSeekFrac = null;
      ruqyahRecSeekTarget = at;
      audio.currentTime = at;
    }
    ruqyahRecPaintSeek();
  }

  function ruqyahRecNudge(delta) {
    const audio = ruqyahRecAudio;
    if (!audio || !ruqyahRecCurrent || !isFinite(audio.duration) || audio.duration <= 0) return;
    audio.currentTime = Math.min(audio.duration, Math.max(0, audio.currentTime + delta));
    ruqyahRecPaintSeek();
  }

  function ruqyahRecEnsureAudio() {
    if (ruqyahRecAudio) return ruqyahRecAudio;
    ruqyahRecAudio = new Audio();
    ruqyahRecAudio.preload = 'metadata';
    ruqyahRecAudio.addEventListener('timeupdate', ruqyahRecTick);
    ruqyahRecAudio.addEventListener('durationchange', ruqyahRecTick);
    ruqyahRecAudio.addEventListener('loadedmetadata', ruqyahRecTick);
    ruqyahRecAudio.addEventListener('seeked', () => {
      if (ruqyahRecSeekTarget != null && Math.abs(ruqyahRecAudio.currentTime - ruqyahRecSeekTarget) > 2 && ruqyahRecSeekRetry < 3) {
        ruqyahRecSeekRetry++;
        ruqyahRecAudio.currentTime = ruqyahRecSeekTarget;
        return;
      }
      ruqyahRecSeekTarget = null;
      ruqyahRecSeekRetry = 0;
      ruqyahRecTick();
    });
    ruqyahRecAudio.addEventListener('play', ruqyahRecSyncUI);
    ruqyahRecAudio.addEventListener('pause', ruqyahRecSyncUI);
    ruqyahRecAudio.addEventListener('ended', () => ruqyahRecStop());
    ruqyahRecAudio.addEventListener('waiting', () => ruqyahRecBuffering(true));
    ruqyahRecAudio.addEventListener('stalled', () => ruqyahRecBuffering(true));
    ruqyahRecAudio.addEventListener('playing', () => ruqyahRecBuffering(false));
    ruqyahRecAudio.addEventListener('canplay', () => ruqyahRecBuffering(false));
    ruqyahRecAudio.addEventListener('error', () => {
      const cur = ruqyahRecCurrent;
      if (!cur) return;
      if (ruqyahRecErrRetry < 1 && navigator.onLine) {
        ruqyahRecErrRetry++;
        ruqyahRecBuffering(true);
        toast('تعذر الاتصال بالبث — جارٍ إعادة المحاولة…');
        if (ruqyahRecErrTimer) clearTimeout(ruqyahRecErrTimer);
        ruqyahRecErrTimer = setTimeout(() => {
          ruqyahRecErrTimer = null;
          if (ruqyahRecCurrent !== cur) return;
          try {
            ruqyahRecAudio.src = ruqyahRecUrl(cur) + '?r=' + Date.now();
            const retry = ruqyahRecAudio.play();
            if (retry && retry.catch) retry.catch(() => {});
          } catch (e) { /* تجاهل */ }
        }, 1200);
        return;
      }
      toast('تعذر تشغيل التسجيل — تحقق من اتصالك بالإنترنت أو اختر تسجيلًا آخر');
      ruqyahRecStop();
    });
    return ruqyahRecAudio;
  }

  function ruqyahRecStop() {
    const audio = ruqyahRecAudio;
    if (ruqyahRecErrTimer) {
      clearTimeout(ruqyahRecErrTimer);
      ruqyahRecErrTimer = null;
    }
    ruqyahRecErrRetry = 0;
    ruqyahRecCurrent = null;
    ruqyahRecSeekTarget = null;
    ruqyahRecSeekFrac = null;
    ruqyahRecSeekRetry = 0;
    ruqyahRecSeeking = false;
    const nowPlayer = $('#ruqyahRecPlayer');
    if (nowPlayer) nowPlayer.classList.remove('is-buffering');
    if (audio) {
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch (e) {
        /* تجاهل */
      }
    }
    const player = $('#ruqyahRecPlayer');
    if (player) player.hidden = true;
    const seek = $('#ruqyahRecSeek');
    if (seek) {
      seek.value = '0';
      seek.style.background = '';
    }
    const time = $('#ruqyahRecTime');
    if (time) time.textContent = '٠:٠٠ / ٠:٠٠';
    ruqyahRecSyncUI();
  }

  function ruqyahRecPlay(ra) {
    const audio = ruqyahRecEnsureAudio();
    const same = ruqyahRecCurrent && ruqyahRecCurrent.id === ra.id;
    if (same && !audio.paused) {
      audio.pause();
      return;
    }
    if (same && audio.getAttribute('src')) {
      ruqyahRecErrRetry = 0;
      if (ruqyahRecErrTimer) {
        clearTimeout(ruqyahRecErrTimer);
        ruqyahRecErrTimer = null;
      }
      const resume = audio.play();
      if (resume && resume.catch) resume.catch(() => toast('تعذر متابعة التشغيل'));
      return;
    }
    if (!navigator.onLine) {
      toast('الاستماع للتسجيلات يحتاج اتصالًا بالإنترنت');
      return;
    }
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    if (radio && !radio.paused) radio.pause();
    stopAyahPlayback();
    if (ruqyahPlaying) ruqyahStop(false);
    quizStopAudio();
    ruqyahRecCurrent = ra;
    ruqyahRecErrRetry = 0;
    if (ruqyahRecErrTimer) {
      clearTimeout(ruqyahRecErrTimer);
      ruqyahRecErrTimer = null;
    }
    ruqyahRecSeeking = false;
    ruqyahRecSeekTarget = null;
    ruqyahRecSeekFrac = null;
    ruqyahRecSeekRetry = 0;
    const player = $('#ruqyahRecPlayer');
    const now = $('#ruqyahRecNow');
    const sub = $('#ruqyahRecNowSub');
    const time = $('#ruqyahRecTime');
    const seek = $('#ruqyahRecSeek');
    if (now) now.textContent = ra.title;
    if (sub) sub.textContent = ruqyahRecSubText(ra, '');
    if (player) player.classList.remove('is-buffering');
    if (time) time.textContent = '٠:٠٠ / ' + ruqyahRecClock(ra.sec);
    if (seek) {
      seek.value = '0';
      seek.style.background = '';
    }
    if (player) player.hidden = false;
    audio.src = ruqyahRecUrl(ra);
    const p = audio.play();
    if (p && p.catch) p.catch((err) => {
      if (!ruqyahRecCurrent || ruqyahRecCurrent.id !== ra.id) return;
      if (err && err.name === 'AbortError') return;
      if (audio.error || ruqyahRecErrTimer || ruqyahRecErrRetry > 0) return;
      toast('تعذر تشغيل التسجيل — جرّب مرة أخرى');
      ruqyahRecStop();
    });
    ruqyahRecSyncUI();
  }

  function renderRuqyahRecChips() {
    const box = $('#ruqyahRecChips');
    if (!box) return;
    const favN = ruqyahRecFavs().length;
    box.innerHTML = RUQYAH_REC_TAGS.map((t) => {
      const on = t.key === ruqyahRecTag;
      const extra = t.key === 'fav' ? ' <b>' + arNum(favN) + '</b>' : '';
      return '<button class="rr-chip' + (on ? ' is-active' : '') + '" type="button" data-tag="' + t.key + '" aria-pressed="' + on + '">' + t.label + extra + '</button>';
    }).join('');
  }

  function renderRuqyahRec() {
    const list = $('#ruqyahRecList');
    if (!list) return;
    const all = ruqyahRecList();
    const shown = all.filter(ruqyahRecMatches);
    const count = $('#ruqyahRecCount');
    if (count) count.textContent = 'المعروض: ' + arNum(shown.length) + ' من ' + arNum(all.length);
    if (!shown.length) {
      list.innerHTML = '<li class="rr-empty card">' + (ruqyahRecTag === 'fav' && !ruqyahRecQuery
        ? 'لا توجد تسجيلات في المفضلة بعد — اضغط على القلب بجانب أي تسجيل لإضافته هنا.'
        : 'لا توجد تسجيلات مطابقة — جرّب غرضًا آخر أو امسح البحث.') + '</li>';
    } else {
      list.innerHTML = shown.map((ra) => {
        const tags = ra.tags.map((t) => '<span class="rr-tag">' + esc(t) + '</span>').join('');
        const fav = ruqyahRecFavHas(ra.id);
        return '<li class="rr-item card">' +
          '<button class="rr-play" type="button" data-ra="' + esc(ra.id) + '" data-title="' + esc(ra.title) + '" aria-label="تشغيل: ' + esc(ra.title) + '">' +
            '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-play"></use></svg>' +
          '</button>' +
          '<div class="rr-copy">' +
            '<strong>' + esc(ra.title) + '</strong>' +
            '<div class="rr-meta"><span class="rr-sheikh">' + esc(ruqyahRecSheikh(ra)) + '</span>' +
              '<span class="rr-tags">' + tags + '</span>' +
              '<span class="rr-dur">' + ruqyahRecDur(ra.sec) + '</span></div>' +
          '</div>' +
          '<button class="fav-btn rr-fav' + (fav ? ' is-fav' : '') + '" type="button" data-rfav="' + esc(ra.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + (fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة') + '" title="المفضلة">' +
            '<svg aria-hidden="true" focusable="false" class="icon heart-outline"><use href="#i-heart"></use></svg>' +
            '<svg aria-hidden="true" focusable="false" class="icon heart-fill"><use href="#i-heart-fill"></use></svg>' +
          '</button>' +
          '<a class="rr-src" href="https://archive.org/details/' + encodeURIComponent(ra.archiveId) + '" target="_blank" rel="noopener noreferrer">المصدر</a>' +
        '</li>';
      }).join('');
    }
    ruqyahRecSyncUI();
  }

  let ruqyahRecViewReady = false;

  function ensureRuqyahRecView() {
    if (ruqyahRecViewReady) return;
    ruqyahRecViewReady = true;
    renderRuqyahRecChips();
    renderRuqyahRec();
  }

  function initRuqyahRec() {
    const chips = $('#ruqyahRecChips');
    if (chips) {
      chips.addEventListener('click', (e) => {
        const btn = e.target.closest('.rr-chip');
        if (!btn) return;
        ruqyahRecTag = btn.dataset.tag || 'all';
        renderRuqyahRecChips();
        renderRuqyahRec();
      });
    }
    const search = $('#ruqyahRecSearch');
    if (search) {
      search.addEventListener('input', () => {
        ruqyahRecQuery = search.value.trim();
        renderRuqyahRec();
      });
    }
    const list = $('#ruqyahRecList');
    if (list) {
      list.addEventListener('click', (e) => {
        const favBtn = e.target.closest('[data-rfav]');
        if (favBtn) {
          const on = toggleRuqyahRecFav(favBtn.dataset.rfav);
          toast(on ? 'أُضيف التسجيل إلى المفضلة' : 'أُزيل التسجيل من المفضلة');
          renderRuqyahRecChips();
          renderRuqyahRec();
          return;
        }
        const btn = e.target.closest('[data-ra]');
        if (!btn) return;
        const ra = ruqyahRecList().find((x) => x.id === btn.dataset.ra);
        if (ra) ruqyahRecPlay(ra);
      });
    }
    const stop = $('#ruqyahRecStop');
    if (stop) stop.addEventListener('click', ruqyahRecStop);
    const seek = $('#ruqyahRecSeek');
    if (seek) {
      seek.addEventListener('input', () => {
        const audio = ruqyahRecAudio;
        if (!audio || !ruqyahRecCurrent || !isFinite(audio.duration) || audio.duration <= 0) return;
        ruqyahRecSeeking = true;
        const at = (Number(seek.value) / 1000) * audio.duration;
        const time = $('#ruqyahRecTime');
        if (time) time.textContent = ruqyahRecClock(at) + ' / ' + ruqyahRecClock(audio.duration);
        ruqyahRecPaintSeek();
      });
      seek.addEventListener('change', () => {
        const audio = ruqyahRecAudio;
        ruqyahRecSeeking = false;
        ruqyahRecSeekRetry = 0;
        if (!audio || !ruqyahRecCurrent) return;
        const frac = Number(seek.value) / 1000;
        if (!isFinite(audio.duration) || audio.duration <= 0) {
          ruqyahRecSeekFrac = frac;
          ruqyahRecSeekTarget = null;
          ruqyahRecPaintSeek();
          return;
        }
        ruqyahRecSeekFrac = null;
        ruqyahRecSeekTarget = frac * audio.duration;
        audio.currentTime = ruqyahRecSeekTarget;
        ruqyahRecPaintSeek();
      });
    }
    const back = $('#ruqyahRecBack');
    if (back) back.addEventListener('click', () => ruqyahRecNudge(-10));
    const fwd = $('#ruqyahRecFwd');
    if (fwd) fwd.addEventListener('click', () => ruqyahRecNudge(10));
    window.addEventListener('offline', () => {
      if (ruqyahRecAudio && ruqyahRecCurrent) {
        ruqyahRecStop();
        setTimeout(() => toast('انقطع الاتصال بالإنترنت — أُوقف تشغيل التسجيل'), 0);
      }
    });
  }

  /* ================= السنة النبوية ================= */

  const SUNNAH = {
    books: {},
    pending: {},
    topics: null,
    topicsPromise: null,
    booted: false,
    lastRoute: '',
    seq: 0,
    pageSize: 10,
    state: { q: '', topic: null, sub: null, book: 'all', grade: 'all', narrator: 'all', page: 1, results: [], scanned: 0, total: 0, done: false }
  };
  const SUNNAH_CAT = () => window.SUNNAH_CATALOG || null;

  function sunnahFavs() {
    const raw = Store.get('sunnahFavs', []);
    return Array.isArray(raw)
      ? raw.filter((x) => x && typeof x.ref === 'string' && /^[a-z0-9]+:\d+$/.test(x.ref)).slice(0, 200)
      : [];
  }

  function sunnahFavHas(ref) {
    return sunnahFavs().some((x) => x.ref === ref);
  }

  function toggleSunnahFav(ref) {
    const key = ref.split(':')[0];
    const n = Number(ref.split(':')[1]);
    const b = sunnahBook(key);
    const list = sunnahFavs();
    const i = list.findIndex((x) => x.ref === ref);
    if (i > -1) list.splice(i, 1);
    else list.unshift({ ref: ref, book: key, n: n, bookName: (b && b.name) || key, at: Date.now() });
    Store.set('sunnahFavs', list.slice(0, 200));
    renderCloudProfile();
    toast(i > -1 ? 'أُزيل الحديث من المفضلة' : 'أُضيف الحديث إلى المفضلة');
    return i === -1;
  }

  function sunnahLastRead() {
    const raw = Store.get('sunnahLast', null);
    return raw && typeof raw === 'object' && raw.ref ? raw : null;
  }

  function sunnahRecordSection(topic, sub) {
    if (!topic && !sub) return;
    const prev = Store.get('sunnahLastSection', null);
    if (prev && prev.topic === topic && prev.sub === sub) return;
    Store.set('sunnahLastSection', { topic: topic || null, sub: sub || null, at: Date.now() });
    renderCloudProfile();
  }

  function sunnahRecordRead(ref) {
    const key = ref.split(':')[0];
    const n = Number(ref.split(':')[1]);
    if (!key || !n) return;
    const b = sunnahBook(key);
    const topic = SUNNAH.state.topic || null;
    const sub = SUNNAH.state.sub || null;
    const prev = sunnahLastRead();
    if (prev && prev.ref === ref && prev.topic === topic && prev.sub === sub) return;
    Store.set('sunnahLast', {
      ref: ref,
      book: key,
      n: n,
      bookName: (b && b.name) || key,
      topic: topic,
      sub: sub,
      at: Date.now()
    });
    renderCloudProfile();
  }

  const sunnahEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sunnahNum = (n) => Number(n || 0).toLocaleString('ar-EG', { useGrouping: false });

  function sunnahNorm(s) {
    return String(s || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function sunnahCores(token) {
    const out = new Set();
    const add = (w) => { if (w && w.length >= 2) out.add(w); };
    const stripAl = (w) => (w.startsWith('ال') && w.length > 4) ? w.slice(2) : null;
    add(token);
    for (const base of [...out]) { const s = stripAl(base); if (s) add(s); }
    for (const base of [...out]) {
      if (/^والد/.test(base)) continue;
      if (/^[وفبكل]/.test(base) && base.length > 3) {
        const s = base.slice(1);
        if (!/^والد/.test(s)) add(s);
      }
    }
    for (const base of [...out]) { const s = stripAl(base); if (s) add(s); }
    return [...out];
  }

  const SUNNAH_STOP = new Set(['ما', 'ماذا', 'هل', 'عن', 'في', 'من', 'علي', 'الي', 'التي', 'الذي', 'حدثنا', 'قال', 'النبي', 'الرسول', 'صلي', 'الله', 'عليه', 'وسلم', 'حديث', 'احاديث', 'السنه', 'ورد', 'يتحدث', 'تتحدث', 'الروايه', 'روايه', 'بين', 'عند', 'اي', 'كيف', 'لماذا', 'هذا', 'هذه', 'ذلك', 'الينا', 'عنه', 'عنها', 'عنهما', 'اكل', 'انا', 'نحن', 'قد', 'كان', 'لا', 'ثم', 'او']);
  const SUNNAH_INTENT = new Set(['فوائد', 'فائده', 'فضل', 'فضائل', 'اهميه', 'منزله', 'مكانه', 'ثواب', 'اجر', 'حسنات']);

  function sunnahBook(key) {
    const cat = SUNNAH_CAT();
    return cat ? cat.books.find((b) => b.key === key) : null;
  }

  function sunnahLoadBook(key) {
    if (SUNNAH.books[key]) return Promise.resolve(SUNNAH.books[key]);
    if (!SUNNAH.pending[key]) {
      SUNNAH.pending[key] = fetch('./js/data/sunnah/' + key + '.json')
        .then((res) => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
        .then((d) => {
          const items = d.h.map((x) => ({ n: x[0], t: x[1], g: x[2] || 0, nt: sunnahNorm(x[1]) }));
          SUNNAH.books[key] = { key: key, name: d.name, items: items };
          return SUNNAH.books[key];
        })
        .catch((err) => { delete SUNNAH.pending[key]; throw err; });
    }
    return SUNNAH.pending[key];
  }

  function sunnahLoadTopics() {
    if (SUNNAH.topics) return Promise.resolve(SUNNAH.topics);
    if (!SUNNAH.topicsPromise) {
      SUNNAH.topicsPromise = fetch('./js/data/sunnah/topics.json')
        .then((res) => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
        .then((d) => { SUNNAH.topics = d; return d; })
        .catch((err) => { SUNNAH.topicsPromise = null; throw err; });
    }
    return SUNNAH.topicsPromise;
  }

  function sunnahGradeCat(key, g) {
    if (key === 'bukhari' || key === 'muslim') return 'sahih';
    if (!g || !g.length) return 'na';
    const labels = g.map((x) => x[1] || '');
    if (labels.some((l) => /صحيح/.test(l))) return 'sahih';
    if (labels.some((l) => /حسن/.test(l))) return 'hasan';
    if (labels.some((l) => /ضعيف|منكر|موضوع|شاذ/.test(l))) return 'daif';
    return 'na';
  }

  function sunnahGradeHTML(key, g) {
    if (key === 'bukhari' || key === 'muslim') {
      return '<span class="sunnah-grade">صحيح — من الصحيحين</span>';
    }
    if (!g || !g.length) return '<span class="sunnah-lib-note">درجة الصحة غير مذكورة في المصدر</span>';
    return g.map((x) => {
      const daif = /ضعيف|منكر|موضوع|شاذ/.test(x[1] || '');
      return '<span class="sunnah-grade' + (daif ? ' is-daif' : '') + '">' + sunnahEsc(x[1]) + (x[0] ? ' — ' + sunnahEsc(x[0]) : '') + '</span>';
    }).join('');
  }

  function sunnahShaLink(key, n) {
    const b = sunnahBook(key);
    return 'https://sunnah.com/' + ((b && b.slug) || key) + ':' + n;
  }

  function sunnahCardHTML(entry) {
    const b = sunnahBook(entry.key);
    const item = entry.item;
    const name = (b && b.name) || (SUNNAH.books[entry.key] && SUNNAH.books[entry.key].name) || entry.key;
    const link = sunnahShaLink(entry.key, item.n);
    const ref = entry.key + ':' + item.n;
    const fav = sunnahFavHas(ref);
    return '<article class="card sunnah-card">' +
      '<div class="sunnah-card-top"><span class="sunnah-card-book">' + sunnahEsc(name) + '</span>' +
      '<span class="sunnah-card-num">الحديث ' + sunnahNum(item.n) + '</span></div>' +
      '<p class="sunnah-card-text">' + sunnahEsc(item.t) + '</p>' +
      '<div class="sunnah-card-grade">' + sunnahGradeHTML(entry.key, item.g) + '</div>' +
      '<div class="sunnah-card-actions">' +
      '<a class="sunnah-act" href="' + link + '" target="_blank" rel="noopener" data-sun-open="' + ref + '"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-book"></use></svg>فتح في المكتبة</a>' +
      '<button class="sunnah-act' + (fav ? ' is-fav' : '') + '" type="button" data-sun-act="fav" data-ref="' + ref + '" aria-pressed="' + (fav ? 'true' : 'false') + '"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-heart"></use></svg>' + (fav ? 'محفوظ' : 'مفضلة') + '</button>' +
      '<button class="sunnah-act" type="button" data-sun-act="copy" data-ref="' + ref + '"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-copy"></use></svg>نسخ الحديث</button>' +
      '<button class="sunnah-act" type="button" data-sun-act="link" data-ref="' + ref + '"><svg aria-hidden="true" focusable="false" class="icon"><use href="#i-check"></use></svg>نسخ الرابط</button>' +
      (navigator.share ? '<button class="sunnah-act" type="button" data-sun-act="share" data-ref="' + ref + '">مشاركة</button>' : '') +
      '</div></article>';
  }

  function sunnahFilterPass(entry) {
    const st = SUNNAH.state;
    const key = entry.key;
    if (st.book !== 'all' && key !== st.book) return false;
    if (st.grade !== 'all' && sunnahGradeCat(key, entry.item.g) !== st.grade) return false;
    if (st.narrator !== 'all') {
      const cat = SUNNAH_CAT();
      const comp = cat && cat.companions.find((c) => c.name === st.narrator);
      if (comp && !comp.alias.some((a) => entry.item.nt.includes(a))) return false;
    }
    return true;
  }

  function sunnahParse(raw) {
    const nq = sunnahNorm(raw);
    const words = nq.split(' ').filter(Boolean);
    let intent = false;
    const tokens = [];
    for (const w of words) {
      if (SUNNAH_INTENT.has(w)) { intent = true; continue; }
      if (SUNNAH_STOP.has(w)) continue;
      tokens.push(w);
    }
    let num = null;
    const nm = nq.match(/(?:رقم\s*)?(\d{1,5})/);
    if (nm && (nq.replace(/[^\d]/g, '').length <= 5)) {
      if (/^(\d{1,5})$/.test(nq.trim()) || /رقم/.test(nq)) num = Number(nm[1]);
    }
    const cat = SUNNAH_CAT();
    let book = SUNNAH.state.book;
    let narrator = SUNNAH.state.narrator;
    let topicId = null, subId = null;
    if (cat) {
      for (const b of cat.books) {
        if (nq.includes(sunnahNorm(b.name)) || nq.includes(sunnahNorm(b.short))) { book = b.key; break; }
      }
      for (const c of cat.companions) {
        if (c.alias.some((a) => nq.includes(a))) { narrator = c.name; break; }
      }
      let bestScore = 0;
      for (const t of cat.topics) {
        let sc = 0;
        if (nq.includes(sunnahNorm(t.name))) sc += 3;
        for (const k of t.kw) if (k && nq.includes(k)) sc += 1;
        for (const s of t.subs) {
          if (nq.includes(sunnahNorm(s.name))) { subId = s.id; sc += 4; }
        }
        if (sc > bestScore) { bestScore = sc; topicId = t.id; }
      }
    }
    return { nq: nq, tokens: tokens, cores: tokens.map(sunnahCores), intent: intent, num: num, book: book, narrator: narrator, topic: topicId, sub: subId };
  }

  function sunnahStatus(text) {
    const el = $('#sunnahStatus');
    if (el) el.textContent = text || '';
  }

  function sunnahRenderPager(total) {
    const pager = $('#sunnahPager');
    if (!pager) return;
    const pages = Math.ceil(total / SUNNAH.pageSize);
    if (pages <= 1) { pager.hidden = true; pager.innerHTML = ''; return; }
    const cur = SUNNAH.state.page;
    const out = ['<button class="sunnah-page-btn" type="button" data-sun-page="' + (cur - 1) + '"' + (cur <= 1 ? ' disabled' : '') + '>السابق</button>'];
    const from = Math.max(1, cur - 2), to = Math.min(pages, from + 4);
    for (let p = from; p <= to; p++) out.push('<button class="sunnah-page-btn' + (p === cur ? ' is-active' : '') + '" type="button" data-sun-page="' + p + '">' + sunnahNum(p) + '</button>');
    out.push('<button class="sunnah-page-btn" type="button" data-sun-page="' + (cur + 1) + '"' + (cur >= pages ? ' disabled' : '') + '>التالي</button>');
    pager.innerHTML = out.join('');
    pager.hidden = false;
  }

  function sunnahRenderResults() {
    const box = $('#sunnahResults');
    if (!box) return;
    const results = SUNNAH.state.results;
    const total = results.length;
    const pages = Math.max(1, Math.ceil(total / SUNNAH.pageSize));
    if (SUNNAH.state.page > pages) SUNNAH.state.page = pages;
    const start = (SUNNAH.state.page - 1) * SUNNAH.pageSize;
    const slice = results.slice(start, start + SUNNAH.pageSize);
    box.innerHTML = slice.length
      ? slice.map(sunnahCardHTML).join('')
      : '<div class="card sunnah-empty"><strong>لا توجد نتائج مطابقة</strong>جرّب كلمة أخرى، أو أزل بعض الفلاتر، أو اختر موضوعًا من التصنيفات.</div>';
    sunnahRenderPager(total);
  }

  function sunnahRenderStatus(final) {
    const st = SUNNAH.state;
    const n = sunnahNum(st.results.length);
    if (!st.q && !st.topic) {
      sunnahStatus('اكتب كلمة أو جملة أو سؤالًا، أو اختر موضوعًا من التصنيفات أدناه.');
      return;
    }
    if (!st.done) {
      sunnahStatus('جارٍ البحث… ' + n + ' نتيجة حتى الآن — تم فحص ' + sunnahNum(st.scanned) + ' كتابًا.');
    } else {
      sunnahStatus(n + ' نتيجة' + (st.topic ? ' في هذا الموضوع' : '') + ' — من ' + sunnahNum(st.scanned) + ' كتب.');
    }
  }

  function sunnahScanBook(bookData, parsed, topicSets) {
    const st = SUNNAH.state;
    const cat = SUNNAH_CAT();
    const comp = parsed.narrator !== 'all' && cat ? cat.companions.find((c) => c.name === parsed.narrator) : null;
    const cores = parsed.cores;
    const items = bookData.items;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (parsed.book !== 'all' && bookData.key !== parsed.book) continue;
      if (st.grade !== 'all' && sunnahGradeCat(bookData.key, item.g) !== st.grade) continue;
      if (comp && !comp.alias.some((a) => item.nt.includes(a))) continue;
      let score = 0, ok = true;
      if (parsed.num != null) {
        if (item.n !== parsed.num) continue;
        score += 60;
      } else {
        for (const vs of cores) {
          let best = 0;
          for (const v of vs) {
            let c = 0, at = item.nt.indexOf(v);
            while (at !== -1 && c < 4) { c++; at = item.nt.indexOf(v, at + v.length); }
            if (c > best) best = c;
          }
          if (!best) { ok = false; break; }
          score += Math.min(best, 3) * 2;
        }
        if (!ok) continue;
      }
      if (parsed.intent) {
        if (/فضل|اجر|ثواب|حسنات|خير/.test(item.nt)) score += 5;
      }
      if (parsed.num != null && item.n === parsed.num) score += 60;
      if (topicSets && topicSets.topic && topicSets.topic.has(i)) score += 4;
      if (topicSets && topicSets.sub && topicSets.sub.has(i)) score += 6;
      st.results.push({ key: bookData.key, item: item, score: score });
    }
  }

  async function sunnahRunSearch() {
    const cat = SUNNAH_CAT();
    if (!cat) { sunnahStatus('بيانات السنة غير متاحة.'); return; }
    const input = $('#sunnahQuery');
    const raw = input ? input.value.trim() : '';
    const seq = ++SUNNAH.seq;
    const parsed = sunnahParse(raw);
    if (parsed.book !== SUNNAH.state.book) {
      SUNNAH.state.book = parsed.book;
      const sel = $('#sunnahBook');
      if (sel) sel.value = parsed.book;
    }
    if (parsed.narrator !== SUNNAH.state.narrator) {
      SUNNAH.state.narrator = parsed.narrator;
      const ns = $('#sunnahNarrator');
      if (ns) ns.value = parsed.narrator;
    }
    Object.assign(SUNNAH.state, { q: raw, topic: null, sub: null, page: 1, results: [], scanned: 0, done: false, num: parsed.num });
    sunnahCloseTopicUI();
    sunnahShowTopics(!raw);
    if (!raw) { sunnahRenderResults(); sunnahRenderStatus(); return; }
    sunnahAddRecent(raw);
    sunnahRenderStatus();
    const resultsBox = $('#sunnahResults');
    if (resultsBox) resultsBox.innerHTML = '<div class="card sunnah-empty"><strong>جارٍ تحميل كتب السنة…</strong>أول بحث قد يستغرق لحظات، ثم يُحفظ للزيارات القادمة.</div>';

    const keys = cat.books.map((b) => b.key).filter((k) => SUNNAH.state.book === 'all' || k === SUNNAH.state.book);

    let topicSets = null;
    if (parsed.topic) {
      try {
        const topics = await sunnahLoadTopics();
        if (seq !== SUNNAH.seq) return;
        const t = topics[parsed.topic];
        if (t) {
          topicSets = { topic: new Set(), sub: new Set() };
          for (const k of keys) {
            for (const i of (t.b[k] || [])) topicSets.topic.add(k + ':' + i);
            if (parsed.sub && t.s[parsed.sub] && t.s[parsed.sub].b[k]) for (const i of t.s[parsed.sub].b[k]) topicSets.sub.add(k + ':' + i);
          }
        }
      } catch (e) { /* الفهرسة الموضوعية اختيارية */ }
    }

    if (parsed.num == null && !parsed.cores.length) {
      SUNNAH.state.done = true;
      sunnahStatus('اكتب كلمة أوضح للبحث (مثل: الصلاة، الصدقة، بر الوالدين).');
      sunnahRenderResults();
      return;
    }

    let failed = false;
    for (const key of keys) {
      try {
        const data = await sunnahLoadBook(key);
        if (seq !== SUNNAH.seq) return;
        const sets = topicSets ? {
          topic: new Set([...topicSets.topic].filter((x) => x.startsWith(key + ':')).map((x) => Number(x.slice(key.length + 1)))),
          sub: new Set([...topicSets.sub].filter((x) => x.startsWith(key + ':')).map((x) => Number(x.slice(key.length + 1))))
        } : null;
        sunnahScanBook(data, parsed, sets);
        SUNNAH.state.scanned++;
        SUNNAH.state.results.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key) || a.item.n - b.item.n);
        sunnahRenderResults();
        sunnahRenderStatus();
      } catch (e) {
        failed = true;
        sunnahStatus('تعذّر تحميل كتاب (' + key + '). تحقق من الاتصال ثم أعد المحاولة.');
      }
    }
    if (seq !== SUNNAH.seq) return;
    SUNNAH.state.done = true;
    if (parsed.num != null && !SUNNAH.state.results.length) {
      sunnahStatus('لم يُعثر على حديث بالرقم ' + sunnahNum(parsed.num) + ' في النطاق المحدد.');
    } else {
      sunnahRenderStatus(true);
    }
    sunnahRenderResults();
    if (failed) sunnahStatus('اكتمل البحث جزئيًا؛ تعذّر تحميل بعض الكتب.');
  }

  function sunnahOpenTopic(topicId, subId) {
    const cat = SUNNAH_CAT();
    if (!cat) return;
    const topic = cat.topics.find((t) => t.id === topicId);
    if (!topic) return;
    SUNNAH.state.topic = topicId;
    SUNNAH.state.sub = subId || null;
    SUNNAH.state.q = '';
    SUNNAH.state.page = 1;
    SUNNAH.state.results = [];
    SUNNAH.state.done = false;
    SUNNAH.state.scanned = 0;
    const grid = $('#sunnahTopics');
    if (grid) grid.hidden = true;
    const view = $('#sunnahTopicView');
    if (view) view.hidden = false;
    const title = $('#sunnahTopicTitle');
    if (title) title.textContent = topic.name;
    const intro = $('#sunnahTopicIntro');
    if (intro) intro.textContent = topic.intro;
    const subs = $('#sunnahSubs');
    if (subs) {
      subs.innerHTML = ['<button class="sunnah-sub' + (!subId ? ' is-active' : '') + '" type="button" data-sun-sub="">كل الأحاديث</button>']
        .concat(topic.subs.map((s) => '<button class="sunnah-sub' + (subId === s.id ? ' is-active' : '') + '" type="button" data-sun-sub="' + s.id + '">' + sunnahEsc(s.name) + '</button>'))
        .join('');
    }
    sunnahRecordSection(topicId, subId);
    sunnahLoadTopicResults(topicId, subId);
  }

  async function sunnahLoadTopicResults(topicId, subId) {
    const seq = ++SUNNAH.seq;
    const cat = SUNNAH_CAT();
    const bookSel = $('#sunnahBook');
    SUNNAH.state.book = bookSel ? bookSel.value : 'all';
    const gradeSel = $('#sunnahGrade');
    SUNNAH.state.grade = gradeSel ? gradeSel.value : 'all';
    const narrSel = $('#sunnahNarrator');
    SUNNAH.state.narrator = narrSel ? narrSel.value : 'all';
    sunnahStatus('جارٍ تحميل أحاديث الموضوع…');
    let topics;
    try { topics = await sunnahLoadTopics(); } catch (e) { sunnahStatus('تعذّر تحميل فهرس الموضوعات. تحقق من الاتصال.'); return; }
    if (seq !== SUNNAH.seq) return;
    const t = topics[topicId];
    if (!t) { sunnahStatus('لا توجد أحاديث لهذا الموضوع.'); return; }
    const keys = Object.keys(t.b).filter((k) => SUNNAH.state.book === 'all' || k === SUNNAH.state.book);
    const ordered = cat.books.map((b) => b.key).filter((k) => keys.indexOf(k) > -1);
    for (const key of ordered) {
      let data;
      try { data = await sunnahLoadBook(key); } catch (e) { continue; }
      if (seq !== SUNNAH.seq) return;
      const ids = t.b[key] || [];
      const subIds = subId && t.s[subId] && t.s[subId].b[key] ? new Set(t.s[subId].b[key]) : null;
      for (const i of ids) {
        if (subIds && !subIds.has(i)) continue;
        const item = data.items[i];
        if (!item) continue;
        const entry = { key: key, item: item, score: 0 };
        if (!sunnahFilterPass(entry)) continue;
        SUNNAH.state.results.push(entry);
      }
      SUNNAH.state.scanned++;
      sunnahRenderResults();
      sunnahStatus('جارٍ التحميل… ' + sunnahNum(SUNNAH.state.results.length) + ' حديثًا.');
    }
    if (seq !== SUNNAH.seq) return;
    SUNNAH.state.done = true;
    SUNNAH.state.results.sort((a, b) => a.key.localeCompare(b.key) || a.item.n - b.item.n);
    sunnahRenderResults();
    sunnahRenderStatus(true);
  }

  function sunnahCloseTopicUI() {
    const grid = $('#sunnahTopics');
    if (grid) grid.hidden = false;
    const view = $('#sunnahTopicView');
    if (view) view.hidden = true;
  }

  function sunnahShowTopics(on) {
    const grid = $('#sunnahTopics');
    if (grid) grid.hidden = !on;
  }

  function sunnahRecentList() {
    const list = Store.get('sunnahRecent', []);
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string').slice(0, 8) : [];
  }

  function sunnahAddRecent(q) {
    if (!q || q.length < 2) return;
    const list = [q].concat(sunnahRecentList().filter((x) => x !== q)).slice(0, 8);
    Store.set('sunnahRecent', list);
    sunnahRenderRecent();
  }

  function sunnahRenderRecent() {
    const box = $('#sunnahRecent');
    if (!box) return;
    const list = sunnahRecentList();
    if (!list.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = '<span>آخر البحث:</span>' + list.map((q) => '<button class="sunnah-sub" type="button" data-sun-recent="' + sunnahEsc(q) + '">' + sunnahEsc(q) + '</button>').join('') +
      '<button class="sunnah-sub" type="button" data-sun-recent-clear="1">مسح</button>';
  }

  function sunnahSuggestionPool() {
    const cat = SUNNAH_CAT();
    const pool = [];
    if (!cat) return pool;
    ['فوائد الصلاة', 'فضل صلاة الفجر', 'بر الوالدين', 'فضل الصدقة', 'حسن الخلق', 'فضل الصيام', 'أحاديث عن التوبة', 'فضل صلة الرحم'].forEach((q) => pool.push([q, 'اقتراح']));
    cat.topics.forEach((t) => {
      pool.push([t.name, 'موضوع']);
      t.subs.forEach((s) => pool.push([s.name, 'موضوع فرعي']));
    });
    cat.books.forEach((b) => pool.push([b.name, 'كتاب']));
    cat.companions.forEach((c) => pool.push([c.name, 'راوٍ']));
    return pool;
  }

  function sunnahShowSuggest() {
    const box = $('#sunnahSuggest');
    const input = $('#sunnahQuery');
    if (!box || !input) return;
    const nq = sunnahNorm(input.value);
    if (nq.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    const seen = new Set();
    const items = sunnahSuggestionPool().filter(([label]) => {
      const n = sunnahNorm(label);
      if (seen.has(n) || !n.includes(nq)) return false;
      seen.add(n);
      return true;
    }).slice(0, 8);
    if (!items.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.innerHTML = items.map(([label, kind]) => '<button type="button" data-sun-sug="' + sunnahEsc(label) + '">' + sunnahEsc(label) + '<small>' + sunnahEsc(kind) + '</small></button>').join('');
    box.hidden = false;
  }

  function sunnahSyncSelects() {
    const cat = SUNNAH_CAT();
    if (!cat) return;
    const bookSel = $('#sunnahBook');
    if (bookSel && !bookSel.options.length) {
      bookSel.innerHTML = '<option value="all">كل الكتب</option>' + cat.books.map((b) => '<option value="' + b.key + '">' + sunnahEsc(b.name) + '</option>').join('');
    }
    const narrSel = $('#sunnahNarrator');
    if (narrSel && !narrSel.options.length) {
      narrSel.innerHTML = '<option value="all">كل الرواة</option>' + cat.companions.map((c) => '<option value="' + sunnahEsc(c.name) + '">' + sunnahEsc(c.name) + '</option>').join('');
    }
  }

  function sunnahRenderAdminCats() {
    const box = $('#sunnahAdminCats');
    if (!box) return;
    const cats = (ADMIN_EXTRAS.hadithCats || []).filter((c) => c && c.label && c.keywords);
    if (!cats.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = '<span>تصنيفات إضافية:</span>' + cats.map((c) =>
      '<button class="sunnah-topic" type="button" data-sun-admin-cat="' + sunnahEsc(c.keywords) + '" title="' + sunnahEsc(c.keywords) + '">' + sunnahEsc(c.label) + '</button>'
    ).join('');
  }

  function sunnahRenderTopics() {
    const box = $('#sunnahTopics');
    const cat = SUNNAH_CAT();
    if (!box || !cat) return;
    const topics = SUNNAH.topics;
    box.innerHTML = cat.topics.map((t) => {
      const count = topics && topics[t.id] ? topics[t.id].c : null;
      return '<button class="sunnah-topic" type="button" data-sun-topic="' + t.id + '"><strong>' + sunnahEsc(t.name) + '</strong><small>' + (count == null ? 'تحميل العدد…' : sunnahNum(count) + ' حديثًا') + '</small></button>';
    }).join('');
    sunnahRenderAdminCats();
  }

  function sunnahHandleResultAction(btn) {
    const act = btn.getAttribute('data-sun-act');
    const ref = btn.getAttribute('data-ref') || '';
    const key = ref.split(':')[0];
    const n = Number(ref.split(':')[1]);
    const data = SUNNAH.books[key];
    const item = data && data.items.find((x) => x.n === n);
    if (!item) return;
    const b = sunnahBook(key);
    const name = (b && b.name) || key;
    const link = sunnahShaLink(key, n);
    const local = location.origin + location.pathname + '#sunnah/' + key + '/' + n;
    const text = item.t + '\n\n' + name + ' — الحديث ' + n + '\n' + link;
    if (act === 'copy') {
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
        () => toast('تم نسخ الحديث مع مصدره'),
        () => toast('تعذّر النسخ على هذا المتصفح')
      );
    } else if (act === 'link') {
      (navigator.clipboard ? navigator.clipboard.writeText(local) : Promise.reject()).then(
        () => toast('تم نسخ رابط الحديث'),
        () => toast('تعذّر النسخ على هذا المتصفح')
      );
    } else if (act === 'share') {
      if (navigator.share) navigator.share({ title: 'حديث من ' + name, text: item.t, url: local }).catch(() => {});
    } else if (act === 'fav') {
      const on = toggleSunnahFav(ref);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.innerHTML = '<svg aria-hidden="true" focusable="false" class="icon"><use href="#i-heart"></use></svg>' + (on ? 'محفوظ' : 'مفضلة');
      btn.classList.toggle('is-on', on);
    }
  }

  function sunnahHandleRoute() {
    const raw = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (raw === SUNNAH.lastRoute) return;
    SUNNAH.lastRoute = raw;
    const parts = raw.split('/');
    if (parts[0] !== 'sunnah') return;
    if (!parts[1] || !parts[2]) {
      sunnahShowTopics(true);
      const view = $('#sunnahTopicView');
      if (view) view.hidden = true;
      return;
    }
    const cat = SUNNAH_CAT();
    if (!cat || !cat.books.some((b) => b.key === parts[1])) return;
    const n = Number(parts[2]);
    if (!n) return;
    const bookSel = $('#sunnahBook');
    if (bookSel) { bookSel.value = parts[1]; }
    const gradeSel = $('#sunnahGrade'); if (gradeSel) gradeSel.value = 'all';
    const narrSel = $('#sunnahNarrator'); if (narrSel) narrSel.value = 'all';
    SUNNAH.state.book = parts[1];
    SUNNAH.state.grade = 'all';
    SUNNAH.state.narrator = 'all';
    const input = $('#sunnahQuery');
    if (input) input.value = String(n);
    sunnahRunSearch();
  }

  function initSunnah() {
    if (SUNNAH.booted) return;
    const cat = SUNNAH_CAT();
    const page = $('#sunnah');
    if (!cat || !page) return;
    SUNNAH.booted = true;
    sunnahSyncSelects();
    const total = cat.books.reduce((a, b) => a + (b.count || 0), 0);
    const headCount = $('#sunnahHeadCount');
    if (headCount) headCount.textContent = sunnahNum(total);
    const headBooks = $('#sunnahHeadBooks');
    if (headBooks) headBooks.textContent = sunnahNum(cat.books.length);
    sunnahRenderRecent();
    sunnahRenderTopics();
    sunnahLoadTopics().then(() => { sunnahRenderTopics(); }).catch(() => {});

    const input = $('#sunnahQuery');
    const suggest = $('#sunnahSuggest');
    const clearBtn = $('#sunnahClear');
    if (input) {
      input.addEventListener('input', () => {
        if (clearBtn) clearBtn.hidden = !input.value;
        sunnahShowSuggest();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (suggest) suggest.hidden = true;
          sunnahRunSearch();
        } else if (e.key === 'Escape') {
          if (suggest) suggest.hidden = true;
        }
      });
      input.addEventListener('blur', () => setTimeout(() => { if (suggest) suggest.hidden = true; }, 150));
    }
    if (clearBtn) clearBtn.addEventListener('click', () => {
      if (input) { input.value = ''; input.focus(); }
      clearBtn.hidden = true;
      if (suggest) suggest.hidden = true;
      SUNNAH.seq++;
      SUNNAH.state.q = '';
      SUNNAH.state.topic = null;
      SUNNAH.state.sub = null;
      SUNNAH.state.results = [];
      SUNNAH.state.done = false;
      sunnahCloseTopicUI();
      sunnahRenderRecent();
      sunnahStatus('اكتب كلمة أو جملة أو سؤالًا، أو اختر موضوعًا من التصنيفات أدناه.');
      const box = $('#sunnahResults'); if (box) box.innerHTML = '';
      const pager = $('#sunnahPager'); if (pager) pager.hidden = true;
    });
    const searchBtn = $('#sunnahSearchBtn');
    if (searchBtn) searchBtn.addEventListener('click', () => { if (suggest) suggest.hidden = true; sunnahRunSearch(); });

    if (suggest) suggest.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sun-sug]');
      if (!b || !input) return;
      input.value = b.getAttribute('data-sun-sug');
      suggest.hidden = true;
      if (clearBtn) clearBtn.hidden = false;
      sunnahRunSearch();
    });

    const bookSel = $('#sunnahBook');
    if (bookSel) bookSel.addEventListener('change', () => {
      SUNNAH.state.book = bookSel.value;
      if (SUNNAH.state.topic) sunnahLoadTopicResults(SUNNAH.state.topic, SUNNAH.state.sub);
      else if (SUNNAH.state.q) sunnahRunSearch();
    });
    const gradeSel = $('#sunnahGrade');
    if (gradeSel) gradeSel.addEventListener('change', () => {
      SUNNAH.state.grade = gradeSel.value;
      SUNNAH.state.page = 1;
      if (SUNNAH.state.topic) sunnahLoadTopicResults(SUNNAH.state.topic, SUNNAH.state.sub);
      else if (SUNNAH.state.q) sunnahRunSearch();
    });
    const narrSel = $('#sunnahNarrator');
    if (narrSel) narrSel.addEventListener('change', () => {
      SUNNAH.state.narrator = narrSel.value;
      SUNNAH.state.page = 1;
      if (SUNNAH.state.topic) sunnahLoadTopicResults(SUNNAH.state.topic, SUNNAH.state.sub);
      else if (SUNNAH.state.q) sunnahRunSearch();
    });
    const reset = $('#sunnahReset');
    if (reset) reset.addEventListener('click', () => {
      if (bookSel) bookSel.value = 'all';
      if (gradeSel) gradeSel.value = 'all';
      if (narrSel) narrSel.value = 'all';
      SUNNAH.state.book = 'all';
      SUNNAH.state.grade = 'all';
      SUNNAH.state.narrator = 'all';
      SUNNAH.state.page = 1;
      if (SUNNAH.state.topic) sunnahLoadTopicResults(SUNNAH.state.topic, SUNNAH.state.sub);
      else if (SUNNAH.state.q) sunnahRunSearch();
    });

    const topics = $('#sunnahTopics');
    if (topics) topics.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sun-topic]');
      if (b) sunnahOpenTopic(b.getAttribute('data-sun-topic'), null);
    });
    const adminCats = $('#sunnahAdminCats');
    if (adminCats) adminCats.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sun-admin-cat]');
      if (!b) return;
      const kw = b.getAttribute('data-sun-admin-cat') || '';
      if (input) { input.value = kw; }
      if (clearBtn) clearBtn.hidden = !kw;
      if (suggest) suggest.hidden = true;
      sunnahRunSearch();
    });
    const subs = $('#sunnahSubs');
    if (subs) subs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sun-sub]');
      if (!b || !SUNNAH.state.topic) return;
      const sub = b.getAttribute('data-sun-sub') || null;
      SUNNAH.state.sub = sub;
      subs.querySelectorAll('.sunnah-sub').forEach((x) => x.classList.toggle('is-active', x === b));
      sunnahRecordSection(SUNNAH.state.topic, sub);
      sunnahLoadTopicResults(SUNNAH.state.topic, sub);
    });
    const back = $('#sunnahTopicsBack');
    if (back) back.addEventListener('click', () => {
      SUNNAH.seq++;
      SUNNAH.state.topic = null;
      SUNNAH.state.sub = null;
      sunnahCloseTopicUI();
      const box = $('#sunnahResults'); if (box) box.innerHTML = '';
      const pager = $('#sunnahPager'); if (pager) pager.hidden = true;
      sunnahStatus('اختر موضوعًا من التصنيفات، أو اكتب بحثًا جديدًا.');
    });

    const results = $('#sunnahResults');
    if (results) results.addEventListener('click', (e) => {
      const open = e.target.closest('[data-sun-open]');
      if (open) sunnahRecordRead(open.getAttribute('data-sun-open'));
      const b = e.target.closest('[data-sun-act]');
      if (b) sunnahHandleResultAction(b);
    });
    const recent = $('#sunnahRecent');
    if (recent) recent.addEventListener('click', (e) => {
      const clear = e.target.closest('[data-sun-recent-clear]');
      if (clear) { Store.set('sunnahRecent', []); sunnahRenderRecent(); return; }
      const b = e.target.closest('[data-sun-recent]');
      if (!b || !input) return;
      input.value = b.getAttribute('data-sun-recent');
      if (clearBtn) clearBtn.hidden = false;
      sunnahRunSearch();
    });
    const pager = $('#sunnahPager');
    if (pager) pager.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sun-page]');
      if (!b || b.disabled) return;
      const p = Number(b.getAttribute('data-sun-page'));
      if (!p || p === SUNNAH.state.page) return;
      SUNNAH.state.page = p;
      sunnahRenderResults();
      const r = $('#sunnahResults');
      if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ------------------------- التحديات الإسلامية ------------------------- */

  const CHALLENGE_CATALOG = [
    { id: 'quran-daily', title: 'قراءة القرآن يوميًا', desc: 'صفحات ثابتة كل يوم خير من كثير منقطع. سجّل قراءتك اليومية حتى تمام ثلاثين يومًا.', icon: 'i-book', days: 30, target: 30, unit: 'يوم', step: 1, daily: true },
    { id: 'quran-khatma', title: 'ختم القرآن الكريم', desc: 'أكمل المصحف كاملًا (604 صفحات) خلال ثلاثين يومًا، وسجّل صفحاتك على دفعات تناسبك.', icon: 'i-book', days: 30, target: 604, unit: 'صفحة', step: 4, quick: [20, 50] },
    { id: 'surah-memorize', title: 'حفظ سورة كاملة', desc: 'اختر سورة لا تحفظها وتابع حفظك مقطعًا بمقطع حتى تتمها في شهر.', icon: 'i-star', days: 30, target: 30, unit: 'مقطع', step: 1 },
    { id: 'hadith-daily', title: 'قراءة حديث يوميًا', desc: 'حديث موثق واحد كل يوم من كتب السنة المتاحة في الموقع، مع رابط مصدره.', icon: 'i-mosque', days: 30, target: 30, unit: 'يوم', step: 1, daily: true },
    { id: 'nawawi-forty', title: 'حفظ الأربعين النووية', desc: 'حديث واحد كل يوم حتى تتم حفظ الأربعين النووية كاملة.', icon: 'i-check', days: 40, target: 40, unit: 'حديث', step: 1, daily: true },
    { id: 'azkar-morning-evening', title: 'أذكار الصباح والمساء', desc: 'وردان يوميًا: أذكار الصباح وأذكار المساء لمدة شهر كامل.', icon: 'i-beads', days: 30, target: 60, unit: 'ورد', step: 1 },
    { id: 'istighfar', title: 'تحدي الاستغفار', desc: 'ألف استغفار خلال أسبوع، سجّلها على دفعات تُناسب وقتك.', icon: 'i-beads', days: 7, target: 1000, unit: 'مرة', step: 100, quick: [100, 500] },
    { id: 'sunnah-books', title: 'قراءة كتب السنة', desc: 'اقرأ كتابًا واحدًا من كتب الحديث المتاحة كل بضعة أيام حتى تتم تسعة كتب.', icon: 'i-mosque', days: 30, target: 9, unit: 'كتاب', step: 1 },
    { id: 'wird-daily', title: 'المحافظة على الورد اليومي', desc: 'وردك اليومي من القرآن دون انقطاع لمدة شهر، مع خطة الورد في الموقع.', icon: 'i-refresh', days: 30, target: 30, unit: 'يوم', step: 1, daily: true }
  ];
  const CHALLENGE_MAP = {};
  CHALLENGE_CATALOG.forEach((c) => { CHALLENGE_MAP[c.id] = c; });
  const CHALLENGE_STORE = 'challenges';

  state.challenges = null;

  function chIso(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function chParse(key) {
    const p = String(key || '').split('-').map(Number);
    return new Date(p[0] || 2000, (p[1] || 1) - 1, p[2] || 1);
  }
  function chAddDays(key, n) {
    const d = chParse(key);
    d.setDate(d.getDate() + n);
    return chIso(d);
  }
  function chDayDiff(a, b) {
    return Math.round((chParse(b) - chParse(a)) / 86400000);
  }
  function chDateLabel(key) {
    try {
      return chParse(key).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
    } catch (e) {
      return String(key || '—');
    }
  }

  function normalizeChallengeState(raw) {
    const out = { schema: 1, items: {} };
    if (!raw || typeof raw !== 'object' || !raw.items || typeof raw.items !== 'object') return out;
    Object.keys(raw.items).forEach((id) => {
      const meta = CHALLENGE_MAP[id];
      const it = raw.items[id];
      if (!meta || !it || typeof it !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(String(it.startedAt || ''))) return;
      const logs = {};
      if (it.logs && typeof it.logs === 'object') {
        Object.keys(it.logs).forEach((day) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
            const n = Math.max(0, Math.floor(Number(it.logs[day]) || 0));
            if (n > 0) logs[day] = n;
          }
        });
      }
      out.items[id] = {
        runId: Number(it.runId) > 0 ? Number(it.runId) : Math.max(1, Date.parse(String(it.startedAt).slice(0, 10) + 'T00:00:00')),
        startedAt: String(it.startedAt).slice(0, 10),
        progress: Math.min(meta.target, Math.max(0, Math.floor(Number(it.progress) || 0))),
        logs: logs,
        completedAt: it.completedAt ? String(it.completedAt) : null,
        reminder: it.reminder && it.reminder.enabled
          ? { enabled: true, time: /^\d{2}:\d{2}$/.test(String(it.reminder.time || '')) ? it.reminder.time : '06:30' }
          : null,
        updatedAt: it.updatedAt || new Date().toISOString()
      };
    });
    return out;
  }

  function challengeState() {
    if (!state.challenges) state.challenges = normalizeChallengeState(Store.get(CHALLENGE_STORE, null));
    return state.challenges;
  }
  function saveChallengeState() {
    Store.set(CHALLENGE_STORE, state.challenges);
  }
  function challengeDeadline(it, meta) {
    return chAddDays(it.startedAt, meta.days - 1);
  }
  function challengeDayNo(it, meta) {
    return Math.min(meta.days, Math.max(1, chDayDiff(it.startedAt, todayKey()) + 1));
  }
  function challengeCollect() {
    return { schema: 1, items: challengeState().items };
  }

  function mergeChallengeState(localState, remoteState) {
    const a = normalizeChallengeState(localState);
    const b = normalizeChallengeState(remoteState);
    const out = { schema: 1, items: {} };
    Object.keys(CHALLENGE_MAP).forEach((id) => {
      const x = a.items[id];
      const y = b.items[id];
      if (!x && !y) return;
      if (!x) { out.items[id] = y; return; }
      if (!y) { out.items[id] = x; return; }
      if (Number(x.runId) !== Number(y.runId)) {
        out.items[id] = Number(x.runId) > Number(y.runId) ? x : y;
        return;
      }
      const logs = {};
      Object.keys(x.logs || {}).concat(Object.keys(y.logs || {})).forEach((day) => {
        logs[day] = Math.max(Number(x.logs && x.logs[day]) || 0, Number(y.logs && y.logs[day]) || 0);
      });
      out.items[id] = {
        runId: x.runId,
        startedAt: x.startedAt,
        progress: Math.min(CHALLENGE_MAP[id].target, Math.max(x.progress, y.progress)),
        logs: logs,
        completedAt: x.completedAt && y.completedAt
          ? (x.completedAt < y.completedAt ? x.completedAt : y.completedAt)
          : (x.completedAt || y.completedAt || null),
        reminder: x.reminder && y.reminder
          ? ((x.updatedAt || '') >= (y.updatedAt || '') ? x.reminder : y.reminder)
          : (x.reminder || y.reminder || null),
        updatedAt: new Date().toISOString()
      };
    });
    return out;
  }

  function challengeJoin(id) {
    const meta = CHALLENGE_MAP[id];
    if (!meta) return;
    const st = challengeState();
    if (st.items[id]) { toast('هذا التحدي مفعّل بالفعل'); return; }
    st.items[id] = {
      runId: Date.now(),
      startedAt: todayKey(),
      progress: 0,
      logs: {},
      completedAt: null,
      reminder: null,
      updatedAt: new Date().toISOString()
    };
    saveChallengeState();
    renderChallenges();
    toast('بدأ التحدي — كتب الله أجرك');
    const card = document.querySelector('[data-ch="' + id + '"]');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function challengeLog(id, amount) {
    const meta = CHALLENGE_MAP[id];
    const it = challengeState().items[id];
    if (!meta || !it) return;
    if (it.completedAt) { toast('هذا التحدي مكتمل — يمكنك إعادته من سجل الإنجازات'); return; }
    if (todayKey() > challengeDeadline(it, meta)) { toast('انتهت مدة التحدي — ابدأه من جديد'); return; }
    let add = Math.floor(Number(amount) || 0);
    const day = todayKey();
    if (meta.daily) {
      if (it.logs[day]) { toast('سجّلت تقدّم اليوم بالفعل'); return; }
      add = 1;
      it.logs[day] = 1;
    } else {
      if (!add) add = meta.step;
      add = Math.max(1, Math.min(add, meta.target - it.progress));
      it.logs[day] = (Number(it.logs[day]) || 0) + add;
    }
    it.progress = Math.min(meta.target, it.progress + add);
    it.updatedAt = new Date().toISOString();
    saveChallengeState();
    renderChallenges();
    if (it.progress >= meta.target) {
      toast('بلغت الهدف — اضغط «أعلن الإتمام» لتُفتح شارتك');
    } else {
      toast(meta.daily ? 'سُجّل ورد اليوم' : 'تم تسجيل ' + add + ' ' + meta.unit);
    }
  }

  function challengeComplete(id) {
    const meta = CHALLENGE_MAP[id];
    const it = challengeState().items[id];
    if (!meta || !it || it.completedAt) return;
    if (it.progress < meta.target) { toast('لم تبلغ هدف التحدي بعد'); return; }
    it.completedAt = new Date().toISOString();
    it.updatedAt = new Date().toISOString();
    saveChallengeState();
    renderChallenges();
    toast('ما شاء الله — فُتحت شارة «' + meta.title + '»');
  }

  function challengeReset(id) {
    const meta = CHALLENGE_MAP[id];
    const st = challengeState();
    const it = st.items[id];
    if (!meta || !it) return;
    st.items[id] = {
      runId: Date.now(),
      startedAt: todayKey(),
      progress: 0,
      logs: {},
      completedAt: null,
      reminder: it.reminder || null,
      updatedAt: new Date().toISOString()
    };
    saveChallengeState();
    renderChallenges();
    toast('أُعيد بدء التحدي من اليوم');
  }

  function challengeLeave(id) {
    const st = challengeState();
    if (!st.items[id]) return;
    delete st.items[id];
    saveChallengeState();
    renderChallenges();
    toast('أُلغي الاشتراك في التحدي');
  }

  function challengeCardHTML(id, it) {
    const meta = CHALLENGE_MAP[id];
    const pct = Math.min(100, Math.round((it.progress / meta.target) * 100));
    const end = challengeDeadline(it, meta);
    const day = todayKey();
    const expired = day > end;
    const doneToday = !!it.logs[day];
    const ready = it.progress >= meta.target;
    const dayNo = challengeDayNo(it, meta);
    const left = Math.max(0, chDayDiff(day, end));
    const unitText = meta.unit === 'يوم' ? 'يوم' : meta.unit;
    const logLabel = meta.daily
      ? (doneToday ? 'سجّلت اليوم ✓' : 'سجّل اليوم')
      : ('أضف ' + meta.step + ' ' + unitText);
    const quick = (meta.quick || []).map((n) => (
      '<button class="challenge-quick" type="button" data-act="quick" data-add="' + n + '" data-ch="' + id + '"' + ((expired || ready) ? ' disabled' : '') + '>+' + n + '</button>'
    )).join('');
    return '' +
      '<article class="challenge-card card' + (ready ? ' is-ready' : '') + '" data-ch="' + id + '">' +
        '<div class="challenge-head">' +
          '<span class="challenge-icon"><svg aria-hidden="true" focusable="false" class="icon"><use href="#' + meta.icon + '"></use></svg></span>' +
          '<div class="challenge-title"><h3>' + meta.title + '</h3><p>' + meta.desc + '</p></div>' +
          '<span class="challenge-chip ' + (expired ? 'is-expired' : 'is-live') + '">' + (expired ? 'انتهت المدة' : (left === 0 ? 'آخر يوم' : 'باقٍ ' + left + ' يوم')) + '</span>' +
        '</div>' +
        '<div class="challenge-meta">' +
          '<span>البداية: ' + chDateLabel(it.startedAt) + '</span>' +
          '<span>النهاية: ' + chDateLabel(end) + '</span>' +
          '<span>اليوم ' + dayNo + ' من ' + meta.days + '</span>' +
        '</div>' +
        '<div class="challenge-progress">' +
          '<div class="progress-head"><span>التقدم</span><strong>' + it.progress + ' / ' + meta.target + ' ' + unitText + '</strong></div>' +
          '<div class="progress-track"><span style="width:' + pct + '%"></span></div>' +
          '<small class="challenge-pct">' + pct + '%</small>' +
        '</div>' +
        '<div class="challenge-actions">' +
          '<button class="btn btn-gold btn-sm" type="button" data-act="log" data-ch="' + id + '"' + ((expired || doneToday || ready) ? ' disabled' : '') + '>' + logLabel + '</button>' +
          (meta.daily ? '' : quick) +
          (meta.daily || expired || ready ? '' : '<span class="challenge-custom"><input type="number" min="1" max="' + meta.target + '" inputmode="numeric" aria-label="عدد ' + unitText + '" placeholder="عدد"><button class="btn btn-ghost btn-sm" type="button" data-act="custom" data-ch="' + id + '">إضافة</button></span>') +
          (ready ? '<button class="btn btn-gold btn-sm" type="button" data-act="complete" data-ch="' + id + '">أعلن الإتمام</button>' : '') +
          (expired ? '<button class="btn btn-ghost btn-sm" type="button" data-act="reset" data-ch="' + id + '">ابدأ من جديد</button>' : '') +
        '</div>' +
        '<details class="challenge-reminder-box">' +
          '<summary>تذكير التحدي</summary>' +
          '<label class="challenge-reminder-row">' +
            '<input type="checkbox" data-act="remind-toggle" data-ch="' + id + '"' + (it.reminder ? ' checked' : '') + '>' +
            '<span>تذكير يومي بهذا التحدي</span>' +
            '<input type="time" data-act="remind-time" data-ch="' + id + '" value="' + (it.reminder ? it.reminder.time : '06:30') + '"' + (it.reminder ? '' : ' disabled') + '>' +
          '</label>' +
          '<p class="field-hint">يُحفظ اختيارك الآن. يصلك تنبيه داخل الموقع في الوقت المحدد ما دام مفتوحًا، وإشعار من المتصفح إن كانت إشعارات الصلاة مفعّلة من صفحة الصلاة.</p>' +
        '</details>' +
        '<button class="text-btn challenge-leave" type="button" data-act="leave" data-ch="' + id + '">إلغاء الاشتراك في التحدي</button>' +
      '</article>';
  }

  function renderChallenges() {
    const activeBox = $('#challengeActive');
    if (!activeBox) return;
    const st = challengeState();
    const guest = $('#challengeGuestNote');
    if (guest) guest.hidden = !!cloudUser();
    const items = st.items;
    const active = CHALLENGE_CATALOG.filter((c) => items[c.id] && !items[c.id].completedAt);
    const completed = CHALLENGE_CATALOG.filter((c) => items[c.id] && items[c.id].completedAt);
    activeBox.innerHTML = active.map((c) => challengeCardHTML(c.id, items[c.id])).join('');
    const empty = $('#challengeActiveEmpty');
    if (empty) empty.hidden = active.length > 0;
    const count = $('#challengeActiveCount');
    if (count) count.textContent = String(active.length);

    const catalog = $('#challengeCatalog');
    if (catalog) {
      const open = CHALLENGE_CATALOG.filter((c) => !items[c.id]);
      catalog.innerHTML = open.length
        ? open.map((c) => '' +
          '<article class="challenge-cat card" data-ch="' + c.id + '">' +
            '<span class="challenge-cat-icon"><svg aria-hidden="true" focusable="false" class="icon"><use href="#' + c.icon + '"></use></svg></span>' +
            '<div class="challenge-cat-copy">' +
              '<h3>' + c.title + '</h3>' +
              '<p>' + c.desc + '</p>' +
              '<div class="challenge-cat-meta"><span>' + c.days + ' يومًا</span><span>الهدف: ' + c.target + ' ' + (c.unit === 'يوم' ? 'يوم' : c.unit) + '</span></div>' +
            '</div>' +
            '<button class="btn btn-gold btn-sm" type="button" data-act="join" data-ch="' + c.id + '">ابدأ التحدي</button>' +
          '</article>').join('')
        : '<p class="panel-hint">بدأت كل التحديات — يمكنك إعادة أي تحدٍّ مكتمل من سجل الإنجازات بالأسفل.</p>';
    }

    const badges = $('#challengeBadges');
    if (badges) {
      badges.innerHTML = CHALLENGE_CATALOG.map((c) => {
        const it = items[c.id];
        const done = !!(it && it.completedAt);
        return '' +
          '<div class="challenge-badge' + (done ? ' is-on' : '') + '">' +
            '<span class="challenge-badge-icon"><svg aria-hidden="true" focusable="false" class="icon"><use href="#' + c.icon + '"></use></svg></span>' +
            '<strong>' + c.title + '</strong>' +
            '<small>' + (done ? 'مفتوحة ' + chDateLabel(it.completedAt.slice(0, 10)) : 'تُفتح بعد الإتمام') + '</small>' +
          '</div>';
      }).join('');
    }
    const badgeCount = $('#challengeBadgeCount');
    if (badgeCount) badgeCount.textContent = completed.length + ' / ' + CHALLENGE_CATALOG.length;

    const history = $('#challengeHistory');
    if (history) {
      const rows = completed.slice().sort((a, b) => String(items[b.id].completedAt) > String(items[a.id].completedAt) ? 1 : -1);
      history.innerHTML = rows.length
        ? '<h3 class="challenge-history-title">سجل الإنجازات</h3>' + rows.map((c) => {
          const it = items[c.id];
          return '' +
            '<div class="challenge-history-row">' +
              '<span class="challenge-badge-icon is-on"><svg aria-hidden="true" focusable="false" class="icon"><use href="#' + c.icon + '"></use></svg></span>' +
              '<div><strong>' + c.title + '</strong><small>أكملته في ' + chDateLabel(String(it.completedAt).slice(0, 10)) + ' — ' + it.progress + ' / ' + c.target + '</small></div>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-act="reset" data-ch="' + c.id + '">أعد التحدي</button>' +
            '</div>';
        }).join('')
        : '<p class="panel-hint challenge-history-empty">لا إنجازات بعد — أول شارة تنتظر أول إتمام.</p>';
    }
  }

  function initChallenges() {
    const page = $('#challenges');
    if (!page) return;
    page.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      const id = btn.getAttribute('data-ch');
      if (act === 'join') challengeJoin(id);
      else if (act === 'log') challengeLog(id, 0);
      else if (act === 'quick') challengeLog(id, Number(btn.getAttribute('data-add')) || 0);
      else if (act === 'custom') {
        const wrap = btn.closest('.challenge-custom');
        const input = wrap && wrap.querySelector('input');
        challengeLog(id, Number(input && input.value) || 0);
      } else if (act === 'complete') challengeComplete(id);
      else if (act === 'reset') challengeReset(id);
      else if (act === 'leave') {
        if (btn.dataset.confirm === '1') challengeLeave(id);
        else {
          btn.dataset.confirm = '1';
          btn.textContent = 'اضغط مرة أخرى للتأكيد';
          setTimeout(() => {
            if (!btn.isConnected) return;
            btn.dataset.confirm = '';
            btn.textContent = 'إلغاء الاشتراك في التحدي';
          }, 3500);
        }
      }
    });
    page.addEventListener('change', (e) => {
      const input = e.target.closest('[data-act="remind-toggle"], [data-act="remind-time"]');
      if (!input) return;
      const id = input.getAttribute('data-ch');
      const it = challengeState().items[id];
      if (!it) return;
      if (input.getAttribute('data-act') === 'remind-toggle') {
        it.reminder = input.checked ? { enabled: true, time: (it.reminder && it.reminder.time) || '06:30' } : null;
        const time = page.querySelector('[data-act="remind-time"][data-ch="' + id + '"]');
        if (time) time.disabled = !input.checked;
        toast(input.checked ? 'حُفظ التذكير اليومي' : 'أُوقف تذكير هذا التحدي');
      } else if (it.reminder) {
        it.reminder.time = /^\d{2}:\d{2}$/.test(input.value) ? input.value : '06:30';
        toast('حُفظ وقت التذكير');
      }
      it.updatedAt = new Date().toISOString();
      saveChallengeState();
    });
  }

  function init() {
    initErrorGuards();
    runInit('syncAuth', consumeSyncAuthHash);
    runInit('theme', initTheme);
    runInit('season', initSeason);
    runInit('menu', initMenu);
    runInit('router', initRouter);
    runInit('radio', initRadio);
    runInit('player', initPlayer);
    runInit('quran', initQuran);
    runInit('tafsir', initTafsir);
    runInit('prayer', initPrayer);
    runInit('sound', initSound);
    runInit('azkar', initAzkar);
    runInit('challenges', initChallenges);
    runInit('ruqyah', initRuqyah);
    runInit('ruqyahRec', initRuqyahRec);
    runInit('quiz', initQuiz);
    runInit('reciterPickers', initReciterPickers);
    runInit('tasbihState', loadTasbihState);
    runInit('tasbih', renderTasbih);
    runInit('home', initHome);
    runInit('daily', initDaily);
    runInit('dashboard', initDashboard);
    runInit('library', initLibrary);
    runInit('search', initSearch);
    runInit('account', initAccount);
    runInit('sync', initSync);
    runInit('cloudUI', initCloudUI);
    runInit('language', initLanguage);
    runInit('install', initInstall);
    runInit('track', initTrack);
    runInit('visitorStats', initVisitorStats);
    runInit('adminPanel', initAdminPanel);
    runInit('adminTools', initAdminTools);
    runInit('contentPage', initContentPage);
    runInit('analytics', initAnalytics);
    runInit('radioSync', initRadioSync);
    runInit('offlineMode', initOfflineMode);
    runInit('keyboard', initKeyboard);
    runInit('serviceWorker', initServiceWorker);
    observeReveals();
    runInit('route', router);
    setInterval(updateTimers, 1000);
    setTimeout(() => {
      if (state.page === 'quran' && !window.QURAN_TEXT) ensureQuran().then(renderVerses).catch(() => {});
    }, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
