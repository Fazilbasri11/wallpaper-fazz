(() => {
  const WIDTH = 480;
  const HEIGHT = 240;
  const SAND_Y = 208;
  const FRAME_MS = 1000 / 30;

  const SPECIES = [
    {
      id: 'koi',
      name: 'Koi Kohaku',
      desc: 'Putih gading corak merah oranye',
      len: 44,
      tall: 14,
      speed: 0.95,
      zone: [36, 168],
      tailLen: 15,
      base: '#f4efe4',
      belly: '#e6dfd0',
      fin: 'rgba(246, 236, 222, 0.72)',
    },
    {
      id: 'clown',
      name: 'Clownfish',
      desc: 'Oranye terang garis putih hitam',
      len: 32,
      tall: 12,
      speed: 0.9,
      zone: [44, 178],
      tailLen: 10,
      base: '#ee6a1f',
      belly: '#f58c3d',
      fin: 'rgba(242, 118, 38, 0.82)',
    },
    {
      id: 'neon',
      name: 'Neon Tetra',
      desc: 'Garis biru elektrik dan ekor merah',
      len: 25,
      tall: 7.5,
      speed: 1.18,
      zone: [32, 152],
      tailLen: 8,
      base: '#cad8de',
      belly: '#e7eef0',
      fin: 'rgba(195, 226, 238, 0.55)',
    },
    {
      id: 'betta',
      name: 'Cupang Halfmoon',
      desc: 'Sirip lebar merah tua keunguan',
      len: 34,
      tall: 10.5,
      speed: 0.68,
      zone: [34, 160],
      tailLen: 24,
      base: '#8c1d3b',
      belly: '#561938',
      fin: 'rgba(196, 45, 82, 0.68)',
    },
    {
      id: 'angel',
      name: 'Manfish Silver',
      desc: 'Sirip tinggi perak belang hitam',
      len: 32,
      tall: 19,
      speed: 0.66,
      zone: [40, 174],
      tailLen: 13,
      base: '#d8e0e3',
      belly: '#f0f4f5',
      fin: 'rgba(214, 226, 232, 0.65)',
    },
    {
      id: 'cory',
      name: 'Corydoras',
      desc: 'Ikan dasar perunggu berbintik',
      len: 28,
      tall: 9.5,
      speed: 0.72,
      zone: [148, 198],
      tailLen: 9,
      base: '#9c8265',
      belly: '#cbb89d',
      fin: 'rgba(168, 142, 112, 0.65)',
    },
  ];

  const SPECIES_MAP = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

  function drawSingleFish(ctx, spec, phase, wagAmp = 1) {
    const L = spec.len;
    const H = spec.tall;
    const wag = Math.sin(phase) * 3.6 * wagAmp;
    const finFlutter = Math.cos(phase * 1.3) * 2.2 * wagAmp;
    const half = L * 0.5;

    ctx.save();

    // Caudal (tail) fin behind body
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

    // Streamlined body path (facing +X)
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

    // Clipped species markings on body
    ctx.save();
    ctx.clip(bodyPath);

    if (spec.id === 'koi') {
      ctx.fillStyle = '#d93b1c';
      ctx.beginPath();
      ctx.ellipse(half * 0.28, -H * 0.22, 8.5, 5.2, -0.2, 0, Math.PI * 2);
      ctx.ellipse(-half * 0.26, -H * 0.1, 7, 4.8, 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.id === 'clown') {
      const bands = [half * 0.34, -1, -half * 0.6];
      for (const bx of bands) {
        ctx.fillStyle = '#181410';
        ctx.fillRect(bx - 3.6, -H, 7.2, H * 2);
        ctx.fillStyle = '#faf8f2';
        ctx.fillRect(bx - 2.2, -H, 4.4, H * 2);
      }
    } else if (spec.id === 'neon') {
      ctx.fillStyle = '#d92332';
      ctx.fillRect(-half, 0.2, L * 0.56, H);
      ctx.fillStyle = '#19d3ff';
      ctx.fillRect(-half * 0.72, -2.3, L * 0.78, 2.7);
    } else if (spec.id === 'angel') {
      ctx.fillStyle = 'rgba(26, 32, 36, 0.78)';
      ctx.fillRect(half * 0.32, -H, 2.4, H * 2);
      ctx.fillRect(-2, -H, 3, H * 2);
      ctx.fillRect(-half * 0.55, -H, 2.2, H * 2);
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
        ctx.arc(sx, (Math.sin(sx) * H) * 0.18, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle dorsal sheen
    const sheen = ctx.createLinearGradient(0, -H * 0.65, 0, 0);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-half, -H, L, H);
    ctx.restore();

    // Gill curve
    ctx.strokeStyle = 'rgba(20, 26, 30, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(half * 0.36, 0.5, H * 0.28, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();

    // Translucent pectoral fin
    ctx.fillStyle = 'rgba(240, 248, 252, 0.42)';
    ctx.beginPath();
    ctx.moveTo(half * 0.26, 1.5);
    ctx.quadraticCurveTo(half * 0.02, H * 0.42 + finFlutter * 0.5, -2, 2.5 + finFlutter * 0.3);
    ctx.closePath();
    ctx.fill();

    // Barbels for koi and cory
    if (spec.id === 'koi' || spec.id === 'cory') {
      ctx.strokeStyle = spec.base;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(half - 1, 1.5);
      ctx.quadraticCurveTo(half + 3, 4, half + 1.5, 5.5);
      ctx.stroke();
    }

    // Realistic eye
    const ex = half * 0.58;
    const ey = -H * 0.12;
    ctx.fillStyle = '#f2efe6';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111619';
    ctx.beginPath();
    ctx.arc(ex + 0.35, ey, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 0.3, ey - 0.55, 0.55, 0, Math.PI * 2);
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
    bg.addColorStop(0, '#133d4e');
    bg.addColorStop(1, '#0b2430');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.54, h * 0.52);
    const scale = Math.min(1, 52 / (spec.len + spec.tailLen));
    ctx.scale(scale, scale);
    drawSingleFish(ctx, spec, 0.6, 0.4);
    ctx.restore();
  }

  function makeFishInstance(speciesId) {
    const spec = SPECIES_MAP[speciesId] || SPECIES[0];
    const dir = Math.random() > 0.5 ? 1 : -1;
    const [minY, maxY] = spec.zone;
    return {
      speciesId: spec.id,
      spec,
      x: 50 + Math.random() * (WIDTH - 100),
      y: minY + Math.random() * (maxY - minY),
      vx: dir * spec.speed * (0.8 + Math.random() * 0.35),
      vy: 0,
      dir,
      phase: Math.random() * Math.PI * 2,
      wagSpeed: 0.16 + Math.random() * 0.05,
    };
  }

  function createAquarium({ canvas, roster, paused = false, onFeed }) {
    const ctx = canvas.getContext('2d');
    const fishes = [];
    const pellets = [];
    const bubbles = [];
    const ripples = [];
    let isPaused = Boolean(paused);
    let tick = 0;
    let pointerX = -1;
    let pointerY = -1;

    const plants = [
      { x: 34, blades: 5, maxH: 96, hue: '#2d6e4e' },
      { x: 64, blades: 4, maxH: 72, hue: '#38805b' },
      { x: 404, blades: 6, maxH: 108, hue: '#296346' },
      { x: 438, blades: 4, maxH: 78, hue: '#3b845e' },
    ];

    const pebbles = [
      { x: 56, y: 212, rx: 16, ry: 6, c: '#545b58' },
      { x: 80, y: 214, rx: 11, ry: 5, c: '#686f6b' },
      { x: 332, y: 213, rx: 18, ry: 6.5, c: '#4d5452' },
      { x: 356, y: 215, rx: 10, ry: 4.5, c: '#6b706b' },
    ];

    function syncRoster(nextRoster) {
      const counts = nextRoster || {};
      for (const s of SPECIES) {
        const want = Math.max(0, Math.min(5, Number(counts[s.id]) || 0));
        const current = fishes.filter((f) => f.speciesId === s.id);
        if (current.length < want) {
          for (let i = current.length; i < want; i += 1) {
            fishes.push(makeFishInstance(s.id));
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
      const x = Math.max(20, Math.min(WIDTH - 20, nx * WIDTH));
      const y = Math.max(14, Math.min(SAND_Y - 20, ny * HEIGHT));
      for (let i = 0; i < 3; i += 1) {
        pellets.push({
          x: x + (i - 1) * 8 + (Math.random() - 0.5) * 6,
          y: Math.max(14, y + i * 3),
          vy: 0.55 + Math.random() * 0.2,
          age: 0,
        });
      }
      ripples.push({ x, y: Math.min(22, y), r: 3, alpha: 0.75 });
      if (pellets.length > 30) pellets.splice(0, pellets.length - 30);
      render();
    }

    function step() {
      tick += 1;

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
          const chase = spec.speed * 2.1;
          f.vx += ((dx / dist) * chase - f.vx) * 0.14;
          f.vy += ((dy / dist) * chase - f.vy) * 0.14;
          if (Math.abs(dx) > 2) f.dir = dx >= 0 ? 1 : -1;
          speedMult = 2.1;

          if (dist < 11) {
            const idx = pellets.indexOf(target);
            if (idx !== -1) pellets.splice(idx, 1);
            if (onFeed) onFeed();
          }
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

        const pad = spec.len * 0.55 + 10;
        if (f.x < pad) {
          f.x = pad;
          f.dir = 1;
          f.vx = Math.abs(f.vx);
        } else if (f.x > WIDTH - pad) {
          f.x = WIDTH - pad;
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

      if (tick % 8 === 0) {
        bubbles.push({
          x: 62 + (Math.random() - 0.5) * 10,
          y: SAND_Y - 6,
          r: 1.4 + Math.random() * 2.1,
          vy: 0.75 + Math.random() * 0.45,
        });
      }
      for (let i = bubbles.length - 1; i >= 0; i -= 1) {
        const b = bubbles[i];
        b.y -= b.vy;
        b.x += Math.sin((tick + i) * 0.16) * 0.28;
        if (b.y < 14) bubbles.splice(i, 1);
      }

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        ripples[i].r += 1.4;
        ripples[i].alpha -= 0.04;
        if (ripples[i].alpha <= 0) ripples.splice(i, 1);
      }
    }

    function render() {
      const water = ctx.createLinearGradient(0, 0, 0, SAND_Y);
      water.addColorStop(0, '#1a5363');
      water.addColorStop(0.55, '#123b4a');
      water.addColorStop(1, '#0b242e');
      ctx.fillStyle = water;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Soft warm 6500K top hood light shafts
      ctx.save();
      const ray = ctx.createLinearGradient(0, 10, 0, SAND_Y);
      ray.addColorStop(0, 'rgba(255, 232, 186, 0.16)');
      ray.addColorStop(0.45, 'rgba(170, 232, 230, 0.08)');
      ray.addColorStop(1, 'rgba(170, 232, 242, 0)');
      ctx.fillStyle = ray;
      for (const rx of [78, 210, 340]) {
        ctx.beginPath();
        ctx.moveTo(rx, 10);
        ctx.lineTo(rx + 48, 10);
        ctx.lineTo(rx + 82, SAND_Y);
        ctx.lineTo(rx - 14, SAND_Y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Water surface shimmer line
      ctx.strokeStyle = 'rgba(182, 236, 245, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 16) {
        const sy = 11 + Math.sin(tick * 0.06 + x * 0.05) * 1.3;
        if (x === 0) ctx.moveTo(x, sy);
        else ctx.lineTo(x, sy);
      }
      ctx.stroke();

      // Driftwood centerpiece
      ctx.fillStyle = '#4b3424';
      ctx.beginPath();
      ctx.moveTo(155, SAND_Y + 2);
      ctx.quadraticCurveTo(212, SAND_Y - 26, 276, SAND_Y - 10);
      ctx.quadraticCurveTo(245, SAND_Y - 2, 295, SAND_Y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#634631';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(198, SAND_Y - 12);
      ctx.quadraticCurveTo(222, SAND_Y - 34, 246, SAND_Y - 38);
      ctx.stroke();

      // Aquatic ribbon plants
      for (let pIdx = 0; pIdx < plants.length; pIdx += 1) {
        const pl = plants[pIdx];
        for (let b = 0; b < pl.blades; b += 1) {
          const h = pl.maxH * (0.68 + (b % 3) * 0.15);
          const baseX = pl.x + (b - pl.blades * 0.5) * 5;
          const sway = Math.sin(tick * 0.045 + pIdx + b * 0.7) * 9;
          ctx.fillStyle = pl.hue;
          ctx.beginPath();
          ctx.moveTo(baseX - 3, SAND_Y + 2);
          ctx.quadraticCurveTo(baseX + sway * 0.45 - 3, SAND_Y - h * 0.55, baseX + sway, SAND_Y - h);
          ctx.quadraticCurveTo(baseX + sway * 0.45 + 3.5, SAND_Y - h * 0.55, baseX + 3, SAND_Y + 2);
          ctx.closePath();
          ctx.fill();
        }
      }

      // River sand bed
      const sand = ctx.createLinearGradient(0, SAND_Y - 4, 0, HEIGHT);
      sand.addColorStop(0, '#9c825c');
      sand.addColorStop(0.35, '#7a6447');
      sand.addColorStop(1, '#544330');
      ctx.fillStyle = sand;
      ctx.beginPath();
      ctx.moveTo(0, SAND_Y);
      ctx.quadraticCurveTo(WIDTH * 0.3, SAND_Y - 5, WIDTH * 0.62, SAND_Y + 1);
      ctx.quadraticCurveTo(WIDTH * 0.84, SAND_Y + 4, WIDTH, SAND_Y - 2);
      ctx.lineTo(WIDTH, HEIGHT);
      ctx.lineTo(0, HEIGHT);
      ctx.closePath();
      ctx.fill();

      // River pebbles
      for (const pb of pebbles) {
        ctx.fillStyle = pb.c;
        ctx.beginPath();
        ctx.ellipse(pb.x, pb.y, pb.rx, pb.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Air bubbles
      ctx.strokeStyle = 'rgba(205, 244, 250, 0.65)';
      ctx.lineWidth = 1;
      for (const b of bubbles) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sinking pellets
      for (const p of pellets) {
        ctx.fillStyle = '#df9c41';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fishes
      for (const f of fishes) {
        ctx.save();
        ctx.translate(f.x, f.y);
        const pitch = Math.max(-0.35, Math.min(0.35, f.vy * 0.18));
        if (f.dir < 0) {
          ctx.scale(-1, 1);
        }
        ctx.rotate(pitch);
        const speedAmp = Math.min(1.8, Math.hypot(f.vx, f.vy) / f.spec.speed);
        drawSingleFish(ctx, f.spec, f.phase, isPaused ? 0.25 : speedAmp);
        ctx.restore();
      }

      // Surface ripples
      for (const r of ripples) {
        ctx.strokeStyle = `rgba(206, 244, 250, ${r.alpha.toFixed(2)})`;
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
    };
  }

  window.AquariumEngine = {
    SPECIES,
    drawFishPreview,
    createAquarium,
  };
})();
