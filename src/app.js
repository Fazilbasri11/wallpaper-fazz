(() => {
  const STORAGE_KEY = 'fazz_deskboard_v2';
  const MAX_NOTES = 3;
  const MAX_TOTAL_FISH = 14;
  const NOTE_TONES = ['kraft', 'slate', 'olive'];
  const ROPE_SLOTS = { 1: [0.5], 2: [0.3, 0.7], 3: [0.18, 0.5, 0.82] };

  const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  const TIMER_MODES = {
    focus: { label: 'FOKUS', minutes: 25 },
    short: { label: 'REHAT', minutes: 5 },
    long: { label: 'REHAT+', minutes: 15 },
  };

  const DEFAULT_ROSTER = {
    neon: 6,
    rummynose: 0,
    ember: 3,
    rasbora: 0,
    angel: 0,
    cory: 2,
  };

  const MODAL_IDS = ['modal-input', 'modal-gcal', 'modal-weather', 'modal-fish', 'modal-stickers'];

  const $ = (id) => document.getElementById(id);
  const todayKey = () => window.DeskIcs.toDateKey(new Date());
  const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  function loadState() {
    const fallback = {
      theme: 'night',
      motionPaused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      tankLampOn: true,
      aquascapeV4: true,
      mottoMode: 'stoic',
      mottoDate: '',
      motto: '',
      mottoAuthor: '',
      todos: [],
      notes: [],
      localEvents: [],
      googleEvents: [],
      gcal: { mode: 'none', icalUrl: '', calendarId: '', apiKey: '', lastSync: '' },
      weatherLoc: { city: 'Meureudu, Pidie Jaya', lat: 5.2552, lon: 96.2549 },
      weatherCache: null,
      fishRoster: { ...DEFAULT_ROSTER },
      stickers: null,
      statsDate: todayKey(),
      stats: { sessions: 0, focusMinutes: 0, tasksDone: 0, feedsToday: 0 },
    };

    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!parsed) return fallback;
      const merged = {
        ...fallback,
        ...parsed,
        gcal: { ...fallback.gcal, ...(parsed.gcal || {}) },
        fishRoster: { ...DEFAULT_ROSTER, ...(parsed.fishRoster || {}) },
        stats: { ...fallback.stats, ...(parsed.stats || {}) },
      };
      merged.notes = (merged.notes || []).slice(0, MAX_NOTES);
      if (!parsed.aquascapeV4) {
        merged.fishRoster = { ...DEFAULT_ROSTER };
        merged.aquascapeV4 = true;
      }
      if (!parsed.mottoMode && parsed.motto && parsed.motto !== 'Pelan, tapi jalan terus.') {
        merged.mottoMode = 'manual';
      } else if (!parsed.mottoMode) {
        merged.mottoMode = 'stoic';
        merged.motto = '';
        merged.mottoDate = '';
      }
      if (merged.statsDate !== fallback.statsDate) {
        merged.statsDate = fallback.statsDate;
        merged.stats = { ...fallback.stats };
      }
      return merged;
    } catch {
      return fallback;
    }
  }

  const state = loadState();
  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage may be restricted in embedded wallpaper contexts
    }
  };

  // Theme & global motion pause controls
  const btnTheme = $('btn-theme');
  const btnMotion = $('btn-motion');

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    btnTheme.setAttribute('aria-pressed', String(state.theme === 'day'));
  }

  btnTheme.addEventListener('click', () => {
    state.theme = state.theme === 'night' ? 'day' : 'night';
    applyTheme();
    save();
  });

  function renderStats() {
    $('stat-sessions').textContent = state.stats.sessions;
    $('stat-minutes').textContent = state.stats.focusMinutes;
    $('stat-tasks').textContent = state.stats.tasksDone;
    $('stat-feeds').textContent = state.stats.feedsToday;
    $('timer-sessions-label').textContent = `${state.stats.sessions} sesi hari ini`;
  }

  // Modal helpers
  let modalTrigger = null;
  let modalSubmit = null;
  let modalDelete = null;
  let modalStoic = null;

  function openModal(id, trigger) {
    modalTrigger = trigger || document.activeElement;
    const modal = $(id);
    if (!modal) return;
    modal.hidden = false;
    const first = modal.querySelector('textarea, input:not([type="file"]), button');
    if (first) first.focus();
  }

  function closeModal(id) {
    const modal = $(id);
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (modalTrigger && modalTrigger.isConnected) modalTrigger.focus();
    modalTrigger = null;
  }

  function openInputModal({ title, label, value = '', showTime = false, trigger, onSubmit, onDelete, onStoic }) {
    $('input-modal-title').textContent = title;
    $('modal-text-label').textContent = label;
    $('modal-text-field').value = value;
    $('modal-time-field').value = '';
    $('input-time-row').hidden = !showTime;
    $('btn-modal-delete').hidden = !onDelete;
    $('btn-modal-stoic').hidden = !onStoic;
    modalSubmit = onSubmit;
    modalDelete = onDelete || null;
    modalStoic = onStoic || null;
    openModal('modal-input', trigger);
    $('modal-text-field').focus();
  }

  $('input-modal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = $('modal-text-field').value.trim();
    if (!val || !modalSubmit) return;
    modalSubmit(val, $('modal-time-field').value);
    closeModal('modal-input');
  });

  $('btn-modal-delete').addEventListener('click', () => {
    if (modalDelete) modalDelete();
    closeModal('modal-input');
  });

  $('btn-modal-stoic').addEventListener('click', () => {
    closeModal('modal-input');
    if (modalStoic) modalStoic();
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeModal(bd.id);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      MODAL_IDS.forEach(closeModal);
    }
  });

  // To-do clipboard
  function renderTodos() {
    const list = $('todo-list');
    list.innerHTML = '';
    const done = state.todos.filter((t) => t.done).length;
    $('todo-summary').textContent = `${done} dari ${state.todos.length} selesai`;
    $('todo-empty').hidden = state.todos.length > 0;
    $('btn-clear-done').hidden = done === 0;

    for (const item of state.todos) {
      const li = document.createElement('li');
      li.className = `todo-item${item.done ? ' is-done' : ''}`;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = `todo-${item.id}`;
      cb.checked = item.done;
      cb.addEventListener('change', () => {
        item.done = cb.checked;
        state.stats.tasksDone = Math.max(0, state.stats.tasksDone + (item.done ? 1 : -1));
        save();
        renderTodos();
        renderStats();
      });

      const label = document.createElement('label');
      label.htmlFor = cb.id;
      label.textContent = item.text;

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'todo-del';
      del.textContent = 'x';
      del.setAttribute('aria-label', `Hapus tugas ${item.text}`);
      del.addEventListener('click', () => {
        state.todos = state.todos.filter((t) => t.id !== item.id);
        save();
        renderTodos();
      });

      li.append(cb, label, del);
      list.appendChild(li);
    }
  }

  $('todo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('todo-input');
    const text = input.value.trim();
    if (!text) return;
    state.todos.push({ id: Date.now().toString(36), text, done: false });
    input.value = '';
    save();
    renderTodos();
  });

  $('btn-clear-done').addEventListener('click', () => {
    state.todos = state.todos.filter((t) => !t.done);
    save();
    renderTodos();
  });

  // Notes clipped on the rope
  const btnAddNote = $('btn-add-note');

  function renderNotes() {
    const host = $('notes-on-rope');
    host.innerHTML = '';
    const count = state.notes.length;
    $('notes-empty').hidden = count > 0;
    btnAddNote.disabled = count >= MAX_NOTES;
    btnAddNote.title = count >= MAX_NOTES ? 'Tali penuh, hapus satu catatan dulu' : '';

    const slots = ROPE_SLOTS[count] || [];
    state.notes.forEach((note, i) => {
      const t = slots[i];
      const xPct = ((6 + 288 * t) / 300) * 100;
      const yPx = 2 + 6 + 96 * t * (1 - t) - 10;

      const wrap = document.createElement('div');
      wrap.className = 'rope-note';
      wrap.style.left = `${xPct}%`;
      wrap.style.top = `${yPx}px`;
      wrap.style.setProperty('--tilt', `${(i % 2 === 0 ? -1 : 1) * (2 + i)}deg`);

      const pin = document.createElement('span');
      pin.className = 'pin';
      pin.setAttribute('aria-hidden', 'true');

      const paper = document.createElement('div');
      paper.className = `note-paper tone-${note.tone || 'kraft'}`;

      const body = document.createElement('button');
      body.type = 'button';
      body.className = 'note-body';
      body.textContent = note.text;
      body.setAttribute('aria-label', `Ubah catatan: ${note.text}`);
      body.addEventListener('click', () => {
        openInputModal({
          title: 'Ubah catatan',
          label: 'Isi catatan',
          value: note.text,
          trigger: body,
          onSubmit(val) { note.text = val; save(); renderNotes(); },
          onDelete() {
            state.notes = state.notes.filter((n) => n.id !== note.id);
            save();
            renderNotes();
            modalTrigger = btnAddNote;
          },
        });
      });

      paper.appendChild(body);
      wrap.append(pin, paper);
      host.appendChild(wrap);
    });
  }

  btnAddNote.addEventListener('click', () => {
    if (state.notes.length >= MAX_NOTES) return;
    openInputModal({
      title: 'Jepit catatan',
      label: 'Pengingat singkat',
      trigger: btnAddNote,
      onSubmit(val) {
        const used = new Set(state.notes.map((n) => n.tone));
        const tone = NOTE_TONES.find((tn) => !used.has(tn)) || NOTE_TONES[0];
        state.notes.push({ id: Date.now().toString(36), text: val, tone });
        save();
        renderNotes();
      },
    });
  });

  const mottoBtn = $('motto-text');
  let mottoStatus = '';

  function renderMotto() {
    mottoBtn.textContent = '';
    if (mottoStatus) {
      mottoBtn.textContent = mottoStatus;
      return;
    }
    if (!state.motto) {
      mottoBtn.textContent = 'Klik untuk muat quote Stoic atau tulis prinsip.';
      return;
    }
    mottoBtn.append(document.createTextNode(state.motto));
    if (state.mottoAuthor) {
      const span = document.createElement('span');
      span.className = 'motto-author';
      span.textContent = `- ${state.mottoAuthor}`;
      mottoBtn.appendChild(span);
    }
  }

  async function fetchStoicQuote(force = false) {
    if (!force && (state.mottoMode !== 'stoic' || (state.mottoDate === todayKey() && state.motto))) {
      renderMotto();
      return;
    }
    if (!state.motto || force) {
      mottoStatus = 'Memuat quote Stoic...';
      renderMotto();
    }

    try {
      let best = null;
      for (let i = 0; i < 3; i += 1) {
        const resp = await fetch('https://www.stoic-quotes.com/api/quote', { cache: 'no-store' });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        const text = String(data?.text || '').trim();
        const author = String(data?.author || '').trim();
        if (!text) continue;
        if (!best || text.length < best.text.length) best = { text, author };
        if (text.length <= 120) break;
      }
      if (!best) throw new Error('Quote kosong.');
      state.mottoMode = 'stoic';
      state.mottoDate = todayKey();
      state.motto = best.text;
      state.mottoAuthor = best.author;
      mottoStatus = '';
      save();
      renderMotto();
    } catch {
      try {
        const alt = await fetch('https://dummyjson.com/quotes/random', { cache: 'no-store' });
        if (!alt.ok) throw new Error(`HTTP ${alt.status}`);
        const data = await alt.json();
        const text = String(data?.quote || '').trim();
        const author = String(data?.author || '').trim();
        if (!text) throw new Error('Quote kosong.');
        state.mottoMode = 'stoic';
        state.mottoDate = todayKey();
        state.motto = text;
        state.mottoAuthor = author;
        mottoStatus = '';
        save();
        renderMotto();
      } catch {
        mottoStatus = state.motto ? '' : 'Offline: klik untuk muat ulang atau tulis manual.';
        renderMotto();
      }
    }
  }

  mottoBtn.addEventListener('click', () => {
    openInputModal({
      title: 'Prinsip hari ini',
      label: 'Tulis manual atau ambil quote Stoic baru',
      value: state.motto,
      trigger: mottoBtn,
      onSubmit(val) {
        state.mottoMode = 'manual';
        state.motto = val;
        state.mottoAuthor = '';
        mottoStatus = '';
        save();
        renderMotto();
      },
      onStoic() {
        fetchStoicQuote(true);
      },
    });
  });

  // Weather window (2-hour ahead forecast)
  const weatherWin = window.WeatherWindow.createWeatherWindow({
    canvas: $('weather-canvas'),
    plateEl: $('weather-plate'),
    initialPaused: state.motionPaused,
  });

  const setWeatherFeedback = (msg, isErr = false) => {
    const el = $('weather-feedback');
    el.textContent = msg;
    el.className = isErr ? 'feedback is-error' : 'feedback';
  };

  async function refreshWeather() {
    if (!state.weatherLoc) {
      weatherWin.showEmpty();
      return;
    }
    const { city, lat, lon } = state.weatherLoc;
    if (state.weatherCache && state.weatherCache.forecast) {
      weatherWin.applyForecast(state.weatherCache.forecast, state.weatherCache.city || city);
    } else {
      weatherWin.showLoading(city);
    }
    try {
      const forecast = await window.WeatherWindow.fetchTwoHourForecast(lat, lon);
      state.weatherCache = { city, forecast };
      save();
      weatherWin.applyForecast(forecast, city);
    } catch {
      if (state.weatherCache && state.weatherCache.forecast) {
        weatherWin.applyForecast(state.weatherCache.forecast, state.weatherCache.city || city);
      } else {
        weatherWin.showError('gagal memuat cuaca - klik jendela');
      }
    }
  }

  $('weather-window').addEventListener('click', (e) => {
    $('weather-city').value = state.weatherLoc?.city || '';
    setWeatherFeedback('');
    openModal('modal-weather', e.currentTarget);
  });

  $('weather-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = $('weather-city').value.trim();
    if (!q) {
      setWeatherFeedback('Masukkan nama kota terlebih dahulu.', true);
      return;
    }
    setWeatherFeedback('Mencari lokasi dan cuaca 2 jam ke depan...');
    try {
      const loc = await window.WeatherWindow.geocodeCity(q);
      const forecast = await window.WeatherWindow.fetchTwoHourForecast(loc.lat, loc.lon);
      state.weatherLoc = loc;
      state.weatherCache = { city: loc.city, forecast };
      save();
      weatherWin.applyForecast(forecast, loc.city);
      setWeatherFeedback(`Tersimpan: ${loc.city} (${forecast.label}, ${forecast.temp}°C).`);
      closeModal('modal-weather');
    } catch (err) {
      setWeatherFeedback(err.message || 'Gagal mengambil cuaca.', true);
    }
  });

  $('btn-weather-geo').addEventListener('click', () => {
    if (!navigator.geolocation) {
      setWeatherFeedback('Geolokasi tidak didukung di browser ini.', true);
      return;
    }
    setWeatherFeedback('Meminta izin lokasi...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = {
            city: 'Lokasi saya',
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          };
          const forecast = await window.WeatherWindow.fetchTwoHourForecast(loc.lat, loc.lon);
          state.weatherLoc = loc;
          save();
          weatherWin.applyForecast(forecast, loc.city);
          closeModal('modal-weather');
        } catch (err) {
          setWeatherFeedback(err.message || 'Gagal mengambil prakiraan.', true);
        }
      },
      () => {
        setWeatherFeedback('Izin lokasi ditolak. Ketik nama kota saja.', true);
      },
      { timeout: 8000 }
    );
  });

  // Calendar and Google Calendar sync
  let viewYear = new Date().getFullYear();
  let viewMonth = new Date().getMonth();
  let selectedKey = todayKey();
  let sync = { loading: false, error: '' };

  const eventsFor = (key) => [...state.googleEvents, ...state.localEvents]
    .filter((ev) => ev.dateKey === key)
    .sort((a, b) => a.time.localeCompare(b.time));

  function renderCalendar() {
    $('cal-heading').textContent = `${MONTHS_ID[viewMonth]} ${viewYear}`;
    const grid = $('cal-days');
    grid.innerHTML = '';
    const offset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
    const today = todayKey();

    for (let i = 0; i < 42; i += 1) {
      const d = new Date(viewYear, viewMonth, 1 - offset + i);
      const key = window.DeskIcs.toDateKey(d);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      if (d.getMonth() !== viewMonth) btn.classList.add('is-outside');
      if (key === today) btn.classList.add('is-today');
      if (key === selectedKey) btn.classList.add('is-selected');
      if (eventsFor(key).length) btn.classList.add('has-events');
      btn.textContent = d.getDate();
      btn.setAttribute('aria-label', `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`);
      btn.addEventListener('click', () => {
        selectedKey = key;
        renderCalendar();
        renderAgenda();
      });
      grid.appendChild(btn);
    }

    $('gcal-status-text').textContent = state.gcal.mode !== 'none' && state.gcal.lastSync
      ? `Google sync ${state.gcal.lastSync}`
      : 'Lokal';
  }

  function renderAgenda() {
    $('agenda-date-label').textContent = selectedKey === todayKey() ? 'agenda hari ini' : `agenda ${selectedKey}`;
    const list = $('agenda-list');
    const stateEl = $('agenda-state');
    list.innerHTML = '';
    stateEl.className = 'agenda-state';

    if (sync.loading) {
      stateEl.textContent = 'Menarik jadwal dari Google Calendar...';
      return;
    }

    const items = eventsFor(selectedKey);
    if (sync.error) {
      stateEl.textContent = sync.error;
      stateEl.classList.add('is-error');
    } else {
      stateEl.textContent = items.length ? '' : 'Kosong. Tambah agenda atau sync Google Calendar.';
    }

    for (const ev of items) {
      const li = document.createElement('li');
      li.className = 'agenda-item';
      const time = document.createElement('span');
      time.className = 'agenda-time';
      time.textContent = ev.time === 'Seharian' ? 'all' : ev.time;
      const title = document.createElement('span');
      title.className = 'agenda-title';
      title.textContent = ev.title;
      title.title = ev.title;
      li.append(time, title);

      if (ev.source === 'local') {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'todo-del';
        del.textContent = 'x';
        del.setAttribute('aria-label', `Hapus agenda ${ev.title}`);
        del.addEventListener('click', () => {
          state.localEvents = state.localEvents.filter((x) => x.id !== ev.id);
          save();
          renderCalendar();
          renderAgenda();
        });
        li.appendChild(del);
      } else {
        const tag = document.createElement('span');
        tag.className = 'agenda-tag';
        tag.textContent = 'GCal';
        li.appendChild(tag);
      }
      list.appendChild(li);
    }
  }

  $('cal-prev').addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
    renderCalendar();
  });
  $('cal-next').addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
    renderCalendar();
  });

  $('btn-add-agenda').addEventListener('click', (e) => {
    openInputModal({
      title: `Agenda ${selectedKey}`,
      label: 'Nama kegiatan',
      showTime: true,
      trigger: e.currentTarget,
      onSubmit(val, time) {
        state.localEvents.push({
          id: Date.now().toString(36),
          dateKey: selectedKey,
          time: time || 'Seharian',
          title: val,
          source: 'local',
        });
        save();
        renderCalendar();
        renderAgenda();
      },
    });
  });

  const gcalFeedback = (msg, isError = false) => {
    const el = $('gcal-modal-feedback');
    el.textContent = msg;
    el.className = isError ? 'feedback is-error' : 'feedback';
  };

  const syncWindow = () => ({
    start: new Date(viewYear, viewMonth - 1, 1),
    end: new Date(viewYear, viewMonth + 2, 0, 23, 59, 59),
  });

  function applySynced(events, patch) {
    state.googleEvents = events;
    state.gcal = { ...state.gcal, ...patch, lastSync: hhmm(new Date()) };
    sync = { loading: false, error: '' };
    save();
    renderCalendar();
    renderAgenda();
  }

  const isLocalServer = () => location.hostname === '127.0.0.1' || location.hostname === 'localhost';

  async function syncIcal(url) {
    if (!isLocalServer()) {
      gcalFeedback('Sync link iCal butuh server lokal (start-wallpaper.bat). Di sini gunakan API Key atau Import File .ics.', true);
      return;
    }
    sync = { loading: true, error: '' };
    gcalFeedback('Mengambil jadwal...');
    renderAgenda();
    try {
      const resp = await fetch(`/api/gcal?url=${encodeURIComponent(url)}`);
      if (!resp.ok) throw new Error((await resp.text()) || `HTTP ${resp.status}`);
      const { start, end } = syncWindow();
      applySynced(window.DeskIcs.parseIcsEvents(await resp.text(), start, end), { mode: 'ical', icalUrl: url });
      gcalFeedback(`${state.googleEvents.length} jadwal tersinkron.`);
    } catch (err) {
      sync = { loading: false, error: `Sync gagal: ${err.message}` };
      renderAgenda();
      gcalFeedback(`Sync gagal: ${err.message}`, true);
    }
  }

  async function syncApi(calendarId, apiKey) {
    sync = { loading: true, error: '' };
    gcalFeedback('Mengambil jadwal...');
    renderAgenda();
    try {
      const { start, end } = syncWindow();
      const url = new URL(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`);
      url.searchParams.set('key', apiKey);
      url.searchParams.set('singleEvents', 'true');
      url.searchParams.set('orderBy', 'startTime');
      url.searchParams.set('timeMin', start.toISOString());
      url.searchParams.set('timeMax', end.toISOString());
      url.searchParams.set('maxResults', '250');
      const resp = await fetch(url);
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data?.error?.message || `HTTP ${resp.status}`);
      }
      const data = await resp.json();
      applySynced(window.DeskIcs.mapGoogleApiEvents(data.items), { mode: 'api', calendarId, apiKey });
      gcalFeedback(`${state.googleEvents.length} jadwal tersinkron.`);
    } catch (err) {
      sync = { loading: false, error: `Sync gagal: ${err.message}` };
      renderAgenda();
      gcalFeedback(`Sync gagal: ${err.message}`, true);
    }
  }

  $('btn-open-gcal').addEventListener('click', (e) => {
    $('gcal-ical-url').value = state.gcal.icalUrl || '';
    $('gcal-cal-id').value = state.gcal.calendarId || '';
    $('gcal-api-key').value = state.gcal.apiKey || '';
    gcalFeedback(state.gcal.lastSync ? `Terakhir sync ${state.gcal.lastSync}.` : '');
    openModal('modal-gcal', e.currentTarget);
  });

  $('gcal-ical-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const url = $('gcal-ical-url').value.trim();
    if (!url) { gcalFeedback('Tempel link .ics dulu.', true); return; }
    syncIcal(url);
  });

  $('gcal-api-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('gcal-cal-id').value.trim();
    const key = $('gcal-api-key').value.trim();
    if (!id || !key) { gcalFeedback('Isi Calendar ID dan API key.', true); return; }
    syncApi(id, key);
  });

  $('gcal-file-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { start, end } = syncWindow();
      applySynced(window.DeskIcs.parseIcsEvents(await file.text(), start, end), { mode: 'file' });
      gcalFeedback(`${state.googleEvents.length} jadwal diimport dari ${file.name}.`);
    } catch {
      gcalFeedback('File .ics tidak bisa dibaca.', true);
    }
  });

  $('btn-clear-gcal').addEventListener('click', () => {
    state.googleEvents = [];
    state.gcal = { mode: 'none', icalUrl: '', calendarId: '', apiKey: '', lastSync: '' };
    $('gcal-ical-url').value = '';
    $('gcal-cal-id').value = '';
    $('gcal-api-key').value = '';
    sync = { loading: false, error: '' };
    save();
    renderCalendar();
    renderAgenda();
    gcalFeedback('Sync diputus.');
  });

  // Focus timer
  const radio = document.querySelector('.radio');
  const toggleBtn = $('timer-toggle');
  const modeBtns = document.querySelectorAll('.mode-btn');
  let mode = 'focus';
  let remaining = TIMER_MODES.focus.minutes * 60;
  let ticker = 0;

  function renderTimer() {
    $('timer-display').textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
    $('timer-mode-label').textContent = TIMER_MODES[mode].label;
    radio.classList.toggle('is-running', Boolean(ticker));
    toggleBtn.setAttribute('aria-label', ticker ? 'Jeda timer' : 'Mulai timer');
  }

  function stopTimer() {
    clearInterval(ticker);
    ticker = 0;
    renderTimer();
  }

  function completeSession() {
    stopTimer();
    if (mode === 'focus') {
      state.stats.sessions += 1;
      state.stats.focusMinutes += TIMER_MODES.focus.minutes;
      save();
      renderStats();
    }
    remaining = TIMER_MODES[mode].minutes * 60;
    renderTimer();
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTimer();
      mode = btn.dataset.mode;
      remaining = TIMER_MODES[mode].minutes * 60;
      modeBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      renderTimer();
    });
  });

  toggleBtn.addEventListener('click', () => {
    if (ticker) { stopTimer(); return; }
    ticker = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) completeSession();
      else renderTimer();
    }, 1000);
    renderTimer();
  });

  $('timer-reset').addEventListener('click', () => {
    stopTimer();
    remaining = TIMER_MODES[mode].minutes * 60;
    renderTimer();
  });
  $('timer-skip').addEventListener('click', completeSession);

  // Smooth Aquarium & Fish Picker
  const tankCanvas = $('aquarium-canvas');
  const tankUnit = document.querySelector('.tank-unit');
  const btnTankLamp = $('btn-tank-lamp');
  const aquarium = window.AquariumEngine.createAquarium({
    canvas: tankCanvas,
    roster: state.fishRoster,
    paused: state.motionPaused,
    lampOn: state.tankLampOn,
    onFeed() {
      state.stats.feedsToday += 1;
      save();
      renderStats();
    },
  });

  function applyTankLamp() {
    const on = Boolean(state.tankLampOn);
    tankUnit.classList.toggle('lamp-off', !on);
    btnTankLamp.setAttribute('aria-pressed', String(on));
    btnTankLamp.setAttribute('aria-label', on ? 'Matikan lampu akuarium' : 'Nyalakan lampu akuarium');
    aquarium.setLamp(on);
  }

  btnTankLamp.addEventListener('click', () => {
    state.tankLampOn = !state.tankLampOn;
    applyTankLamp();
    save();
  });

  const relPos = (e) => {
    const r = tankCanvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };

  tankCanvas.addEventListener('click', (e) => aquarium.dropFood(...relPos(e)));
  tankCanvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      aquarium.dropFood(0.5, 0.14);
    }
  });
  tankCanvas.addEventListener('pointermove', (e) => aquarium.setPointer(...relPos(e)));
  tankCanvas.addEventListener('pointerleave', () => aquarium.clearPointer());

  function totalFishCount() {
    return Object.values(state.fishRoster).reduce((acc, n) => acc + (Number(n) || 0), 0);
  }

  function renderFishModal() {
    const list = $('fish-list');
    list.innerHTML = '';
    const total = totalFishCount();

    for (const spec of window.AquariumEngine.SPECIES) {
      const count = Number(state.fishRoster[spec.id]) || 0;
      const li = document.createElement('li');
      li.className = 'fish-row';

      const prev = document.createElement('canvas');
      prev.width = 72;
      prev.height = 36;
      window.AquariumEngine.drawFishPreview(prev, spec.id);

      const info = document.createElement('div');
      const nm = document.createElement('div');
      nm.className = 'fish-name';
      nm.textContent = spec.name;
      const ds = document.createElement('div');
      ds.className = 'fish-desc';
      ds.textContent = spec.desc;
      info.append(nm, ds);

      const stepper = document.createElement('div');
      stepper.className = 'stepper';

      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'px-btn btn-icon';
      minus.textContent = '-';
      minus.disabled = count <= 0;
      minus.setAttribute('aria-label', `Kurangi ${spec.name}`);
      minus.addEventListener('click', () => {
        state.fishRoster[spec.id] = Math.max(0, count - 1);
        aquarium.setRoster(state.fishRoster);
        save();
        renderFishModal();
      });

      const out = document.createElement('output');
      out.textContent = String(count);

      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'px-btn btn-icon';
      plus.textContent = '+';
      plus.disabled = count >= 10 || total >= MAX_TOTAL_FISH;
      plus.setAttribute('aria-label', `Tambah ${spec.name}`);
      plus.addEventListener('click', () => {
        if (totalFishCount() >= MAX_TOTAL_FISH) return;
        state.fishRoster[spec.id] = Math.min(10, count + 1);
        aquarium.setRoster(state.fishRoster);
        save();
        renderFishModal();
      });

      stepper.append(minus, out, plus);
      li.append(prev, info, stepper);
      list.appendChild(li);
    }

    $('fish-count').textContent = total === 0
      ? 'Akuarium kosong. Tambah minimal 1 ikan.'
      : `${total} / ${MAX_TOTAL_FISH} ekor berenang di akuarium`;
  }

  $('btn-fish-picker').addEventListener('click', (e) => {
    renderFishModal();
    openModal('modal-fish', e.currentTarget);
  });

  // Pegboard Stickers
  const stickerFeedback = (msg, isErr = false) => {
    const el = $('sticker-feedback');
    el.textContent = msg;
    el.className = isErr ? 'feedback is-error' : 'feedback';
  };

  const stickerBoard = window.StickerBoard.createStickerBoard({
    initialStickers: state.stickers,
    libraryEl: $('sticker-library'),
    onChange(nextItems) {
      state.stickers = nextItems;
      save();
    },
  });

  stickerBoard.renderLibrary((name) => {
    stickerFeedback(`Stiker "${name}" ditempel ke pegboard.`);
  });

  $('btn-open-stickers').addEventListener('click', (e) => {
    stickerFeedback('');
    openModal('modal-stickers', e.currentTarget);
  });

  $('sticker-upload').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await stickerBoard.addCustomFile(file);
      stickerFeedback(`Gambar "${file.name}" ditempel ke pegboard.`);
      e.target.value = '';
    } catch (err) {
      stickerFeedback(err.message || 'Gagal memuat gambar.', true);
    }
  });

  // Global animation pause (aquarium + weather window)
  function applyMotionState() {
    btnMotion.setAttribute('aria-pressed', String(state.motionPaused));
    btnMotion.setAttribute('aria-label', state.motionPaused ? 'Lanjutkan semua animasi' : 'Jeda semua animasi');
    aquarium.setPaused(state.motionPaused);
    weatherWin.setPaused(state.motionPaused);
  }

  btnMotion.addEventListener('click', () => {
    state.motionPaused = !state.motionPaused;
    save();
    applyMotionState();
  });

  // Boot
  applyTheme();
  renderTodos();
  renderNotes();
  renderMotto();
  fetchStoicQuote(false);
  renderStats();
  renderCalendar();
  renderAgenda();
  renderTimer();
  stickerBoard.render();
  applyTankLamp();
  applyMotionState();
  aquarium.start();
  weatherWin.start();
  refreshWeather();

  setInterval(refreshWeather, 30 * 60 * 1000);

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || isLocalServer())) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const REFRESH_MS = 15 * 60 * 1000;
  if (state.gcal.mode === 'ical' && state.gcal.icalUrl && isLocalServer()) {
    syncIcal(state.gcal.icalUrl);
    setInterval(() => syncIcal(state.gcal.icalUrl), REFRESH_MS);
  } else if (state.gcal.mode === 'api' && state.gcal.calendarId && state.gcal.apiKey) {
    syncApi(state.gcal.calendarId, state.gcal.apiKey);
    setInterval(() => syncApi(state.gcal.calendarId, state.gcal.apiKey), REFRESH_MS);
  }
})();
