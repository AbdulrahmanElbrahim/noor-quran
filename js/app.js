/* ============================================================
   نور القرآن — منطق الموقع
   الأقسام: التنقل، الإذاعات، المشغل، المصحف، الصلاة، الأذكار، السبحة
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------- أدوات عامة ------------------------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const STATIONS = window.STATIONS || [];
  const SURAH_META = window.SURAH_META || [];
  const RECITERS = window.SURAH_RECITERS || [];
  const CITIES = window.PRAYER_CITIES || [];
  const AZKAR = window.AZKAR || [];
  const AYAHS = window.DAILY_AYAHS || [];
  const DUAS = window.DAILY_DUAS || [];
  const TASBIH_PRESETS = window.TASBIH_PRESETS || [];
  const CAIRO = STATIONS.find((s) => s.eg && s.name.indexOf('القاهرة') > -1) || STATIONS[0];
  const KAABA = { lat: 21.4225, lng: 39.8262 };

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
  const todayDMY = () => {
    const d = new Date();
    return pad2(d.getDate()) + '-' + pad2(d.getMonth() + 1) + '-' + d.getFullYear();
  };

  const titles = {
    home: 'نور القرآن — إذاعة القرآن الكريم والمصحف ومواقيت الصلاة',
    radio: 'إذاعات القرآن الكريم — نور القرآن',
    quran: 'المصحف الشريف كاملًا — نور القرآن',
    prayer: 'مواقيت الصلاة والقبلة — نور القرآن',
    azkar: 'الأذكار والأدعية اليومية — نور القرآن',
    tasbih: 'السبحة الإلكترونية — نور القرآن'
  };

  /* ------------------------- الحالة ------------------------- */

  const savedGeo = Store.get('geo', null);
  const savedEvery = Number(Store.get('salawatEvery', 30));
  const quranFontFamily = ['amiri', 'noto', 'scheherazade'].indexOf(Store.get('quranFontFamily', 'amiri')) > -1
    ? Store.get('quranFontFamily', 'amiri')
    : 'amiri';

  const state = {
    page: 'home',
    stationFilter: 'الكل',
    stationQuery: '',
    currentStation: null,
    loading: false,
    loadTimeout: null,
    lastVolume: 0.9,
    sleepTimer: null,
    surah: clamp(Store.get('lastSurah', 1) || 1, 1, 114),
    reciter: 0,
    quranFont: clamp(Store.get('quranFont', 28) || 28, 20, 44),
    quranPromise: null,
    quranMode: Store.get('quranMode', 'pages') === 'scroll' ? 'scroll' : 'pages',
    quranPage: 1,
    quranPageSurah: 0,
    quranFontFamily: quranFontFamily,
    quranPageIndex: null,
    surahQuery: '',
    cityIndex: 0,
    geo: savedGeo && isFinite(savedGeo.lat) && isFinite(savedGeo.lng)
      ? { lat: Number(savedGeo.lat), lng: Number(savedGeo.lng) }
      : null,
    times: null,
    prayerKey: '',
    prayerFetchedAt: 0,
    prayerDate: '',
    prayerDayCheck: 0,
    fetchingPrayer: false,
    next: null,
    hijriText: '',
    hijriShort: '',
    bearing: 136,
    heading: null,
    compassHandler: null,
    azkarCat: (AZKAR[0] && AZKAR[0].id) || '',
    azkarCounts: {},
    tasbih: { i: 0, target: 33, count: 0 },
    sound: {
      adhan: Store.get('adhanOn', false) === true,
      salawat: Store.get('salawatOn', false) === true,
      every: [15, 30, 60].indexOf(savedEvery) > -1 ? savedEvery : 30,
      lastSalawat: 0
    }
  };

  const favorites = new Set(Store.get('favs', []) || []);

  let radio = null;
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

  function applyTheme(theme, save) {
    document.documentElement.dataset.theme = theme;
    if (save !== false) Store.set('theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f1e4' : '#06110e');
  }

  function initTheme() {
    const saved = Store.get('theme', null);
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(saved || (prefersLight ? 'light' : 'dark'), false);
    const btn = $('#themeToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        applyTheme(next);
      });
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

  const PAGES = ['home', 'radio', 'quran', 'prayer', 'azkar', 'tasbih'];

  function showPage(page) {
    if (PAGES.indexOf(page) === -1) page = 'home';
    state.page = page;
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
    closeMenu();
    window.scrollTo({ top: 0, behavior: 'auto' });
    observeReveals();

    if (page === 'quran') {
      syncSurahHeader(state.surah);
      renderSurahList();
      if (window.QURAN_TEXT) renderVerses();
      else ensureQuran().then(renderVerses).catch(() => {});
    }
    if (page === 'prayer') ensurePrayer(false);
    if (page === 'azkar') {
      renderAzkarTabs();
      renderAzkar();
    }
    if (page === 'tasbih') renderTasbih();
    if (page !== 'quran' && !surahAudio.paused) surahAudio.pause();
  }

  function router() {
    const hash = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (hash === 'main') {
      const main = $('#main');
      if (main) {
        main.focus({ preventScroll: true });
        main.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    showPage(PAGES.indexOf(hash) > -1 ? hash : 'home');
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
    $$('.reveal:not(.in)').forEach((el) => state.revealObserver.observe(el));
  }

  /* ------------------------- الإذاعات ------------------------- */

  const FILTERS = ['الكل', 'المفضلة', 'مصر', 'قراء', 'روايات', 'إسلامية', 'عامة'];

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
    return (
      '<div class="station-card" data-url="' + esc(st.url) + '" data-name="' + esc(st.name) + '">' +
        '<span class="station-icon tone-' + toneFor(st.name) + '" aria-hidden="true">' + esc(stationInitial(st.name)) + '</span>' +
        '<div class="station-body">' +
          '<h3>' + esc(st.name) + '</h3>' +
          '<span>' + esc(sub) + '</span>' +
          '<span class="station-state">' +
            '<span class="play-label">اضغط للتشغيل</span>' +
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

  function filteredStations() {
    const f = state.stationFilter;
    const q = norm(state.stationQuery);
    let list = STATIONS.slice();
    if (f === 'المفضلة') list = list.filter((s) => favorites.has(s.url));
    else if (f !== 'الكل') list = list.filter((s) => (s.cats || []).indexOf(f) > -1);
    if (q) list = list.filter((s) => norm(s.name + ' ' + (s.sub || '')).indexOf(q) > -1);
    return list;
  }

  function renderRadioTabs() {
    const tabs = $('#radioTabs');
    if (!tabs) return;
    tabs.innerHTML = FILTERS.map((f) => {
      let count = STATIONS.length;
      if (f === 'المفضلة') count = favorites.size;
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
    const list = filteredStations();
    grid.innerHTML = list.map(stationCardHTML).join('');
    const empty = $('#radioEmpty');
    if (empty) empty.hidden = list.length > 0;
    const note = $('#radioNote');
    if (note) {
      note.textContent = list.length
        ? 'اضغط على أي إذاعة للتشغيل — ' + arNum(list.length) + ' إذاعة معروضة'
        : '';
    }
    const count = $('#radioCount');
    if (count) count.textContent = arNum(STATIONS.length);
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
    Store.set('favs', Array.from(favorites));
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
    renderRadioTabs();
    renderRadio();
    renderHomeFeatured();
    bindStationBox($('#stationsGrid'));
    bindStationBox($('#homeFeatured'));

    const tabs = $('#radioTabs');
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab');
        if (!btn) return;
        state.stationFilter = btn.dataset.cat;
        renderRadioTabs();
        renderRadio();
      });
      tabKeyNav(
        tabs,
        (btn) => {
          state.stationFilter = btn.dataset.cat;
          renderRadioTabs();
          renderRadio();
        },
        '.tab.active'
      );
    }
    const search = $('#radioSearch');
    if (search) {
      search.addEventListener('input', () => {
        state.stationQuery = search.value;
        renderRadio();
      });
    }
  }

  /* ------------------------- مشغل الإذاعات ------------------------- */

  function initRadioAudio() {
    radio = new Audio();
    radio.preload = 'none';
    const vol = Store.get('volume', 0.9);
    state.lastVolume = vol > 0 ? vol : 0.9;
    radio.volume = clamp(Number(vol), 0, 1);

    radio.addEventListener('playing', () => {
      state.loading = false;
      clearTimeout(state.loadTimeout);
      updatePlaybackUI();
    });
    radio.addEventListener('canplay', () => {
      state.loading = false;
      updatePlaybackUI();
    });
    radio.addEventListener('pause', () => {
      state.loading = false;
      updatePlaybackUI();
    });
    radio.addEventListener('waiting', () => {
      if (!state.currentStation) return;
      state.loading = true;
      updatePlaybackUI();
    });
    radio.addEventListener('error', () => {
      if (!state.currentStation) return;
      state.loading = false;
      updatePlaybackUI();
      toast('تعذر تشغيل «' + state.currentStation.name + '» — جرّب إذاعة أخرى');
    });
    radio.addEventListener('volumechange', updateVolumeUI);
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
        artist: 'نور القرآن — بث مباشر',
        album: (st.cats || []).join(' • '),
        artwork: [{ src: new URL('assets/favicon.svg', location.href).href, sizes: 'any', type: 'image/svg+xml' }]
      });
    } catch (e) {
      /* تجاهل */
    }
  }

  function startStation(st) {
    if (!st || !radio) return;
    if (state.currentStation && state.currentStation.url === st.url) {
      if (radio.paused) {
        state.loading = true;
        updatePlaybackUI();
        radio.play().catch(() => {
          state.loading = false;
          updatePlaybackUI();
          toast('تعذر استئناف البث — جرّب إذاعة أخرى');
        });
      } else {
        radio.pause();
      }
      return;
    }

    state.currentStation = st;
    state.loading = true;
    const bar = $('#playerBar');
    if (bar) bar.hidden = false;
    document.body.classList.add('has-player');

    const name = $('#playerName');
    const sub = $('#playerSub');
    if (name) name.textContent = st.name;
    if (sub) sub.textContent = st.sub || (st.cats || []).join(' • ');
    setMediaMetadata(st);
    updatePlaybackUI();

    try {
      radio.src = st.url;
      radio.load();
    } catch (e) {
      /* تجاهل */
    }
    const p = radio.play();
    if (p && p.catch) {
      p.catch(() => {
        state.loading = false;
        updatePlaybackUI();
        toast('تعذر تشغيل «' + st.name + '» — جرّب إذاعة أخرى');
      });
    }

    clearTimeout(state.loadTimeout);
    state.loadTimeout = setTimeout(() => {
      if (state.currentStation && radio.paused && state.loading) {
        state.loading = false;
        updatePlaybackUI();
        toast('انتهت مهلة الاتصال بالبث — جرّب إذاعة أخرى');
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

    const playBtn = $('#playerPlay');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (!state.currentStation) startStation(CAIRO || STATIONS[0]);
        else if (radio.paused) {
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
        const mins = Number(btn.dataset.min);
        clearTimeout(state.sleepTimer);
        state.sleepTimer = null;
        if (mins > 0) {
          state.sleepTimer = setTimeout(() => {
            if (radio) radio.pause();
            toast('تم إيقاف البث حسب مؤقت النوم');
          }, mins * 60000);
          toast('سيتوقف البث بعد ' + arNum(mins) + ' دقيقة');
        } else {
          toast('تم إلغاء مؤقت النوم');
        }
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
        if (radio) {
          radio.pause();
          radio.removeAttribute('src');
          radio.load();
        }
        state.currentStation = null;
        state.loading = false;
        clearTimeout(state.loadTimeout);
        clearTimeout(state.sleepTimer);
        state.sleepTimer = null;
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

  function loadReciter() {
    state.reciter = clamp(Store.get('reciter', 0) || 0, 0, Math.max(0, RECITERS.length - 1));
    const select = $('#reciterSelect');
    if (!select) return;
    select.innerHTML = RECITERS.map((r, i) => '<option value="' + i + '">' + esc(r.name) + '</option>').join('');
    select.value = String(state.reciter);
  }

  function surahFileName(n) {
    return String(n).padStart(3, '0') + '.mp3';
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
    $$('#surahList .surah-item').forEach((item) => {
      item.classList.toggle('active', Number(item.dataset.n) === n);
    });
  }

  function syncSurahAudioName() {
    const nameEl = $('#surahAudioName');
    if (!nameEl) return;
    const meta = SURAH_META[state.surah - 1];
    const rec = RECITERS[state.reciter];
    if (meta && rec) nameEl.textContent = 'سورة ' + meta.name + ' — ' + rec.name;
  }

  function prepareSurahAudio(n) {
    const rec = RECITERS[state.reciter];
    if (!rec || !surahAudio) return;
    const src = rec.server + surahFileName(n);
    if (surahAudio.getAttribute('src') !== src) {
      surahAudio.src = src;
      const seek = $('#surahSeek');
      if (seek) seek.value = '0';
      const time = $('#surahTime');
      if (time) time.textContent = '00:00';
    }
    syncSurahAudioName();
  }

  function renderSurahList() {
    const list = $('#surahList');
    if (!list) return;
    const q = norm(state.surahQuery);
    const items = SURAH_META.filter((m) => !q || norm(m.name).indexOf(q) > -1);
    list.innerHTML = items.map((m) => {
      const active = m.n === state.surah;
      return (
        '<button class="surah-item' + (active ? ' active' : '') + '" type="button" data-n="' + m.n + '">' +
          '<span class="surah-num"><i>' + arNum(m.n) + '</i></span>' +
          '<span class="surah-info"><strong>سورة ' + esc(m.name) + '</strong><small>' + m.type + ' • ' + arNum(m.count) + ' آية</small></span>' +
        '</button>'
      );
    }).join('');
    const empty = $('#surahEmpty');
    if (empty) empty.hidden = items.length > 0;
  }

  const QURAN_TOTAL_PAGES = 604;
  const QURAN_FONTS = {
    amiri: "'Amiri Quran', 'Traditional Arabic', serif",
    noto: "'Noto Naskh Arabic', 'Amiri Quran', 'Traditional Arabic', serif",
    scheherazade: "'Scheherazade New', 'Amiri Quran', 'Traditional Arabic', serif"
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
        const meta = SURAH_META[s] || { name: '', type: '', count: 0 };
        html +=
          '<div class="page-surah-head"><strong>سورة ' + esc(meta.name) + '</strong><small>' +
          esc(meta.type) + ' • ' + arNum(meta.count) + ' آية</small></div>';
        if (s !== 0 && s !== 8) html += '<div class="page-basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
        current = s;
      }
      html +=
        '<span class="verse" data-s="' + (s + 1) + '" data-a="' + (i + 1) + '">' +
        window.QURAN_TEXT[s][i] + ' <span class="ayah-num">' + arNum(i + 1) + '</span></span> ';
    });
    box.classList.add('is-pages');
    box.innerHTML = html || '<p class="panel-hint">لا توجد آيات في هذه الصفحة.</p>';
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
    Store.set('quranMode', state.quranMode);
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
    if (!QURAN_FONTS[key]) key = 'amiri';
    state.quranFontFamily = key;
    Store.set('quranFontFamily', key);
    document.documentElement.style.setProperty('--font-quran', QURAN_FONTS[key]);
    const select = $('#quranFontSelect');
    if (select) select.value = key;
  }

  function renderVerses() {
    const box = $('#verses');
    if (!box) return;
    if (!window.QURAN_TEXT) {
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
    const surah = window.QURAN_TEXT[state.surah - 1];
    if (!surah) return;
    box.innerHTML = surah
      .map((text, i) => '<span class="verse">' + text + ' <span class="ayah-num">' + arNum(i + 1) + '</span></span>')
      .join(' ');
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
      if (box2) box2.innerHTML = '<p class="panel-hint">تعذر تحميل نص المصحف. تأكد من وجود الملف js/data/quran.js ثم أعد تحميل الصفحة.</p>';
      toast('تعذر تحميل نص المصحف — تحقق من الملفات');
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

    if (window.QURAN_TEXT) renderVerses();
    else ensureQuran().then(renderVerses).catch(() => {});

    if (wasPlaying || options.play === true) {
      const p = surahAudio.play();
      if (p && p.catch) p.catch(() => toast('تعذر تشغيل التلاوة — جرّب قارئًا آخر'));
    }
    if (options.scroll && window.innerWidth <= 720) {
      const view = $('#mushafView');
      if (view) view.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function setQuranFont(px) {
    state.quranFont = clamp(px, 20, 44);
    document.documentElement.style.setProperty('--quran-size', state.quranFont + 'px');
    Store.set('quranFont', state.quranFont);
  }

  function formatClock(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    const s = Math.floor(seconds);
    return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
  }

  function toggleSurahAudio() {
    if (!surahAudio) return;
    if (surahAudio.paused) {
      if (!surahAudio.getAttribute('src')) prepareSurahAudio(state.surah);
      const p = surahAudio.play();
      if (p && p.catch) p.catch(() => toast('تعذر تشغيل التلاوة — جرّب قارئًا آخر'));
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

  function initQuran() {
    loadReciter();
    renderSurahList();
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
    if (pagesBtn) pagesBtn.addEventListener('click', () => setQuranMode('pages'));
    if (scrollBtn) scrollBtn.addEventListener('click', () => setQuranMode('scroll'));
    const prevPage = $('#prevPage');
    const nextPage = $('#nextPage');
    if (prevPage) prevPage.addEventListener('click', () => gotoPage(state.quranPage - 1));
    if (nextPage) nextPage.addEventListener('click', () => gotoPage(state.quranPage + 1));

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
        Store.set('reciter', state.reciter);
        prepareSurahAudio(state.surah);
        if (wasPlaying) {
          const p = surahAudio.play();
          if (p && p.catch) p.catch(() => toast('تعذر تشغيل التلاوة'));
        }
      });
    }

    const play = $('#surahAudioPlay');
    if (play) play.addEventListener('click', toggleSurahAudio);
    const copy = $('#copySurah');
    if (copy) copy.addEventListener('click', copySurah);

    if (surahAudio) {
      surahAudio.addEventListener('play', () => {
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
        if (play) play.classList.remove('is-playing');
        toast('تعذر تحميل تلاوة هذه السورة — جرّب قارئًا آخر');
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
    if (key === 'Dhuhr' && new Date().getDay() === 5) return 'الجمعة';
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
    const d = new Date();
    if (addDays) d.setDate(d.getDate() + addDays);
    d.setHours(Number(parts[0]) || 0, Number(parts[1]) || 0, 0, 0);
    return d;
  }

  function currentCity() {
    return CITIES[state.cityIndex] || null;
  }

  function cacheKeyForPrayer() {
    if (state.geo) {
      return 'geo-' + state.geo.lat.toFixed(2) + '-' + state.geo.lng.toFixed(2) + '-' + todayDMY();
    }
    return 'city-' + state.cityIndex + '-' + todayDMY();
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
      state.cityIndex = Number(select.value);
      Store.set('city', state.cityIndex);
      const c = currentCity();
      if (c) updateQibla(c[2], c[3], c[0]);
      fetchPrayer(true);
    });
    const c0 = currentCity();
    if (c0) updateQibla(c0[2], c0[3], c0[0]);
  }

  async function fetchPrayer(force) {
    if (state.fetchingPrayer) return;
    const key = cacheKeyForPrayer();
    if (!force && state.prayerKey === key && state.prayerFetchedAt && Date.now() - state.prayerFetchedAt < 5 * 60 * 1000) return;
    state.fetchingPrayer = true;
    state.prayerKey = key;

    const city = currentCity();
    const label = $('#prayerCityLabel');
    const date = todayDMY();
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
      const ctrl = 'AbortController' in window ? new AbortController() : null;
      if (ctrl) timeout = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error('http ' + res.status);
      const json = await res.json();
      if (!json || !json.data || !json.data.timings) throw new Error('bad data');
      if (timeout) clearTimeout(timeout);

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
      state.times = times;
      state.hijriText = hijriText;
      state.hijriShort = hijriShort;
      state.prayerDate = date;
      state.prayerFetchedAt = Date.now();
      state.prayerKey = key;
      Store.set('prayerCache:' + key, {
        at: Date.now(),
        times: times,
        hijriText: hijriText,
        hijriShort: hijriShort
      });
      renderPrayerTimes();
      recalcNext();
      renderHijri();
      state.fetchingPrayer = false;
    } catch (err) {
      if (timeout) clearTimeout(timeout);
      state.fetchingPrayer = false;
      const cached = Store.get('prayerCache:' + key, null);
      if (cached && cached.times) {
        state.times = cached.times;
        state.hijriText = cached.hijriText || '';
        state.hijriShort = cached.hijriShort || '';
        state.prayerDate = date;
        state.prayerFetchedAt = Date.now();
        renderPrayerTimes();
        recalcNext();
        renderHijri();
        toast('تعذر تحديث المواقيت — عرضنا آخر نسخة محفوظة');
      } else {
        toast('تعذر جلب مواقيت الصلاة — تحقق من اتصال الإنترنت');
        if (label) label.textContent = state.geo ? 'موقعك الحالي' : (city ? city[0] + '، مصر' : '—');
      }
    }
  }

  function ensurePrayer(force) {
    if (force) return fetchPrayer(true);
    if (!state.prayerKey || state.prayerDate !== todayDMY()) return fetchPrayer(false);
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
          year: 'numeric'
        }).format(new Date());
      } catch (e) {
        greg.textContent = new Date().toLocaleDateString('ar-EG');
      }
    }
    const homeHijri = $('#homeHijri');
    if (homeHijri) homeHijri.textContent = state.hijriShort || '—';
    updateHomeNext();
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
    updateTimers();
  }

  function updateHomeNext() {
    const name = $('#homeNextName');
    const time = $('#homeNextTime');
    if (name) name.textContent = state.next ? state.next.name : '—';
    if (time) time.textContent = state.next && state.times ? fmtTime(state.times[state.next.key]) : '—';
  }

  function updateTimers() {
    if (!state.next) {
      ['#homeCountdown', '#prayerCountdown'].forEach((sel) => {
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
    ['#homeCountdown', '#prayerCountdown'].forEach((sel) => {
      const el = $(sel);
      if (el) el.textContent = txt;
    });
    if (state.prayerDate && state.prayerDate !== todayDMY() && !state.fetchingPrayer &&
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

  function updateQibla(lat, lng, label) {
    if (!isFinite(lat) || !isFinite(lng)) return;
    state.bearing = qiblaBearing(lat, lng);
    const degrees = $('#qiblaDegrees');
    if (degrees) degrees.textContent = arNum(Math.round(state.bearing)) + '°';
    const dist = $('#qiblaDistance');
    if (dist) dist.textContent = arNum(Math.round(distanceToKaaba(lat, lng))) + ' كم';
    const city = $('#qiblaCity');
    if (city) city.textContent = label || 'مدينتك';
    rotateNeedle(state.heading != null ? state.bearing - state.heading : state.bearing);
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
    state.heading = null;
    rotateNeedle(state.bearing);
    setCompassButton(false);
  }

  function attachCompass() {
    state.compassHandler = (e) => {
      let heading = null;
      if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
      else if (e.absolute && typeof e.alpha === 'number') heading = 360 - e.alpha;
      else if (typeof e.alpha === 'number') heading = 360 - e.alpha;
      if (heading == null || !isFinite(heading)) return;
      state.heading = heading;
      rotateNeedle(state.bearing - heading);
    };
    window.addEventListener('deviceorientationabsolute', state.compassHandler, true);
    window.addEventListener('deviceorientation', state.compassHandler, true);
    setCompassButton(true);
    toast('وجّه أعلى الهاتف نحو الشمال واتبع السهم');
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
        return;
      }
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
          .then((permission) => {
            if (permission === 'granted') attachCompass();
            else toast('لم يتم السماح بالوصول إلى البوصلة');
          })
          .catch(() => toast('تعذر تشغيل البوصلة على هذا المتصفح'));
      } else {
        attachCompass();
      }
    });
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
      geo.addEventListener('click', () => {
        if (!navigator.geolocation) {
          toast('المتصفح لا يدعم تحديد الموقع');
          return;
        }
        geo.disabled = true;
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            geo.disabled = false;
            state.geo = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            Store.set('geo', state.geo);
            updateQibla(state.geo.lat, state.geo.lng, 'موقعك الحالي');
            fetchPrayer(true);
            toast('تم تحديد موقعك — يتم جلب المواقيت');
          },
          () => {
            geo.disabled = false;
            toast('تعذر تحديد الموقع — اختر مدينتك يدويًا');
          },
          { timeout: 12000, maximumAge: 600000 }
        );
      });
    }
    initCompass();
    ensurePrayer(false);
  }

  /* ------------------------- التنبيهات الصوتية ------------------------- */

  let soundTimer = null;
  let primeTimer = null;

  function syncSoundUI() {
    const adhanToggle = $('#adhanToggle');
    if (adhanToggle) adhanToggle.setAttribute('aria-checked', state.sound.adhan ? 'true' : 'false');
    const salawatToggle = $('#salawatToggle');
    if (salawatToggle) salawatToggle.setAttribute('aria-checked', state.sound.salawat ? 'true' : 'false');
    const every = $('#salawatEvery');
    if (every) every.value = String(state.sound.every);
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
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find((v) => /^ar/i.test(v.lang));
      if (voice) utter.voice = voice;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      return false;
    }
  }

  function playAdhan(name) {
    const audio = $('#adhanAudio');
    if (!audio) return;
    clearTimeout(primeTimer);
    if (surahAudio && !surahAudio.paused) surahAudio.pause();
    if (radio && !radio.paused) radio.pause();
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
    if (!state.sound.adhan || !state.times || state.prayerDate !== todayDMY()) return;
    const audio = $('#adhanAudio');
    if (audio && !audio.paused && !audio.muted) return;
    const now = Date.now();
    for (let i = 0; i < PRAYER_ORDER.length; i++) {
      const key = PRAYER_ORDER[i][0];
      const t = state.times[key];
      if (!t) continue;
      const diff = now - prayerDateObj(t).getTime();
      if (diff < 0 || diff > 90 * 1000) continue;
      const stamp = todayKey() + ':' + key;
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
    if (surahAudio && !surahAudio.paused) return;
    if (radio && !radio.paused) return;
    const now = Date.now();
    if (!state.sound.lastSalawat) {
      state.sound.lastSalawat = now;
      return;
    }
    if (now - state.sound.lastSalawat < state.sound.every * 60000) return;
    state.sound.lastSalawat = now;
    speakSalawat();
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
      if (speakSalawat()) toast('تم تفعيل التذكير بالصلاة على النبي');
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    syncSoundUI();
  }

  function initSound() {
    syncSoundUI();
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
    const test = $('#soundTest');
    if (test) {
      test.addEventListener('click', () => {
        const audio = $('#adhanAudio');
        if (!audio) return;
        clearTimeout(primeTimer);
        if (surahAudio && !surahAudio.paused) surahAudio.pause();
        if (radio && !radio.paused) radio.pause();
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

  function initAzkarState() {
    const saved = Store.get('azkar', null);
    if (saved && saved.date === todayKey() && saved.counts) {
      state.azkarCounts = saved.counts;
    } else {
      state.azkarCounts = {};
      Store.set('azkar', { date: todayKey(), counts: {} });
    }
    state.azkarCat = (AZKAR[0] && AZKAR[0].id) || '';
  }

  function activeAzkarCat() {
    return AZKAR.find((c) => c.id === state.azkarCat) || AZKAR[0] || null;
  }

  function renderAzkarTabs() {
    const tabs = $('#azkarTabs');
    if (!tabs) return;
    tabs.innerHTML = AZKAR.map((c) => {
      const active = c.id === state.azkarCat;
      return (
        '<button class="tab' + (active ? ' active' : '') + '" type="button" role="tab" aria-selected="' + active + '" aria-controls="azkarList" tabindex="' + (active ? 0 : -1) + '" data-id="' + esc(c.id) + '">' +
          esc(c.name) +
        '</button>'
      );
    }).join('');
  }

  function zikrKey(catId, index) {
    return catId + ':' + index;
  }

  function renderAzkar() {
    const box = $('#azkarList');
    if (!box) return;
    const cat = activeAzkarCat();
    if (!cat) {
      box.innerHTML = '<p class="panel-hint">لا توجد أذكار.</p>';
      return;
    }
    box.innerHTML = cat.items
      .map((item, i) => {
        const key = zikrKey(cat.id, i);
        const count = state.azkarCounts[key] || 0;
        const pct = Math.min(100, Math.round((count / item.repeat) * 100));
        const done = count >= item.repeat;
        return (
          '<article class="zikr-card card' + (done ? ' done' : '') + '" data-key="' + esc(key) + '" data-repeat="' + item.repeat + '">' +
            '<p class="zikr-text">' + esc(item.text) + '</p>' +
            (item.fadl ? '<p class="zikr-fadl">' + esc(item.fadl) + '</p>' : '') +
            '<div class="zikr-foot">' +
              '<span class="zikr-repeat">التكرار <b>' + arNum(item.repeat) + '</b></span>' +
              '<div class="zikr-bar"><i style="width:' + pct + '%"></i></div>' +
              '<span class="zikr-count">' + arNum(count) + ' / ' + arNum(item.repeat) + '</span>' +
              '<button class="zikr-btn" type="button">' + (done ? 'تم ✓' : 'سبّح') + '</button>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
    updateAzkarProgress();
  }

  function updateAzkarProgress() {
    const el = $('#azkarProgress');
    if (!el) return;
    const cat = activeAzkarCat();
    if (!cat) {
      el.innerHTML = '';
      return;
    }
    let done = 0;
    cat.items.forEach((item, i) => {
      if ((state.azkarCounts[zikrKey(cat.id, i)] || 0) >= item.repeat) done++;
    });
    const total = cat.items.length;
    el.innerHTML =
      done >= total
        ? 'تم بحمد الله — أكملت ' + esc(cat.name)
        : 'أكملت <b>' + arNum(done) + '</b> من <b>' + arNum(total) + '</b>';
  }

  function initAzkar() {
    initAzkarState();
    renderAzkarTabs();
    renderAzkar();
    const tabs = $('#azkarTabs');
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab');
        if (!btn) return;
        state.azkarCat = btn.dataset.id;
        renderAzkarTabs();
        renderAzkar();
      });
      tabKeyNav(
        tabs,
        (btn) => {
          state.azkarCat = btn.dataset.id;
          renderAzkarTabs();
          renderAzkar();
        },
        '.tab.active'
      );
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
        const current = state.azkarCounts[key] || 0;
        if (current >= repeat) return;
        const next = current + 1;
        state.azkarCounts[key] = next;
        Store.set('azkar', { date: todayKey(), counts: state.azkarCounts });

        const done = next >= repeat;
        card.classList.toggle('done', done);
        const bar = card.querySelector('.zikr-bar i');
        if (bar) bar.style.width = Math.min(100, Math.round((next / repeat) * 100)) + '%';
        const countEl = card.querySelector('.zikr-count');
        if (countEl) countEl.textContent = arNum(next) + ' / ' + arNum(repeat);
        const btn = card.querySelector('.zikr-btn');
        if (btn) btn.textContent = done ? 'تم ✓' : 'سبّح';

        const before = $('#azkarProgress').textContent;
        updateAzkarProgress();
        const after = $('#azkarProgress').textContent;
        if (before !== after && after.indexOf('تم بحمد الله') > -1) {
          toast('تقبّل الله — أكملت ' + cat.name);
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

  /* ------------------------- الرئيسية والإقلاع ------------------------- */

  function initHome() {
    const fill = (sel, value) => {
      const el = $(sel);
      if (el) el.textContent = arNum(value);
    };
    fill('#statStationsHero', STATIONS.length);
    fill('#statStations', STATIONS.length);
    fill('#statSurahs', SURAH_META.length);
    fill('#statReciters', RECITERS.length);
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

  function initKeyboard() {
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
      if (e.code === 'Space' && state.page === 'tasbih') {
        if (e.target.closest('button, input, select, textarea, a')) return;
        e.preventDefault();
        tapTasbih();
      }
    });
  }

  function initServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  function init() {
    initTheme();
    initMenu();
    initRouter();
    initRadio();
    initPlayer();
    initQuran();
    initPrayer();
    initSound();
    initAzkar();
    loadTasbihState();
    renderTasbih();
    initHome();
    initKeyboard();
    initServiceWorker();
    observeReveals();
    router();
    setInterval(updateTimers, 1000);
    setTimeout(() => {
      if (state.page === 'quran' || !window.QURAN_TEXT) {
        ensureQuran().then(renderVerses).catch(() => {});
      }
    }, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
