(() => {
  const BUILTIN_STICKERS = [
    {
      id: 'spidey',
      name: 'Spidey Mask',
      w: 62,
      h: 72,
      svg: `<svg viewBox="0 0 64 74" width="62" height="72" aria-hidden="true">
        <path d="M32 4C15 4 7 18 8 36c1 17 12 33 24 35 12-2 23-18 24-35C57 18 49 4 32 4z" fill="#c91f28" stroke="#151515" stroke-width="2.5"/>
        <g stroke="#151515" stroke-width="1.2" fill="none" opacity="0.78">
          <path d="M32 4v67M10 28c14 4 30 4 44 0M11 44c13 5 29 5 42 0M17 14c9 5 21 5 30 0"/>
          <path d="M32 36L12 15M32 36L52 15M32 36L14 57M32 36L50 57"/>
        </g>
        <path d="M13 28c1-8 10-9 16-2-2 9-14 11-16 2z" fill="#f7f7f5" stroke="#121212" stroke-width="3.2"/>
        <path d="M51 28c-1-8-10-9-16-2 2 9 14 11 16 2z" fill="#f7f7f5" stroke="#121212" stroke-width="3.2"/>
      </svg>`,
    },
    {
      id: 'spider-crest',
      name: 'Spider Crest',
      w: 58,
      h: 62,
      svg: `<svg viewBox="0 0 60 64" width="58" height="62" aria-hidden="true">
        <polygon points="30,3 55,18 55,46 30,61 5,46 5,18" fill="#181a1c" stroke="#c91f28" stroke-width="3"/>
        <ellipse cx="30" cy="26" rx="4.5" ry="5.5" fill="#c91f28"/>
        <ellipse cx="30" cy="38" rx="6.5" ry="9" fill="#c91f28"/>
        <g stroke="#c91f28" stroke-width="2.4" fill="none" stroke-linecap="round">
          <path d="M26 26L15 14L13 24"/><path d="M34 26L45 14L47 24"/>
          <path d="M25 30L11 28L10 38"/><path d="M35 30L49 28L50 38"/>
          <path d="M25 35L13 44L15 53"/><path d="M35 35L47 44L45 53"/>
        </g>
      </svg>`,
    },
    {
      id: 'vinyl-lp',
      name: 'Rock Vinyl',
      w: 66,
      h: 66,
      svg: `<svg viewBox="0 0 68 68" width="66" height="66" aria-hidden="true">
        <circle cx="34" cy="34" r="30" fill="#161719"/>
        <circle cx="34" cy="34" r="25" fill="none" stroke="#2c3035" stroke-width="1.2"/>
        <circle cx="34" cy="34" r="19" fill="none" stroke="#2c3035" stroke-width="1.2"/>
        <circle cx="34" cy="34" r="11.5" fill="#d43527"/>
        <path d="M35 25l-5 8h4l-2 9 7-10h-4z" fill="#f5d156"/>
        <circle cx="34" cy="34" r="2.2" fill="#161719"/>
      </svg>`,
    },
    {
      id: 'guitar-pick',
      name: 'Band Pick',
      w: 60,
      h: 66,
      svg: `<svg viewBox="0 0 62 68" width="60" height="66" aria-hidden="true">
        <path d="M31 5C14 5 6 16 9 32c3 15 16 29 22 31 6-2 19-16 22-31 3-16-5-27-22-27z" fill="#1b1c1f" stroke="#e0a938" stroke-width="2.8"/>
        <path d="M21 21h20l-3 5H24z" fill="#d43527"/>
        <text x="31" y="38" text-anchor="middle" fill="#f3ede0" font-family="monospace" font-weight="700" font-size="11">ROCK</text>
        <path d="M23 44h16" stroke="#e0a938" stroke-width="2"/>
      </svg>`,
    },
    {
      id: 'mixtape',
      name: 'Mixtape 90',
      w: 76,
      h: 50,
      svg: `<svg viewBox="0 0 78 52" width="76" height="50" aria-hidden="true">
        <rect x="3" y="4" width="72" height="44" rx="4" fill="#232629" stroke="#111" stroke-width="2"/>
        <rect x="9" y="9" width="60" height="24" rx="2" fill="#e6d6ad"/>
        <rect x="9" y="14" width="60" height="5" fill="#c94926"/>
        <rect x="17" y="21" width="44" height="10" rx="5" fill="#232629"/>
        <circle cx="26" cy="26" r="3.6" fill="#e6d6ad"/>
        <circle cx="52" cy="26" r="3.6" fill="#e6d6ad"/>
        <polygon points="18,48 24,38 54,38 60,48" fill="#363b40"/>
      </svg>`,
    },
    {
      id: 'amp',
      name: 'Guitar Amp',
      w: 72,
      h: 54,
      svg: `<svg viewBox="0 0 74 56" width="72" height="54" aria-hidden="true">
        <rect x="4" y="6" width="66" height="44" rx="3" fill="#1a1b1c" stroke="#3c3f42" stroke-width="2.5"/>
        <rect x="9" y="11" width="56" height="10" fill="#c79b3b"/>
        <g fill="#1a1b1c">
          <circle cx="16" cy="16" r="2.2"/><circle cx="24" cy="16" r="2.2"/><circle cx="32" cy="16" r="2.2"/><circle cx="40" cy="16" r="2.2"/>
        </g>
        <rect x="54" y="14" width="6" height="4" fill="#d92b2b"/>
        <rect x="9" y="24" width="56" height="21" fill="#2b2d30"/>
        <path d="M22 36c5-5 11-5 17-2 5 2 9 1 13-3" stroke="#e8e2d2" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'f1-crest',
      name: 'Grand Prix',
      w: 68,
      h: 54,
      svg: `<svg viewBox="0 0 70 56" width="68" height="54" aria-hidden="true">
        <path d="M6 12h58l-8 34H14z" fill="#c8102e" stroke="#161616" stroke-width="2.5"/>
        <g fill="#f5f5f5">
          <rect x="11" y="16" width="6" height="6"/><rect x="23" y="16" width="6" height="6"/>
          <rect x="17" y="22" width="6" height="6"/><rect x="29" y="22" width="6" height="6"/>
        </g>
        <text x="47" y="37" text-anchor="middle" fill="#f7f4eb" font-family="monospace" font-weight="700" font-size="18">01</text>
      </svg>`,
    },
    {
      id: 'mecha-v',
      name: 'EF Mecha',
      w: 62,
      h: 62,
      svg: `<svg viewBox="0 0 64 64" width="62" height="62" aria-hidden="true">
        <path d="M32 4l24 10v18c0 14-10 24-24 28C18 56 8 46 8 32V14z" fill="#234899" stroke="#e8edf5" stroke-width="2.5"/>
        <path d="M16 20l16 14 16-14-4 18-12 10-12-10z" fill="#f2c200"/>
        <polygon points="32,14 35,25 32,31 29,25" fill="#d6262e"/>
      </svg>`,
    },
  ];

  const BUILTIN_MAP = Object.fromEntries(BUILTIN_STICKERS.map((s) => [s.id, s]));

  const DEFAULT_PLACED = [
    { uid: 'st-1', kind: 'spidey', zone: 'board', x: 2, y: 66, rot: -7 },
    { uid: 'st-2', kind: 'vinyl-lp', zone: 'board', x: 11, y: 76, rot: 8 },
    { uid: 'st-3', kind: 'mixtape', zone: 'board', x: 3, y: 80, rot: -5 },
    { uid: 'st-4', kind: 'guitar-pick', zone: 'board', x: 20, y: 62, rot: 6 },
    { uid: 'st-5', kind: 'amp', zone: 'board', x: 89, y: 40, rot: -4 },
    { uid: 'st-6', kind: 'f1-crest', zone: 'board', x: 14, y: 88, rot: 5 },
    { uid: 'st-7', kind: 'spider-crest', zone: 'board', x: 20, y: 78, rot: -6 },
  ];

  // Earlier versions stored stickers per column zone; fold them onto the single board layer.
  const LEGACY_ZONE_X = { left: [0, 22], center: [24, 30], right: [56, 40] };
  function migrateLegacy(items) {
    return items.map((s) => {
      if (s.zone === 'board') return s;
      const [offset, span] = LEGACY_ZONE_X[s.zone] || LEGACY_ZONE_X.left;
      return { ...s, zone: 'board', x: offset + (s.x / 100) * span, y: 66 + (s.y / 100) * 26 };
    });
  }

  function resizeImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
        img.onload = () => {
          const maxSide = 96;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.max(24, Math.round(img.width * scale));
          const h = Math.max(24, Math.round(img.height * scale));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve({ dataUrl: c.toDataURL('image/webp', 0.86), w, h });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function createStickerBoard({ initialStickers, libraryEl, onChange }) {
    let items = Array.isArray(initialStickers)
      ? migrateLegacy(initialStickers)
      : DEFAULT_PLACED.map((s) => ({ ...s }));
    let selectedUid = null;

    const zones = {};
    document.querySelectorAll('[data-sticker-zone]').forEach((el) => {
      zones[el.dataset.stickerZone] = el;
    });

    function commit() {
      if (onChange) onChange(items);
    }

    function select(uid) {
      selectedUid = selectedUid === uid ? null : uid;
      render();
    }

    function removeSticker(uid) {
      items = items.filter((s) => s.uid !== uid);
      if (selectedUid === uid) selectedUid = null;
      commit();
      render();
    }

    function addBuiltin(kind) {
      const rot = ((items.length % 5) - 2) * 4;
      items.push({
        uid: `st-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        kind,
        zone: 'board',
        x: 2 + ((items.length * 7) % 16),
        y: 64 + ((items.length * 9) % 26),
        rot,
      });
      commit();
      render();
    }

    async function addCustomFile(file) {
      const { dataUrl, w, h } = await resizeImageFile(file);
      items.push({
        uid: `st-${Date.now().toString(36)}`,
        kind: 'custom',
        label: file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Stiker',
        src: dataUrl,
        w,
        h,
        zone: 'board',
        x: 30,
        y: 88,
        rot: -3,
      });
      commit();
      render();
    }

    function renderLibrary(onPicked) {
      if (!libraryEl) return;
      libraryEl.innerHTML = '';
      for (const spec of BUILTIN_STICKERS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lib-item';
        btn.innerHTML = `${spec.svg}<span>${spec.name}</span>`;
        btn.addEventListener('click', () => {
          addBuiltin(spec.id);
          if (onPicked) onPicked(spec.name);
        });
        libraryEl.appendChild(btn);
      }
    }

    function attachDrag(wrap, btn, item, zoneEl) {
      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let origX = 0;
      let origY = 0;

      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        origX = item.x;
        origY = item.y;
        btn.setPointerCapture(e.pointerId);
      });

      btn.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 4) {
          moved = true;
          wrap.classList.add('is-dragging');
        }
        if (!moved) return;
        const rect = zoneEl.getBoundingClientRect();
        const wPct = ((wrap.offsetWidth || 64) / Math.max(1, rect.width)) * 100;
        const hPct = ((wrap.offsetHeight || 64) / Math.max(1, rect.height)) * 100;
        item.x = Math.max(0, Math.min(Math.max(4, 98 - wPct), origX + (dx / Math.max(1, rect.width)) * 100));
        item.y = Math.max(0, Math.min(Math.max(4, 96 - hPct), origY + (dy / Math.max(1, rect.height)) * 100));
        wrap.style.left = `${item.x.toFixed(1)}%`;
        wrap.style.top = `${item.y.toFixed(1)}%`;
      });

      const finish = () => {
        if (!dragging) return;
        dragging = false;
        wrap.classList.remove('is-dragging');
        if (moved) commit();
      };

      btn.addEventListener('pointerup', finish);
      btn.addEventListener('pointercancel', finish);

      btn.addEventListener('click', () => {
        if (moved) {
          moved = false;
          return;
        }
        select(item.uid);
      });

      btn.addEventListener('keydown', (e) => {
        const step = 4;
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          removeSticker(item.uid);
          return;
        }
        if (e.key === 'ArrowLeft') { e.preventDefault(); item.x = Math.max(0, item.x - step); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); item.x = Math.min(96, item.x + step); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); item.y = Math.max(0, item.y - step); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); item.y = Math.min(94, item.y + step); }
        else return;
        commit();
        render();
        const ref = document.querySelector(`[data-sticker-uid="${item.uid}"]`);
        if (ref) ref.focus();
      });
    }

    function render() {
      Object.values(zones).forEach((z) => { z.innerHTML = ''; });

      for (const item of items) {
        const zoneEl = zones.board || zones[item.zone];
        if (!zoneEl) continue;

        const wrap = document.createElement('div');
        wrap.className = `sticker-wrap${selectedUid === item.uid ? ' is-selected' : ''}`;
        wrap.style.left = `${item.x}%`;
        wrap.style.top = `${item.y}%`;
        wrap.style.setProperty('--rot', `${item.rot || 0}deg`);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sticker';
        btn.dataset.stickerUid = item.uid;

        if (item.kind === 'custom' && item.src) {
          const img = document.createElement('img');
          img.src = item.src;
          img.width = item.w || 72;
          img.height = item.h || 72;
          img.alt = `Stiker ${item.label || 'kustom'}`;
          btn.appendChild(img);
          btn.setAttribute('aria-label', `Stiker ${item.label || 'kustom'}. Klik untuk opsi hapus, geser untuk pindah.`);
        } else {
          const spec = BUILTIN_MAP[item.kind] || BUILTIN_STICKERS[0];
          btn.innerHTML = spec.svg;
          btn.setAttribute('aria-label', `Stiker ${spec.name}. Klik untuk opsi hapus, geser untuk pindah.`);
        }

        attachDrag(wrap, btn, item, zoneEl);
        wrap.appendChild(btn);

        if (selectedUid === item.uid) {
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'sticker-del';
          del.textContent = 'x';
          del.setAttribute('aria-label', 'Hapus stiker ini');
          del.addEventListener('click', (e) => {
            e.stopPropagation();
            removeSticker(item.uid);
          });
          wrap.appendChild(del);
        }

        zoneEl.appendChild(wrap);
      }
    }

    document.addEventListener('click', (e) => {
      if (selectedUid && !e.target.closest('.sticker-wrap')) {
        selectedUid = null;
        render();
      }
    });

    return {
      render,
      renderLibrary,
      addCustomFile,
      getItems: () => items,
    };
  }

  window.StickerBoard = {
    DEFAULT_PLACED,
    createStickerBoard,
  };
})();
