(() => {
  const W = 200;
  const H = 140;
  const FRAME_MS = 1000 / 20;

  // WMO weather code to visual category + Indonesian label + priority
  function classifyWmo(code) {
    const c = Number(code);
    if (c >= 95) return { kind: 'storm', label: 'badai petir', rank: 6 };
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) {
      return { kind: 'rain', label: c === 61 || c === 80 ? 'hujan ringan' : 'hujan', rank: 5 };
    }
    if (c >= 51 && c <= 57) return { kind: 'drizzle', label: 'gerimis', rank: 4 };
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { kind: 'rain', label: 'hujan dingin', rank: 4 };
    if (c === 45 || c === 48) return { kind: 'fog', label: 'berkabut', rank: 3 };
    if (c === 3) return { kind: 'cloudy', label: 'mendung', rank: 2 };
    if (c === 1 || c === 2) return { kind: 'partly', label: 'berawan', rank: 1 };
    return { kind: 'clear', label: 'cerah', rank: 0 };
  }

  const isLocalServer = () => location.hostname === '127.0.0.1' || location.hostname === 'localhost';

  async function geocodeCity(query) {
    let resp;
    if (isLocalServer()) {
      resp = await fetch(`/api/weather?city=${encodeURIComponent(query)}`);
    } else {
      const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
      url.searchParams.set('name', query);
      url.searchParams.set('count', '1');
      url.searchParams.set('language', 'id');
      url.searchParams.set('format', 'json');
      resp = await fetch(url);
    }
    if (!resp.ok) throw new Error((await resp.text()) || `HTTP ${resp.status}`);
    const data = await resp.json();
    const hit = data?.results?.[0];
    if (!hit) throw new Error('Kota tidak ditemukan.');
    return {
      city: hit.name,
      lat: hit.latitude,
      lon: hit.longitude,
    };
  }

  async function fetchTwoHourForecast(lat, lon) {
    let resp;
    if (isLocalServer()) {
      resp = await fetch(`/api/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);
    } else {
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set('latitude', String(lat));
      url.searchParams.set('longitude', String(lon));
      url.searchParams.set('hourly', 'temperature_2m,weather_code,is_day');
      url.searchParams.set('timezone', 'auto');
      url.searchParams.set('forecast_days', '2');
      resp = await fetch(url);
    }
    if (!resp.ok) throw new Error((await resp.text()) || `HTTP ${resp.status}`);
    const data = await resp.json();
    const times = data?.hourly?.time || [];
    const temps = data?.hourly?.temperature_2m || [];
    const codes = data?.hourly?.weather_code || [];
    const days = data?.hourly?.is_day || [];
    if (!times.length) throw new Error('Data prakiraan kosong.');

    const nowMs = Date.now();
    let baseIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < times.length; i += 1) {
      const diff = Math.abs(new Date(times[i]).getTime() - nowMs);
      if (diff < bestDiff) {
        bestDiff = diff;
        baseIdx = i;
      }
    }

    // Evaluate +1h and +2h window, picking the worst condition so upcoming rain shows clearly
    const i1 = Math.min(times.length - 1, baseIdx + 1);
    const i2 = Math.min(times.length - 1, baseIdx + 2);
    const c1 = classifyWmo(codes[i1]);
    const c2 = classifyWmo(codes[i2]);
    const chosen = c2.rank >= c1.rank ? c2 : c1;
    const temp = Math.round(Number(temps[i2] ?? temps[i1] ?? 0));
    const isDay = Boolean(days[i2] ?? days[i1] ?? 1);

    return {
      kind: chosen.kind,
      label: chosen.label,
      temp,
      isDay,
    };
  }

  function createWeatherWindow({ canvas, plateEl, initialPaused = false }) {
    const ctx = canvas.getContext('2d');
    let paused = Boolean(initialPaused);
    let tick = 0;
    let flash = 0;

    const scene = {
      kind: 'partly',
      isDay: new Date().getHours() >= 6 && new Date().getHours() < 18,
    };

    const clouds = [
      { x: 26, y: 34, s: 0.95, v: 0.14 },
      { x: 118, y: 26, s: 1.15, v: 0.1 },
      { x: 168, y: 48, s: 0.8, v: 0.17 },
    ];

    const drops = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 37) % W,
      y: (i * 29) % H,
      len: 7 + (i % 5) * 2,
      sp: 3.4 + (i % 3) * 0.8,
    }));

    const stars = [
      [24, 20], [58, 14], [92, 28], [134, 16], [176, 24], [150, 44], [40, 46],
    ];

    function drawCloud(cx, cy, scale, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, 13 * scale, 0, Math.PI * 2);
      ctx.arc(cx + 13 * scale, cy - 4 * scale, 15 * scale, 0, Math.PI * 2);
      ctx.arc(cx + 28 * scale, cy + 1 * scale, 11 * scale, 0, Math.PI * 2);
      ctx.arc(cx - 11 * scale, cy + 3 * scale, 10 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    function render() {
      const { kind, isDay } = scene;
      const wet = kind === 'rain' || kind === 'drizzle' || kind === 'storm';
      const overcast = wet || kind === 'cloudy' || kind === 'fog';

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (overcast) {
        sky.addColorStop(0, isDay ? '#566775' : '#1b232b');
        sky.addColorStop(1, isDay ? '#88969e' : '#313a42');
      } else if (isDay) {
        sky.addColorStop(0, '#4a8ab8');
        sky.addColorStop(0.75, '#a8d3e8');
        sky.addColorStop(1, '#f2d8ae');
      } else {
        sky.addColorStop(0, '#101a29');
        sky.addColorStop(0.75, '#1e3045');
        sky.addColorStop(1, '#3b323d');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      if (flash > 0) {
        ctx.fillStyle = `rgba(235, 245, 255, ${(flash * 0.35).toFixed(2)})`;
        ctx.fillRect(0, 0, W, H);
      }

      // Stars & crescent moon or sun
      if (!overcast) {
        if (isDay) {
          ctx.fillStyle = 'rgba(255, 232, 150, 0.28)';
          ctx.beginPath();
          ctx.arc(154, 32, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffe588';
          ctx.beginPath();
          ctx.arc(154, 32, 13, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255, 228, 175, 0.14)';
          ctx.beginPath();
          ctx.arc(154, 30, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f5e7c8';
          for (const [sx, sy] of stars) {
            ctx.fillRect(sx, sy, 1.6, 1.6);
          }
          ctx.beginPath();
          ctx.arc(154, 30, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#182638';
          ctx.beginPath();
          ctx.arc(159, 27, 9.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Clouds
      if (kind !== 'clear') {
        const cloudTone = wet
          ? (isDay ? '#53626e' : '#2a3642')
          : (isDay ? '#eef4f7' : '#5e7185');
        const cloudShadow = wet
          ? (isDay ? '#3d4a54' : '#1d2730')
          : (isDay ? '#cbd8e0' : '#465769');

        const limit = kind === 'partly' ? 2 : clouds.length;
        for (let i = 0; i < limit; i += 1) {
          const c = clouds[i];
          drawCloud(c.x, c.y + 3, c.s, cloudShadow);
          drawCloud(c.x, c.y, c.s, cloudTone);
        }
      }

      // Distant hills & rooftops silhouette
      ctx.fillStyle = isDay && !overcast ? '#3d6354' : '#1c282e';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 112);
      ctx.quadraticCurveTo(52, 96, 108, 110);
      ctx.quadraticCurveTo(158, 120, W, 104);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isDay && !overcast ? '#284239' : '#11191d';
      ctx.fillRect(14, 112, 22, 28);
      ctx.fillRect(42, 118, 18, 22);
      ctx.fillRect(146, 110, 26, 30);
      if (!isDay) {
        ctx.fillStyle = '#ebad52';
        ctx.fillRect(19, 117, 3, 4);
        ctx.fillRect(26, 117, 3, 4);
        ctx.fillRect(152, 116, 3, 4);
        ctx.fillRect(161, 123, 3, 4);
      }

      // Fog bands
      if (kind === 'fog') {
        ctx.fillStyle = 'rgba(220, 230, 235, 0.38)';
        for (const fy of [76, 94, 112]) {
          ctx.fillRect(0, fy, W, 9);
        }
      }

      // Rain streaks
      if (wet) {
        const count = kind === 'drizzle' ? 14 : drops.length;
        ctx.strokeStyle = isDay ? 'rgba(210, 232, 248, 0.68)' : 'rgba(168, 206, 235, 0.58)';
        ctx.lineWidth = kind === 'drizzle' ? 1 : 1.3;
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          const d = drops[i];
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - 2.5, d.y + d.len);
        }
        ctx.stroke();
      }
    }

    function step() {
      tick += 1;
      for (const c of clouds) {
        c.x += c.v;
        if (c.x > W + 36) c.x = -38;
      }
      if (scene.kind === 'rain' || scene.kind === 'drizzle' || scene.kind === 'storm') {
        const factor = scene.kind === 'drizzle' ? 0.65 : 1;
        for (const d of drops) {
          d.y += d.sp * factor;
          d.x -= 0.7 * factor;
          if (d.y > H) {
            d.y = -10;
            d.x = Math.random() * (W + 20);
          }
        }
      }
      if (scene.kind === 'storm') {
        if (flash > 0) flash = Math.max(0, flash - 0.18);
        else if (tick % 95 === 0) flash = 1;
      } else {
        flash = 0;
      }
    }

    let last = 0;
    let raf = 0;
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (paused || document.hidden) return;
      if (now - last < FRAME_MS) return;
      last = now;
      step();
      render();
    }

    function setPlate(text, city = '', isError = false) {
      plateEl.className = isError ? 'weather-plate is-error' : 'weather-plate';
      plateEl.textContent = '';
      plateEl.append(document.createTextNode(text));
      if (city) {
        const span = document.createElement('span');
        span.className = 'plate-city';
        span.textContent = ` · ${city}`;
        plateEl.appendChild(span);
      }
    }

    return {
      start() {
        render();
        if (!raf) raf = requestAnimationFrame(loop);
      },
      setPaused(val) {
        paused = Boolean(val);
        flash = 0;
        render();
      },
      showEmpty() {
        scene.kind = 'partly';
        scene.isDay = new Date().getHours() >= 6 && new Date().getHours() < 18;
        setPlate('klik jendela untuk atur kota');
        render();
      },
      showLoading(city) {
        setPlate('memuat prakiraan 2 jam...', city);
      },
      showError(msg) {
        setPlate(msg, '', true);
      },
      applyForecast({ kind, label, temp, isDay }, city) {
        scene.kind = kind;
        scene.isDay = isDay;
        setPlate(`2 jam: ${label} ${temp}°C`, city);
        render();
      },
    };
  }

  window.WeatherWindow = {
    geocodeCity,
    fetchTwoHourForecast,
    createWeatherWindow,
  };
})();
