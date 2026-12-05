(() => {
  const WIDTH = 480;
  const HEIGHT = 240;
  const SAND_Y = 208;
  const WATER_Y = 18;
  const FRAME_MS = 1000 / 30;

  const SPECIES = [
    {
      id: 'neon',
      name: 'Neon Tetra',
      desc: 'Berenang bergerombol, garis biru elektrik',
      len: 23,
      tall: 6.8,
      speed: 1.05,
      zone: [46, 152],
      tailLen: 7,
      base: '#d0dfe6',
      belly: '#eef4f7',
      fin: 'rgba(205, 232, 242, 0.58)',
    },
    {
      id: 'koi',
      name: 'Koi Kohaku',
      desc: 'Putih gading corak merah oranye',
      len: 42,
      tall: 13.5,
      speed: 0.9,
      zone: [44, 168],
      tailLen: 14,
      base: '#f4efe4',
      belly: '#e6dfd0',
      fin: 'rgba(246, 236, 222, 0.72)',
    },
    {
      id: 'clown',
      name: 'Clownfish',
      desc: 'Oranye terang garis putih hitam',
      len: 30,
      tall: 11.5,
      speed: 0.88,
      zone: [48, 176],
      tailLen: 9.5,
      base: '#ee6a1f',
      belly: '#f58c3d',
      fin: 'rgba(242, 118, 38, 0.82)',
    },
    {
      id: 'betta',
      name: 'Cupang Halfmoon',
      desc: 'Sirip lebar merah tua keunguan',
      len: 33,
      tall: 10,
      speed: 0.65,
      zone: [42, 162],
      tailLen: 22,
      base: '#8c1d3b',
      belly: '#561938',
      fin: 'rgba(196, 45, 82, 0.72)',
    },
    {
      id: 'angel',
      name: 'Manfish Silver',
      desc: 'Sirip tinggi perak belang hitam',
      len: 31,
      tall: 18,
      speed: 0.64,
      zone: [46, 172],
      tailLen: 12.5,
      base: '#d8e0e3',
      belly: '#f0f4f5',
      fin: 'rgba(214, 226, 232, 0.68)',
    },
    {
      id: 'cory',
      name: 'Corydoras',
      desc: 'Ikan dasar perunggu berbintik',
      len: 27,
      tall: 9,
      speed: 0.7,
      zone: [164, 198],
      tailLen: 8.5,
      base: '#9c8265',
      belly: '#cbb89d',
      fin: 'rgba(168, 142, 112, 0.68)',
    },
  ];

  const SPECIES_MAP = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

  function drawSingleFish(ctx, spec, phase, wagAmp = 1) {
    const L = spec.len;
    const H = spec.tall;
    const wag = Math.sin(phase) * 3.4 * wagAmp;
    const finFlutter = Math.cos(phase * 1.3) * 2.0 * wagAmp;
    const half = L * 0.5;

    ctx.save();

    // Caudal fin
    ctx.fillStyle = spec.fin;
    ctx.beginPath();
    if (spec.id === 'betta') {
      ctx.moveTo(-half + 4, 0);
      ctx.bezierCurveTo(-half - 8, -H * 1.65, -half - spec.tailLen, -H * 1.3 + wag, -half - spec.tailLen, wag);
      ctx.bezierCurveTo(-half - spec.tailLen, H * 1.3 + wag, -half - 8, H * 1.65, -half + 4, 0);
    } else if (spec.id === 'clown') {
      ctx.moveTo(-half + 3, 0);
      ctx.quadraticCurveTo(-half - spec.tailLen, -H * 0.75 + wag, -half - spec.tailLen, wag);
      ctx.quadraticCurveTo(-half - spec.tailLen, H * 0.75 + wag, -half + 3, 0);
    } else {
      ctx.moveTo(-half + 3, 0);
      ctx.lineTo(-half - spec.tailLen, -H * 0.85 + wag);
      ctx.quadraticCurveTo(-half - spec.tailLen * 0.45, wag * 0.5, -half - spec.tailLen, H * 0.85 + wag);
      ctx.closePath();
    }
    ctx.fill();

    if (spec.id === 'clown') {
      ctx.strokeStyle = '#1b1612';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Dorsal & ventral fins
    ctx.fillStyle = spec.fin;
    ctx.beginPath();
    if (spec.id === 'angel') {
      ctx.moveTo(2, -H * 0.46);
      ctx.quadraticCurveTo(-8, -H * 1.35, -16, -H * 1.48 + wag * 0.4);
      ctx.quadraticCurveTo(-10, -H * 0.55, -half + 5, -H * 0.18);
      ctx.moveTo(0, H * 0.46);
      ctx.quadraticCurveTo(-8, H * 1.38, -17, H * 1.55 + wag * 0.4);
      ctx.quadraticCurveTo(-10, H * 0.55, -half + 5, H * 0.18);
    } else if (spec.id === 'betta') {
      ctx.moveTo(3, -H * 0.48);
      ctx.quadraticCurveTo(-10, -H * 1.45, -half - 4, -H * 0.95 + wag * 0.5);
      ctx.lineTo(-half + 3, -H * 0.2);
      ctx.moveTo(4, H * 0.45);
      ctx.quadraticCurveTo(-8, H * 1.5, -half - 3, H * 1.05 + wag * 0.5);
      ctx.lineTo(-half + 3, H * 0.2);
    } else {
      ctx.moveTo(4, -H * 0.48);
      ctx.quadraticCurveTo(-5, -H * 1.05, -11, -H * 0.44 + wag * 0.2);
      ctx.lineTo(-4, -H * 0.35);
      ctx.moveTo(-2, H * 0.45);
      ctx.quadraticCurveTo(-7, H * 0.88, -11, H * 0.36);
    }
    ctx.fill();

    // Streamlined body
    const bodyPath = new Path2D();
    bodyPath.moveTo(half, 0);
    bodyPath.bezierCurveTo(half * 0.55, -H * 0.68, -half * 0.35, -H * 0.62, -half + 2, -H * 0.16 + wag * 0.18);
    bodyPath.lineTo(-half + 2, H * 0.16 + wag * 0.18);
    bodyPath.bezierCurveTo(-half * 0.35, H * 0.64, half * 0.55, H * 0.68, half, 0);
    bodyPath.closePath();

    const grad = ctx.createLinearGradient(0, -H * 0.6, 0, H * 0.6);
    grad.addColorStop(0, spec.base);
    grad.addColorStop(1, spec.belly);
    ctx.fillStyle = grad;
    ctx.fill(bodyPath);

    ctx.save();
    ctx.clip(bodyPath);

    if (spec.id === 'koi') {
      ctx.fillStyle = '#d93b1c';
      ctx.beginPath();
      ctx.ellipse(half * 0.28, -H * 0.22, 8, 5, -0.2, 0, Math.PI * 2);
      ctx.ellipse(-half * 0.26, -H * 0.1, 6.8, 4.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.id === 'clown') {
      for (const bx of [half * 0.34, -1, -half * 0.6]) {
        ctx.fillStyle = '#181410';
        ctx.fillRect(bx - 3.4, -H, 6.8, H * 2);
        ctx.fillStyle = '#faf8f2';
        ctx.fillRect(bx - 2, -H, 4, H * 2);
      }
    } else if (spec.id === 'neon') {
      ctx.fillStyle = '#e32636';
      ctx.fillRect(-half, 0.1, L * 0.58, H);
      ctx.fillStyle = '#14dcff';
      ctx.fillRect(-half * 0.72, -2.1, L * 0.8, 2.5);
    } else if (spec.id === 'angel') {
      ctx.fillStyle = 'rgba(26, 32, 36, 0.78)';
      ctx.fillRect(half * 0.32, -H, 2.3, H * 2);
      ctx.fillRect(-2, -H, 2.8, H * 2);
      ctx.fillRect(-half * 0.55, -H, 2.1, H * 2);
    } else if (spec.id === 'betta') {
      const irid = ctx.createLinearGradient(-half, 0, half, 0);
      irid.addColorStop(0, 'rgba(66, 130, 214, 0.38)');
      irid.addColorStop(1, 'rgba(140, 29, 59, 0)');
      ctx.fillStyle = irid;
      ctx.fillRect(-half, -H, L, H * 2);
    } else if (spec.id === 'cory') {
      ctx.fillStyle = 'rgba(48, 38, 28, 0.55)';
      for (let sx = -half * 0.6; sx < half * 0.5; sx += 5.5) {
        ctx.beginPath();
        ctx.arc(sx, Math.sin(sx) * H * 0.18, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const sheen = ctx.createLinearGradient(0, -H * 0.65, 0, 0);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-half, -H, L, H);
    ctx.restore();

    ctx.strokeStyle = 'rgba(20, 26, 30, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(half * 0.36, 0.5, H * 0.28, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();

    ctx.fillStyle = 'rgba(240, 248, 252, 0.42)';
    ctx.beginPath();
    ctx.moveTo(half * 0.26, 1.4);
    ctx.quadraticCurveTo(half * 0.02, H * 0.42 + finFlutter * 0.5, -2, 2.3 + finFlutter * 0.3);
    ctx.closePath();
    ctx.fill();

    if (spec.id === 'koi' || spec.id === 'cory') {
      ctx.strokeStyle = spec.base;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(half - 1, 1.4);
      ctx.quadraticCurveTo(half + 3, 4, half + 1.5, 5.2);
      ctx.stroke();
    }

    const ex = half * 0.58;
    const ey = -H * 0.12;
    ctx.fillStyle = '#f2efe6';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111619';
    ctx.beginPath();
    ctx.arc(ex + 0.35, ey, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 0.3, ey - 0.5, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFishPreview(canvas, speciesId) {
    const spec = SPECIES_MAP[speciesId];
    if (!spec || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#c6e4ea');
    bg.addColorStop(1, '#82b6c2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.54, h * 0.52);
    const scale = Math.min(1, 52 / (spec.len + spec.tailLen));
    ctx.scale(scale, scale);
    drawSingleFish(ctx, spec, 0.6, 0.4);
    ctx.restore();
  }

  function makeFishInstance(speciesId, index = 0) {
    const spec = SPECIES_MAP[speciesId] || SPECIES[0];
    const [minY, maxY] = spec.zone;
    if (speciesId === 'neon') {
      return {
        speciesId: spec.id,
        spec,
        x: 190 + ((index % 5) - 2) * 16 + (Math.random() - 0.5) * 10,
        y: 86 + ((index % 3) - 1) * 12 + (Math.random() - 0.5) * 8,
        vx: spec.speed,
        vy: (Math.random() - 0.5) * 0.2,
        dir: 1,
        phase: index * 0.9,
        wagSpeed: 0.2 + Math.random() * 0.04,
      };
    }
    const dir = Math.random() > 0.5 ? 1 : -1;
    return {
      speciesId: spec.id,
      spec,
      x: 56 + Math.random() * (WIDTH - 120),
      y: minY + Math.random() * (maxY - minY),
      vx: dir * spec.speed * (0.8 + Math.random() * 0.35),
      vy: 0,
      dir,
      phase: Math.random() * Math.PI * 2,
      wagSpeed: 0.16 + Math.random() * 0.05,
    };
  }

  function createAquarium({ canvas, roster, paused = false, lampOn = true, onFeed }) {
    const ctx = canvas.getContext('2d');
    const fishes = [];
    const pellets = [];
    const mist = [];
    const ripples = [];
    let isPaused = Boolean(paused);
    let isLampOn = Boolean(lampOn);
    let tick = 0;
    let pointerX = -1;
    let pointerY = -1;

    // Floating frogbit clusters along water line
    const floaters = Array.from({ length: 14 }, (_, i) => ({
      x: 24 + i * 30 + (i % 2) * 7,
      roots: [14 + (i % 3) * 8, 22 + (i % 4) * 5, 16 + ((i + 1) % 3) * 7],
      size: 6 + (i % 3) * 2,
    }));

    // Mixed river pebbles around rock bases
    const gravel = Array.from({ length: 42 }, (_, i) => ({
      x: 20 + (i * 11.2) % (WIDTH - 40),
      y: SAND_Y - 1 + (i % 4) * 3.5,
      rx: 2 + (i % 4) * 1.4,
      ry: 1.2 + (i % 3) * 0.8,
      tone: ['#8c8374', '#6d6558', '#aba292', '#524b41'][i % 4],
    }));

    // Red cherry shrimp perched on mossy wood & stones
    const shrimps = [
      { baseX: 208, baseY: 132, range: 16, speed: 0.015, phase: 0.2 },
      { baseX: 244, baseY: 138, range: 12, speed: 0.018, phase: 2.1 },
      { baseX: 356, baseY: 200, range: 18, speed: 0.014, phase: 4.0 },
    ];

    function syncRoster(nextRoster) {
      const counts = nextRoster || {};
      for (const s of SPECIES) {
        const want = Math.max(0, Math.min(10, Number(counts[s.id]) || 0));
        const current = fishes.filter((f) => f.speciesId === s.id);
        if (current.length < want) {
          for (let i = current.length; i < want; i += 1) {
            fishes.push(makeFishInstance(s.id, i));
          }
        } else if (current.length > want) {
          let remove = current.length - want;
          for (let i = fishes.length - 1; i >= 0 && remove > 0; i -= 1) {
            if (fishes[i].speciesId === s.id) {
              fishes.splice(i, 1);
              remove -= 1;
            }
          }
        }
      }
      render();
    }

    syncRoster(roster);

    function dropFood(nx, ny) {
      const x = Math.max(24, Math.min(WIDTH - 36, nx * WIDTH));
      const y = Math.max(WATER_Y + 4, Math.min(SAND_Y - 22, ny * HEIGHT));
      for (let i = 0; i < 3; i += 1) {
        pellets.push({
          x: x + (i - 1) * 7 + (Math.random() - 0.5) * 5,
          y: Math.max(WATER_Y + 4, y + i * 3),
          vy: 0.55 + Math.random() * 0.2,
          age: 0,
        });
      }
      ripples.push({ x, y: Math.min(WATER_Y + 8, y), r: 3, alpha: 0.8 });
      if (pellets.length > 30) pellets.splice(0, pellets.length - 30);
      render();
    }

    function step() {
      tick += 1;

      const neons = fishes.filter((f) => f.speciesId === 'neon');
      const schoolDir = Math.sin(tick * 0.008) >= 0 ? 1 : -1;

      for (const f of fishes) {
        const { spec } = f;
        let target = null;
        let best = Infinity;
        for (const p of pellets) {
          const d = (p.x - f.x) ** 2 + (p.y - f.y) ** 2;
          if (d < best) {
            best = d;
            target = p;
          }
        }

        let speedMult = 1;
        if (target) {
          const dx = target.x - f.x;
          const dy = target.y - f.y;
          const dist = Math.hypot(dx, dy) || 1;
          const chase = spec.speed * 2.15;
          f.vx += ((dx / dist) * chase - f.vx) * 0.15;
          f.vy += ((dy / dist) * chase - f.vy) * 0.15;
          if (Math.abs(dx) > 2) f.dir = dx >= 0 ? 1 : -1;
          speedMult = 2.1;

          if (dist < 11) {
            const idx = pellets.indexOf(target);
            if (idx !== -1) pellets.splice(idx, 1);
            if (onFeed) onFeed();
          }
        } else if (f.speciesId === 'neon' && neons.length > 1) {
          // Cohesion, alignment, and light separation so Neon Tetras swim in a school
          let cx = 0;
          let cy = 0;
          let avgVx = 0;
          let sepX = 0;
          let sepY = 0;
          for (const other of neons) {
            cx += other.x;
            cy += other.y;
            avgVx += other.vx;
            if (other !== f) {
              const dx = f.x - other.x;
              const dy = f.y - other.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 0 && dist < 24) {
                sepX += (dx / dist) * (24 - dist) * 0.03;
                sepY += (dy / dist) * (24 - dist) * 0.03;
              }
            }
          }
          cx /= neons.length;
          cy /= neons.length;
          avgVx /= neons.length;

          const desiredVx = schoolDir * spec.speed * 0.85 + avgVx * 0.25 + (cx - f.x) * 0.016 + sepX;
          const desiredVy = (cy - f.y) * 0.025 + Math.sin(tick * 0.05 + f.phase) * 0.24 + sepY;
          f.vx += (desiredVx - f.vx) * 0.06;
          f.vy += (desiredVy - f.vy) * 0.08;
          if (Math.abs(f.vx) > 0.12) f.dir = f.vx >= 0 ? 1 : -1;
        } else {
          if (pointerX >= 0 && Math.hypot(pointerX - f.x, pointerY - f.y) < 88) {
            const dx = pointerX - f.x;
            if (Math.abs(dx) > 6) f.dir = dx >= 0 ? 1 : -1;
          } else if (Math.random() < 0.004) {
            f.dir *= -1;
          }
          f.vx += (f.dir * spec.speed - f.vx) * 0.05;
          f.vy += (Math.sin(tick * 0.04 + f.phase) * 0.22 - f.vy) * 0.08;
        }

        f.phase += f.wagSpeed * speedMult;
        f.x += f.vx;
        f.y += f.vy;

        const leftPad = spec.len * 0.55 + 12;
        const rightPad = spec.len * 0.55 + 42;
        if (f.x < leftPad) {
          f.x = leftPad;
          f.dir = 1;
          f.vx = Math.abs(f.vx);
        } else if (f.x > WIDTH - rightPad) {
          f.x = WIDTH - rightPad;
          f.dir = -1;
          f.vx = -Math.abs(f.vx);
        }

        const [minY, maxY] = spec.zone;
        if (f.y < minY) { f.y = minY; f.vy = Math.abs(f.vy) * 0.3; }
        if (f.y > maxY) { f.y = maxY; f.vy = -Math.abs(f.vy) * 0.3; }
      }

      for (let i = pellets.length - 1; i >= 0; i -= 1) {
        const p = pellets[i];
        p.age += 1;
        p.y += p.vy;
        p.x += Math.sin((tick + i * 7) * 0.12) * 0.22;
        if (p.y >= SAND_Y - 3) {
          p.y = SAND_Y - 3;
          p.vy = 0;
        }
        if (p.age > 540) pellets.splice(i, 1);
      }

      // Fine outflow & CO2 diffuser micro-bubbles from right-side pipes
      if (tick % 5 === 0) {
        mist.push({
          x: 416 + (Math.random() - 0.5) * 8,
          y: 44 + Math.random() * 8,
          vx: -0.9 - Math.random() * 0.6,
          vy: 0.12 - Math.random() * 0.35,
          r: 0.9 + Math.random() * 1.3,
          life: 45 + Math.random() * 30,
        });
      }
      if (tick % 11 === 0) {
        mist.push({
          x: 422 + (Math.random() - 0.5) * 4,
          y: 88,
          vx: -0.18 + (Math.random() - 0.5) * 0.16,
          vy: -0.75 - Math.random() * 0.3,
          r: 0.8 + Math.random() * 1.1,
          life: 65,
        });
      }
      for (let i = mist.length - 1; i >= 0; i -= 1) {
        const b = mist[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life -= 1;
        if (b.life <= 0 || b.y < WATER_Y) mist.splice(i, 1);
      }

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        ripples[i].r += 1.4;
        ripples[i].alpha -= 0.04;
        if (ripples[i].alpha <= 0) ripples.splice(i, 1);
      }
    }

    function drawFernLeaf(x, y, angle, len, width, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(width, -len * 0.5, 0, -len);
      ctx.quadraticCurveTo(-width, -len * 0.5, 0, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 45, 22, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(0, -len * 0.85);
      ctx.stroke();
      ctx.restore();
    }

    function drawDragonStone(points, baseColor, creviceColor, highlightColor) {
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      points.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.strokeStyle = creviceColor;
      ctx.lineWidth = 1.6;
      const [x0, y0] = points[0];
      for (let k = 0; k < 5; k += 1) {
        ctx.beginPath();
        ctx.moveTo(x0 + k * 14 - 12, y0 - 24);
        ctx.lineTo(x0 + k * 15 - 2, y0 + 24);
        ctx.stroke();
      }
      ctx.fillStyle = highlightColor;
      ctx.fillRect(x0 - 20, y0 - 40, 80, 10);
      ctx.restore();
    }

    function drawPipes() {
      // Clear acrylic rim gap & stainless steel inflow/outflow lily pipes on right side
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Back intake tube with slotted strainer
      ctx.strokeStyle = '#6f7c82';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(436, 138);
      ctx.lineTo(436, 14);
      ctx.arc(445, 14, 9, Math.PI, 0, false);
      ctx.lineTo(454, 150);
      ctx.stroke();

      ctx.strokeStyle = '#cfd9de';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(435, 136);
      ctx.lineTo(435, 14);
      ctx.arc(445, 14, 9, Math.PI, 0, false);
      ctx.stroke();

      // Strainer slots
      ctx.strokeStyle = '#333b40';
      ctx.lineWidth = 1.2;
      for (let sy = 122; sy <= 136; sy += 3.5) {
        ctx.beginPath();
        ctx.moveTo(433, sy);
        ctx.lineTo(439, sy);
        ctx.stroke();
      }

      // Front outflow U-pipe curving into tank
      ctx.strokeStyle = '#7e8c92';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(422, 46);
      ctx.lineTo(422, 16);
      ctx.arc(435, 16, 13, Math.PI, 0, false);
      ctx.lineTo(448, 220);
      ctx.stroke();

      ctx.strokeStyle = '#eef4f7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(420.5, 44);
      ctx.lineTo(420.5, 16);
      ctx.arc(435, 16, 13, Math.PI, 0, false);
      ctx.stroke();

      // Small glass CO2 drop checker hook near upper right
      ctx.strokeStyle = 'rgba(220, 240, 246, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(424, 90);
      ctx.lineTo(424, 66);
      ctx.arc(428, 66, 4, Math.PI, 0, false);
      ctx.lineTo(432, 76);
      ctx.stroke();
      ctx.fillStyle = isLampOn ? '#38b573' : '#1f5e3d';
      ctx.beginPath();
      ctx.arc(432, 79, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    function render() {
      // Back wall & water gradient depending on tank lamp state
      if (isLampOn) {
        const air = ctx.createLinearGradient(0, 0, 0, WATER_Y);
        air.addColorStop(0, '#eef7f8');
        air.addColorStop(1, '#d5eaee');
        ctx.fillStyle = air;
        ctx.fillRect(0, 0, WIDTH, WATER_Y);

        const water = ctx.createLinearGradient(0, WATER_Y, 0, SAND_Y);
        water.addColorStop(0, '#dff0f2');
        water.addColorStop(0.45, '#c2e1e6');
        water.addColorStop(1, '#9dc8d1');
        ctx.fillStyle = water;
        ctx.fillRect(0, WATER_Y, WIDTH, SAND_Y - WATER_Y);
      } else {
        ctx.fillStyle = '#09141a';
        ctx.fillRect(0, 0, WIDTH, WATER_Y);
        const darkWater = ctx.createLinearGradient(0, WATER_Y, 0, SAND_Y);
        darkWater.addColorStop(0, '#10242d');
        darkWater.addColorStop(0.6, '#0b1920');
        darkWater.addColorStop(1, '#071116');
        ctx.fillStyle = darkWater;
        ctx.fillRect(0, WATER_Y, WIDTH, SAND_Y - WATER_Y);
      }

      // Soft overhead LED light glow inside tank
      if (isLampOn) {
        const ray = ctx.createLinearGradient(0, WATER_Y, 0, SAND_Y);
        ray.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
        ray.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = ray;
        for (const rx of [68, 198, 324]) {
          ctx.beginPath();
          ctx.moveTo(rx, WATER_Y);
          ctx.lineTo(rx + 64, WATER_Y);
          ctx.lineTo(rx + 96, SAND_Y);
          ctx.lineTo(rx - 18, SAND_Y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Background Java Fern & Vallisneria behind hardscape
      const fernTone = isLampOn ? '#549642' : '#264724';
      const fernDeep = isLampOn ? '#3f7a34' : '#1c361a';
      const swayA = Math.sin(tick * 0.035) * 4;
      const swayB = Math.cos(tick * 0.03) * 4;
      drawFernLeaf(46, 174, -0.32 + swayA * 0.015, 92, 14, fernDeep);
      drawFernLeaf(66, 172, -0.08 + swayB * 0.015, 108, 15, fernTone);
      drawFernLeaf(88, 176, 0.24 + swayA * 0.012, 86, 12, fernDeep);
      drawFernLeaf(368, 184, -0.15 + swayB * 0.015, 106, 11, fernTone);
      drawFernLeaf(392, 186, 0.14 + swayA * 0.015, 96, 12, fernDeep);
      drawFernLeaf(416, 190, 0.35 + swayB * 0.012, 82, 11, fernTone);

      // Midground hairgrass tufts center-right
      ctx.strokeStyle = isLampOn ? '#5ca647' : '#274a22';
      ctx.lineWidth = 1.6;
      for (let gx = 236; gx <= 344; gx += 6) {
        const gh = 22 + ((gx * 7) % 24);
        const gs = Math.sin(tick * 0.04 + gx * 0.1) * 3;
        ctx.beginPath();
        ctx.moveTo(gx, SAND_Y);
        ctx.quadraticCurveTo(gx + gs * 0.5, SAND_Y - gh * 0.5, gx + gs - 3, SAND_Y - gh);
        ctx.stroke();
      }

      // Branching Spider / Rasamala Driftwood arching left-to-right like the photo
      const woodMain = isLampOn ? '#261d17' : '#120e0b';
      const woodLight = isLampOn ? '#573f2e' : '#261b14';

      ctx.strokeStyle = woodMain;
      ctx.lineCap = 'round';
      // Upper left twigs reaching toward surface
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(86, 156);
      ctx.quadraticCurveTo(64, 110, 58, 58);
      ctx.moveTo(108, 134);
      ctx.quadraticCurveTo(132, 74, 198, 42);
      ctx.moveTo(186, 128);
      ctx.quadraticCurveTo(214, 86, 256, 62);
      ctx.stroke();

      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(148, 72);
      ctx.quadraticCurveTo(170, 52, 188, 36);
      ctx.moveTo(216, 86);
      ctx.quadraticCurveTo(234, 62, 248, 46);
      ctx.moveTo(278, 176);
      ctx.quadraticCurveTo(328, 152, 358, 102);
      ctx.stroke();

      // Thick central driftwood trunk & sweeping lower-right arm
      ctx.fillStyle = woodMain;
      ctx.beginPath();
      ctx.moveTo(42, 196);
      ctx.quadraticCurveTo(105, 134, 178, 114);
      ctx.quadraticCurveTo(206, 110, 214, 136);
      ctx.quadraticCurveTo(246, 174, 304, 166);
      ctx.quadraticCurveTo(342, 150, 360, 108);
      ctx.quadraticCurveTo(346, 164, 294, 182);
      ctx.quadraticCurveTo(238, 192, 190, 166);
      ctx.quadraticCurveTo(126, 186, 66, 206);
      ctx.closePath();
      ctx.fill();

      // Bark warm highlight on wood hump
      ctx.fillStyle = woodLight;
      ctx.beginPath();
      ctx.moveTo(138, 144);
      ctx.quadraticCurveTo(176, 114, 204, 122);
      ctx.quadraticCurveTo(180, 142, 146, 154);
      ctx.closePath();
      ctx.fill();

      // Vibrant green Java Moss cushions along wood branches
      const mossMain = isLampOn ? '#569c38' : '#234719';
      const mossTip = isLampOn ? '#77bd4d' : '#315c24';
      const mossSpots = [
        [82, 146, 18, 6], [192, 118, 22, 6], [238, 164, 28, 7],
        [278, 168, 24, 6], [218, 78, 15, 5], [164, 58, 14, 4.5],
      ];
      for (const [mx, my, rx, ry] of mossSpots) {
        ctx.fillStyle = mossMain;
        ctx.beginPath();
        ctx.ellipse(mx, my, rx, ry, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = mossTip;
        ctx.beginPath();
        ctx.ellipse(mx, my - 2, rx * 0.7, ry * 0.5, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dragon Stone formations (left base + right hero boulder)
      drawDragonStone(
        [[28, 210], [46, 176], [96, 168], [132, 184], [156, 210]],
        isLampOn ? '#826348' : '#33271d',
        isLampOn ? '#4a3525' : '#1b140e',
        isLampOn ? 'rgba(218, 184, 142, 0.28)' : 'rgba(120, 96, 74, 0.12)'
      );
      drawDragonStone(
        [[338, 210], [348, 176], [386, 152], [432, 164], [452, 198], [446, 212]],
        isLampOn ? '#a67b4d' : '#3d2d1d',
        isLampOn ? '#5e4226' : '#1f160d',
        isLampOn ? 'rgba(242, 210, 158, 0.34)' : 'rgba(140, 110, 74, 0.14)'
      );

      // Foreground Anubias broad leaves on left stone/wood
      const anuColor = isLampOn ? '#44823b' : '#1d3b1b';
      drawFernLeaf(100, 186, -0.65, 34, 11, anuColor);
      drawFernLeaf(108, 186, 0.18, 30, 10, isLampOn ? '#559c4a' : '#244721');
      drawFernLeaf(128, 196, 0.45, 22, 8, anuColor);

      // Tan sand foreground bed
      const sand = ctx.createLinearGradient(0, SAND_Y - 3, 0, HEIGHT);
      if (isLampOn) {
        sand.addColorStop(0, '#d8be8c');
        sand.addColorStop(0.4, '#bd9f6d');
        sand.addColorStop(1, '#8c7148');
      } else {
        sand.addColorStop(0, '#4f4433');
        sand.addColorStop(1, '#2b241b');
      }
      ctx.fillStyle = sand;
      ctx.beginPath();
      ctx.moveTo(0, SAND_Y);
      ctx.quadraticCurveTo(WIDTH * 0.35, SAND_Y - 3, WIDTH * 0.65, SAND_Y + 2);
      ctx.quadraticCurveTo(WIDTH * 0.86, SAND_Y + 3, WIDTH, SAND_Y - 1);
      ctx.lineTo(WIDTH, HEIGHT);
      ctx.lineTo(0, HEIGHT);
      ctx.closePath();
      ctx.fill();

      // Natural mixed gravel pebbles
      ctx.globalAlpha = isLampOn ? 0.9 : 0.48;
      for (const g of gravel) {
        ctx.fillStyle = g.tone;
        ctx.beginPath();
        ctx.ellipse(g.x, g.y, g.rx, g.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Tiny Red Cherry Shrimp grazing on moss & gravel
      for (const sh of shrimps) {
        const sx = sh.baseX + Math.sin(tick * sh.speed + sh.phase) * sh.range;
        const sy = sh.baseY + Math.cos(tick * sh.speed * 2 + sh.phase) * 1.4;
        const sdir = Math.cos(tick * sh.speed + sh.phase) >= 0 ? 1 : -1;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(sdir, 1);
        ctx.fillStyle = isLampOn ? '#d92822' : '#6e1916';
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.2, 1.8, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isLampOn ? '#f06458' : '#7a312c';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(3.8, -0.4);
        ctx.lineTo(7, -2);
        ctx.moveTo(3.8, 0.2);
        ctx.lineTo(6.5, 1.2);
        ctx.stroke();
        ctx.restore();
      }

      // Floating plants & dangling roots at the water surface
      for (let i = 0; i < floaters.length; i += 1) {
        const fl = floaters[i];
        const bob = Math.sin(tick * 0.04 + i) * 1.1;
        ctx.strokeStyle = isLampOn ? 'rgba(135, 175, 110, 0.65)' : 'rgba(65, 92, 58, 0.45)';
        ctx.lineWidth = 0.8;
        for (let rIdx = 0; rIdx < fl.roots.length; rIdx += 1) {
          const rx = fl.x + (rIdx - 1) * 3;
          const rLen = fl.roots[rIdx];
          const rSway = Math.sin(tick * 0.035 + i + rIdx) * 3;
          ctx.beginPath();
          ctx.moveTo(rx, WATER_Y + 2 + bob);
          ctx.quadraticCurveTo(rx + rSway * 0.5, WATER_Y + rLen * 0.5, rx + rSway, WATER_Y + rLen);
          ctx.stroke();
        }
        ctx.fillStyle = isLampOn ? '#6cb849' : '#2e5421';
        ctx.beginPath();
        ctx.ellipse(fl.x, WATER_Y + bob, fl.size, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isLampOn ? '#8ed463' : '#3d6e2c';
        ctx.beginPath();
        ctx.ellipse(fl.x - 2, WATER_Y - 1 + bob, fl.size * 0.55, 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Water surface shimmer line
      ctx.strokeStyle = isLampOn ? 'rgba(255, 255, 255, 0.78)' : 'rgba(120, 175, 190, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 16) {
        const sy = WATER_Y + Math.sin(tick * 0.06 + x * 0.05) * 1.1;
        if (x === 0) ctx.moveTo(x, sy);
        else ctx.lineTo(x, sy);
      }
      ctx.stroke();

      // Outflow & CO2 fine bubbles
      ctx.fillStyle = isLampOn ? 'rgba(255, 255, 255, 0.68)' : 'rgba(170, 215, 225, 0.4)';
      for (const b of mist) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sinking food pellets
      for (const p of pellets) {
        ctx.fillStyle = '#d47c24';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fishes
      for (const f of fishes) {
        ctx.save();
        ctx.translate(f.x, f.y);
        const pitch = Math.max(-0.35, Math.min(0.35, f.vy * 0.18));
        if (f.dir < 0) ctx.scale(-1, 1);
        ctx.rotate(pitch);
        const speedAmp = Math.min(1.8, Math.hypot(f.vx, f.vy) / f.spec.speed);
        drawSingleFish(ctx, f.spec, f.phase, isPaused ? 0.25 : speedAmp);
        ctx.restore();
      }

      // Stainless steel inflow/outflow pipes (right side)
      drawPipes();

      // Surface feeding ripples
      for (const r of ripples) {
        ctx.strokeStyle = isLampOn
          ? `rgba(255, 255, 255, ${r.alpha.toFixed(2)})`
          : `rgba(175, 225, 238, ${r.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    let last = 0;
    let raf = 0;
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (isPaused || document.hidden) return;
      if (now - last < FRAME_MS) return;
      last = now;
      step();
      render();
    }

    return {
      start() {
        render();
        if (!raf) raf = requestAnimationFrame(loop);
      },
      render,
      dropFood,
      setRoster: syncRoster,
      setPointer(nx, ny) {
        pointerX = nx * WIDTH;
        pointerY = ny * HEIGHT;
      },
      clearPointer() {
        pointerX = -1;
        pointerY = -1;
      },
      setPaused(val) {
        isPaused = Boolean(val);
        render();
      },
      setLamp(val) {
        isLampOn = Boolean(val);
        render();
      },
    };
  }

  window.AquariumEngine = {
    SPECIES,
    drawFishPreview,
    createAquarium,
  };
})();
