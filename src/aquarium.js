(() => {
  const WIDTH = 480;
  const HEIGHT = 240;
  const SCALE = 2;
  const SAND_Y = 210;
  const WATER_Y = 17;
  const FRAME_MS = 1000 / 30;

  // Deterministic pseudo-random helper so rock pores, moss, and gravel look organic without flicker
  function mulberry32(seed) {
    let t = seed >>> 0;
    return () => {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  const SPECIES = [
    {
      id: 'neon',
      name: 'Neon Tetra',
      desc: 'Schooling biru elektrik dan ekor merah',
      len: 21,
      tall: 6.4,
      speed: 0.92,
      zone: [44, 142],
      tailLen: 6.5,
      schoolOffset: 0,
      base: '#bdcfd6',
      belly: '#eef4f7',
      fin: 'rgba(210, 236, 245, 0.52)',
    },
    {
      id: 'rummynose',
      name: 'Rummy Nose Tetra',
      desc: 'Schooling kepala merah dan ekor belang',
      len: 23,
      tall: 6.2,
      speed: 1.0,
      zone: [52, 152],
      tailLen: 7.2,
      schoolOffset: 1.8,
      base: '#cfd8dc',
      belly: '#f1f5f7',
      fin: 'rgba(224, 236, 242, 0.62)',
    },
    {
      id: 'ember',
      name: 'Ember Tetra',
      desc: 'Ikan mini tembaga oranye bergerombol',
      len: 17.5,
      tall: 5.8,
      speed: 0.86,
      zone: [58, 158],
      tailLen: 5.5,
      schoolOffset: 3.4,
      base: '#e3641e',
      belly: '#f49a4c',
      fin: 'rgba(242, 134, 62, 0.62)',
    },
    {
      id: 'rasbora',
      name: 'Rasbora Harlequin',
      desc: 'Tembaga mawar corak segitiga hitam',
      len: 22,
      tall: 7.2,
      speed: 0.88,
      zone: [42, 148],
      tailLen: 6.8,
      schoolOffset: 4.8,
      base: '#df7d56',
      belly: '#f5ccb8',
      fin: 'rgba(240, 146, 102, 0.62)',
    },
    {
      id: 'angel',
      name: 'Manfish Silver',
      desc: 'Sirip tinggi perak belang hitam',
      len: 30,
      tall: 17.5,
      speed: 0.6,
      zone: [46, 166],
      tailLen: 12,
      base: '#d8e1e6',
      belly: '#f2f6f7',
      fin: 'rgba(216, 228, 235, 0.68)',
    },
    {
      id: 'cory',
      name: 'Corydoras Panda',
      desc: 'Ikan dasar pembersih berpola panda',
      len: 25,
      tall: 8.8,
      speed: 0.68,
      zone: [176, 202],
      tailLen: 8,
      base: '#e4d4b7',
      belly: '#f3ebd8',
      fin: 'rgba(210, 194, 166, 0.72)',
    },
  ];

  const SCHOOLING_IDS = new Set(['neon', 'rummynose', 'ember', 'rasbora']);

  const SPECIES_MAP = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

  function drawSingleFish(ctx, spec, phase, wagAmp = 1, lampOn = true) {
    const L = spec.len;
    const H = spec.tall;
    const wag = Math.sin(phase) * 3.2 * wagAmp;
    const midBend = Math.sin(phase - 0.7) * 1.1 * wagAmp;
    const finFlutter = Math.cos(phase * 1.3) * 1.8 * wagAmp;
    const half = L * 0.5;

    ctx.save();
    if (!lampOn) ctx.globalAlpha = 0.88;

    // Translucent caudal fin with delicate rays
    ctx.fillStyle = spec.fin;
    ctx.beginPath();
    ctx.moveTo(-half + 2.5, midBend * 0.4);
    ctx.lineTo(-half - spec.tailLen, -H * 0.88 + wag);
    ctx.quadraticCurveTo(-half - spec.tailLen * 0.38, wag * 0.45, -half - spec.tailLen, H * 0.88 + wag);
    ctx.closePath();
    ctx.fill();

    if (spec.id === 'rummynose') {
      // Crisp black-and-white checkered/striped caudal tail of Rummy Nose Tetra
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#181c20';
      ctx.fillRect(-half - spec.tailLen - 1, -H * 0.85 + wag * 0.5, spec.tailLen + 2, 1.8);
      ctx.fillRect(-half - spec.tailLen - 1, wag * 0.4 - 0.8, spec.tailLen + 2, 1.7);
      ctx.fillRect(-half - spec.tailLen - 1, H * 0.55 + wag * 0.5, spec.tailLen + 2, 1.8);
      ctx.restore();
    }

    // Dorsal & anal fins
    ctx.fillStyle = spec.id === 'cory' ? (lampOn ? '#23201e' : '#12100f') : spec.fin;
    ctx.beginPath();
    if (spec.id === 'angel') {
      ctx.moveTo(2, -H * 0.46);
      ctx.quadraticCurveTo(-8, -H * 1.38, -16, -H * 1.52 + wag * 0.4);
      ctx.quadraticCurveTo(-10, -H * 0.55, -half + 5, -H * 0.18);
      ctx.moveTo(0, H * 0.46);
      ctx.quadraticCurveTo(-8, H * 1.4, -17, H * 1.58 + wag * 0.4);
      ctx.quadraticCurveTo(-10, H * 0.55, -half + 5, H * 0.18);
    } else {
      ctx.moveTo(3.5, -H * 0.46);
      ctx.quadraticCurveTo(-4, -H * 1.08, -10, -H * 0.44 + wag * 0.2);
      ctx.lineTo(-3.5, -H * 0.34);
      ctx.moveTo(-1.5, H * 0.44);
      ctx.quadraticCurveTo(-6.5, H * 0.88, -10.5, H * 0.34);
    }
    ctx.fill();

    // Organic streamlined body silhouette
    const bodyPath = new Path2D();
    bodyPath.moveTo(half, 0);
    bodyPath.bezierCurveTo(
      half * 0.56, -H * 0.68,
      -half * 0.28, -H * 0.6 + midBend * 0.4,
      -half + 2, -H * 0.16 + wag * 0.2
    );
    bodyPath.lineTo(-half + 2, H * 0.16 + wag * 0.2);
    bodyPath.bezierCurveTo(
      -half * 0.28, H * 0.64 + midBend * 0.4,
      half * 0.56, H * 0.68,
      half, 0
    );
    bodyPath.closePath();

    const grad = ctx.createLinearGradient(0, -H * 0.65, 0, H * 0.65);
    grad.addColorStop(0, lampOn ? spec.base : '#4f626b');
    grad.addColorStop(1, lampOn ? spec.belly : '#7a8e96');
    ctx.fillStyle = grad;
    ctx.fill(bodyPath);

    ctx.save();
    ctx.clip(bodyPath);

    if (spec.id === 'neon') {
      // Crimson posterior band + iridescent neon-cyan lateral stripe
      ctx.fillStyle = lampOn ? '#e62234' : '#8c1b28';
      ctx.beginPath();
      ctx.moveTo(1, 0.2);
      ctx.lineTo(-half, -0.4);
      ctx.lineTo(-half, H);
      ctx.lineTo(2, H);
      ctx.closePath();
      ctx.fill();

      const neonGrad = ctx.createLinearGradient(-half * 0.7, 0, half * 0.75, 0);
      neonGrad.addColorStop(0, '#00c8ff');
      neonGrad.addColorStop(0.6, '#3bf2ff');
      neonGrad.addColorStop(1, '#00aaff');
      ctx.fillStyle = neonGrad;
      ctx.beginPath();
      ctx.moveTo(half * 0.72, -0.9);
      ctx.quadraticCurveTo(0, -2.5, -half * 0.68, -0.8);
      ctx.lineTo(-half * 0.68, 0.8);
      ctx.quadraticCurveTo(0, -0.4, half * 0.72, 0.5);
      ctx.closePath();
      ctx.fill();
    } else if (spec.id === 'rummynose') {
      ctx.fillStyle = lampOn ? '#e3262e' : '#7a1c20';
      ctx.beginPath();
      ctx.ellipse(half * 0.68, 0, half * 0.44, H * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.id === 'ember') {
      ctx.fillStyle = lampOn ? 'rgba(255, 198, 120, 0.42)' : 'rgba(180, 120, 75, 0.25)';
      ctx.fillRect(-half * 0.45, -1, L * 0.52, 2);
    } else if (spec.id === 'rasbora') {
      // Iconic black triangular wedge of Harlequin Rasbora
      ctx.fillStyle = '#1b1d21';
      ctx.beginPath();
      ctx.moveTo(0.5, -H * 0.58);
      ctx.lineTo(-half + 1, 0);
      ctx.lineTo(-1, H * 0.46);
      ctx.closePath();
      ctx.fill();
    } else if (spec.id === 'angel') {
      ctx.fillStyle = 'rgba(22, 28, 32, 0.78)';
      ctx.fillRect(half * 0.32, -H, 2.2, H * 2);
      ctx.fillRect(-2, -H, 2.7, H * 2);
      ctx.fillRect(-half * 0.55, -H, 2, H * 2);
    } else if (spec.id === 'cory') {
      // Panda Corydoras eye band + peduncle spot
      ctx.fillStyle = '#1e1c1a';
      ctx.fillRect(half * 0.35, -H, 3.6, H * 2);
      ctx.beginPath();
      ctx.arc(-half * 0.65, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Natural dorsal olive/silver countershading sheen
    const dorsal = ctx.createLinearGradient(0, -H * 0.68, 0, -H * 0.05);
    dorsal.addColorStop(0, spec.id === 'neon' ? 'rgba(92, 118, 96, 0.45)' : 'rgba(255, 255, 255, 0.3)');
    dorsal.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = dorsal;
    ctx.fillRect(-half, -H, L, H);
    ctx.restore();

    // Subtle gill plate & translucent pectoral fin
    ctx.strokeStyle = 'rgba(18, 26, 30, 0.25)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(half * 0.36, 0.4, H * 0.28, Math.PI * 0.66, Math.PI * 1.34);
    ctx.stroke();

    ctx.fillStyle = 'rgba(240, 248, 252, 0.42)';
    ctx.beginPath();
    ctx.moveTo(half * 0.26, 1.2);
    ctx.quadraticCurveTo(half * 0.02, H * 0.42 + finFlutter * 0.5, -2, 2.2 + finFlutter * 0.3);
    ctx.closePath();
    ctx.fill();

    if (spec.id === 'cory') {
      ctx.strokeStyle = lampOn ? spec.base : '#6c767a';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(half - 0.8, 1.3);
      ctx.quadraticCurveTo(half + 2.8, 3.8, half + 1.4, 4.9);
      ctx.stroke();
    }

    // Layered eye with iris ring & catchlight
    const ex = half * 0.58;
    const ey = -H * 0.12;
    ctx.fillStyle = spec.id === 'neon' ? '#a6f0ff' : '#f2efe6';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f1417';
    ctx.beginPath();
    ctx.arc(ex + 0.3, ey, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 0.28, ey - 0.48, 0.48, 0, Math.PI * 2);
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
    bg.addColorStop(0, '#d8ecee');
    bg.addColorStop(1, '#98c4ce');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.54, h * 0.52);
    const scale = Math.min(1.08, 52 / (spec.len + spec.tailLen));
    ctx.scale(scale, scale);
    drawSingleFish(ctx, spec, 0.6, 0.35, true);
    ctx.restore();
  }

  // Build cached static layers: `back` (backdrop water) and `front` (hardscape, moss, epiphyte plants, sand & gravel)
  function buildStaticScenery(lampOn) {
    const back = document.createElement('canvas');
    back.width = WIDTH * SCALE;
    back.height = HEIGHT * SCALE;
    const bctx = back.getContext('2d');
    bctx.scale(SCALE, SCALE);

    if (lampOn) {
      const air = bctx.createLinearGradient(0, 0, 0, WATER_Y);
      air.addColorStop(0, '#f4f9fa');
      air.addColorStop(1, '#dcebef');
      bctx.fillStyle = air;
      bctx.fillRect(0, 0, WIDTH, WATER_Y);

      const water = bctx.createLinearGradient(0, WATER_Y, 0, SAND_Y);
      water.addColorStop(0, '#eaf4f6');
      water.addColorStop(0.38, '#d4e8ec');
      water.addColorStop(0.78, '#b6d5dc');
      water.addColorStop(1, '#96bec7');
      bctx.fillStyle = water;
      bctx.fillRect(0, WATER_Y, WIDTH, SAND_Y - WATER_Y);

      const backGlow = bctx.createRadialGradient(WIDTH * 0.52, 92, 16, WIDTH * 0.52, 110, 230);
      backGlow.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
      backGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      bctx.fillStyle = backGlow;
      bctx.fillRect(0, WATER_Y, WIDTH, SAND_Y - WATER_Y);
    } else {
      bctx.fillStyle = '#071116';
      bctx.fillRect(0, 0, WIDTH, WATER_Y);
      const darkWater = bctx.createLinearGradient(0, WATER_Y, 0, SAND_Y);
      darkWater.addColorStop(0, '#102630');
      darkWater.addColorStop(0.55, '#0b1b24');
      darkWater.addColorStop(1, '#061015');
      bctx.fillStyle = darkWater;
      bctx.fillRect(0, WATER_Y, WIDTH, SAND_Y - WATER_Y);
    }

    const front = document.createElement('canvas');
    front.width = WIDTH * SCALE;
    front.height = HEIGHT * SCALE;
    const ctx = front.getContext('2d');
    ctx.scale(SCALE, SCALE);
    const rand = mulberry32(42077);

    // Helper for craggy porous Ohko / Dragon Stone
    function paintOhkoStone(pts, baseHex, shadowHex, ridgeHex, poreHex) {
      ctx.save();
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }

      const g = ctx.createLinearGradient(minX, minY, maxX, maxY);
      g.addColorStop(0, ridgeHex);
      g.addColorStop(0.52, baseHex);
      g.addColorStop(1, shadowHex);
      ctx.fillStyle = g;
      ctx.fill();

      ctx.clip();

      // Diagonal Dragon Stone strata ridges (-32 deg)
      ctx.strokeStyle = shadowHex;
      ctx.lineWidth = 2.2;
      for (let sx = minX - 30; sx < maxX + 30; sx += 9) {
        ctx.beginPath();
        ctx.moveTo(sx, maxY + 8);
        ctx.lineTo(sx + 24, minY - 8);
        ctx.stroke();
      }
      ctx.strokeStyle = ridgeHex;
      ctx.lineWidth = 1.1;
      for (let sx = minX - 27; sx < maxX + 30; sx += 9) {
        ctx.beginPath();
        ctx.moveTo(sx, maxY + 8);
        ctx.lineTo(sx + 24, minY - 8);
        ctx.stroke();
      }

      // Characteristic porous clay pockets/cavities of Dragon Stone
      ctx.fillStyle = poreHex;
      const area = (maxX - minX) * (maxY - minY);
      const poreCount = Math.min(34, Math.floor(area / 95));
      for (let p = 0; p < poreCount; p += 1) {
        const px = minX + rand() * (maxX - minX);
        const py = minY + rand() * (maxY - minY);
        const rx = 1.4 + rand() * 3.2;
        const ry = 0.9 + rand() * 1.8;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, -0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const stoneBase = lampOn ? '#9b7248' : '#332619';
    const stoneDark = lampOn ? '#593d24' : '#1b130c';
    const stoneLight = lampOn ? '#c79b68' : '#4a3724';
    const stonePore = lampOn ? '#382414' : '#0f0a06';

    // 2. Background soil mound & secondary mid-stones
    ctx.fillStyle = lampOn ? '#362d24' : '#14110d';
    ctx.beginPath();
    ctx.moveTo(14, SAND_Y + 4);
    ctx.quadraticCurveTo(118, 172, 232, 198);
    ctx.quadraticCurveTo(356, 182, 462, SAND_Y + 4);
    ctx.closePath();
    ctx.fill();

    // Mid-right supporting Dragon Stone behind driftwood arm
    paintOhkoStone(
      [[308, 206], [316, 178], [344, 166], [368, 178], [374, 206]],
      lampOn ? '#87613c' : '#2b2015',
      stoneDark,
      lampOn ? '#b38858' : '#3d2d1e',
      stonePore
    );

    // 3. Sculptural Driftwood Hardscape (Rasamala + Spiderwood twigs)
    const woodDark = lampOn ? '#211812' : '#0e0a08';
    const woodMid = lampOn ? '#3d2b1f' : '#1b130e';
    const woodHi = lampOn ? '#6e4e37' : '#2b1f16';

    function drawBranch(pts, wStart, wEnd, col = woodDark) {
      ctx.fillStyle = col;
      const left = [];
      const right = [];
      for (let i = 0; i < pts.length; i += 1) {
        const [x, y] = pts[i];
        const t = i / Math.max(1, pts.length - 1);
        const r = (wStart * (1 - t) + wEnd * t) * 0.5;
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const ang = Math.atan2(next[1] - prev[1], next[0] - prev[0]) + Math.PI * 0.5;
        left.push([x + Math.cos(ang) * r, y + Math.sin(ang) * r]);
        right.unshift([x - Math.cos(ang) * r, y - Math.sin(ang) * r]);
      }
      ctx.beginPath();
      [...left, ...right].forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();

      const [sx, sy] = pts[0];
      const [ex, ey] = pts[pts.length - 1];
      ctx.beginPath();
      ctx.arc(sx, sy, wStart * 0.5, 0, Math.PI * 2);
      ctx.arc(ex, ey, wEnd * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main continuous gnarled trunk rising from left mound and curving smoothly across to the right
    const mainSpine = [
      [42, 198], [76, 170], [116, 144], [156, 124], [182, 124],
      [208, 148], [242, 170], [282, 172], [318, 152], [346, 122], [368, 88],
    ];
    drawBranch(mainSpine, 24, 2.2, woodDark);

    // Connected upper & secondary Spiderwood branches anchored inside the main spine
    drawBranch([[86, 164], [70, 130], [64, 94], [69, 66], [74, 52]], 9.5, 1.4);
    drawBranch([[67, 102], [54, 84], [48, 68]], 3.8, 1.0);
    drawBranch([[114, 144], [134, 104], [158, 70], [186, 46], [205, 32]], 10.5, 1.3);
    drawBranch([[154, 74], [146, 56], [150, 42]], 3.6, 0.9);
    drawBranch([[130, 114], [154, 98], [168, 84]], 4.5, 1.1);
    drawBranch([[176, 124], [202, 98], [228, 78], [256, 62], [274, 48]], 10, 1.3);
    drawBranch([[224, 82], [244, 80], [258, 74]], 4.0, 1.0);
    drawBranch([[204, 98], [214, 76], [226, 58]], 3.5, 0.9);
    drawBranch([[330, 138], [350, 130], [366, 118]], 4.5, 1.1);
    drawBranch([[246, 170], [286, 190], [336, 196], [386, 204], [418, 208]], 9.5, 2.4);

    // Bark grain highlights strictly following the continuous trunk spine (no floating wires)
    ctx.strokeStyle = woodHi;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.6;
    const barkCurves = [
      [[64, 178], [116, 142], [164, 123]],
      [[82, 168], [134, 136], [174, 126]],
      [[192, 134], [238, 169], [286, 170]],
      [[252, 170], [306, 158], [344, 124]],
    ];
    for (const [[x1, y1], [cx, cy], [x2, y2]] of barkCurves) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();
    }

    // 4. Foreground Dragon Stone Boulders (left cluster + hero right rock)
    paintOhkoStone(
      [[22, 210], [34, 180], [72, 168], [108, 178], [126, 208]],
      stoneBase,
      stoneDark,
      stoneLight,
      stonePore
    );
    paintOhkoStone(
      [[94, 212], [112, 186], [146, 182], [172, 198], [180, 212]],
      lampOn ? '#8c6440' : '#2d2015',
      stoneDark,
      stoneLight,
      stonePore
    );
    paintOhkoStone(
      [[346, 210], [356, 172], [392, 150], [428, 158], [450, 186], [446, 212]],
      lampOn ? '#ad804f' : '#3a2b1b',
      stoneDark,
      lampOn ? '#d9ad78' : '#4f3b26',
      stonePore
    );

    // 5. Fluffy Velvety Java / Weeping Moss cushions along driftwood branches
    function paintMossCluster(cx, cy, rx, ry) {
      const darkM = lampOn ? '#25521d' : '#11260e';
      const midM = lampOn ? '#438531' : '#1d3d16';
      const tipM = lampOn ? '#6ebe49' : '#2c5920';
      for (let i = 0; i < 26; i += 1) {
        const a = rand() * Math.PI * 2;
        const d = Math.sqrt(rand());
        const px = cx + Math.cos(a) * rx * d;
        const py = cy + Math.sin(a) * ry * d;
        ctx.fillStyle = py < cy - ry * 0.15 ? tipM : (i % 2 === 0 ? midM : darkM);
        ctx.beginPath();
        ctx.arc(px, py, 1.5 + rand() * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const mossPads = [
      [82, 156, 16, 6],
      [142, 86, 13, 5],
      [208, 96, 15, 5.5],
      [230, 78, 13, 4.8],
      [226, 168, 22, 6.5],
      [264, 172, 24, 6.5],
      [302, 162, 18, 5.5],
      [338, 136, 12, 4.5],
      [402, 176, 10, 4.5],
    ];
    for (const [mx, my, rx, ry] of mossPads) {
      paintMossCluster(mx, my, rx, ry);
    }

    // Static epiphyte rosettes (Anubias nana & Bucephalandra tucked into rock/wood crevices)
    function paintAnubiasRosette(ox, oy, count, scale, colA, colB) {
      for (let i = 0; i < count; i += 1) {
        const ang = -1.1 + (i / Math.max(1, count - 1)) * 2.2;
        const len = (14 + (i % 2) * 5) * scale;
        const wid = 6.2 * scale;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);
        ctx.fillStyle = i % 2 === 0 ? colA : colB;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-wid, -len * 0.35, -wid * 0.85, -len * 0.9, 0, -len);
        ctx.bezierCurveTo(wid * 0.85, -len * 0.9, wid, -len * 0.35, 0, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(18, 42, 18, 0.4)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.lineTo(0, -len * 0.86);
        ctx.stroke();
        ctx.restore();
      }
    }

    paintAnubiasRosette(
      96,
      180,
      5,
      1.25,
      lampOn ? '#3c7a34' : '#1a3617',
      lampOn ? '#569c49' : '#254520'
    );
    paintAnubiasRosette(
      142,
      192,
      6,
      0.78,
      lampOn ? '#2f6629' : '#142e12',
      lampOn ? '#48873d' : '#1f3d1b'
    );
    paintAnubiasRosette(
      348,
      192,
      5,
      0.82,
      lampOn ? '#36702f' : '#173315',
      lampOn ? '#529646' : '#23421f'
    );

    // 6. Natural Cosmetic Tan Sand Foreground + Shadow Transition + River Gravel Scatter
    const sand = ctx.createLinearGradient(0, SAND_Y - 4, 0, HEIGHT);
    if (lampOn) {
      sand.addColorStop(0, '#e3ca9b');
      sand.addColorStop(0.32, '#cbb07f');
      sand.addColorStop(0.75, '#ad905e');
      sand.addColorStop(1, '#856b42');
    } else {
      sand.addColorStop(0, '#4a3f2f');
      sand.addColorStop(0.5, '#362d21');
      sand.addColorStop(1, '#211b14');
    }
    ctx.fillStyle = sand;
    ctx.beginPath();
    ctx.moveTo(0, SAND_Y + 1);
    ctx.quadraticCurveTo(WIDTH * 0.28, SAND_Y - 4, WIDTH * 0.56, SAND_Y + 2);
    ctx.quadraticCurveTo(WIDTH * 0.82, SAND_Y + 4, WIDTH, SAND_Y - 1);
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Soft contact shadows under stones onto the sand
    ctx.fillStyle = lampOn ? 'rgba(48, 34, 18, 0.32)' : 'rgba(5, 5, 5, 0.45)';
    ctx.beginPath();
    ctx.ellipse(98, SAND_Y + 2, 78, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(392, SAND_Y + 2, 62, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fine sand grain stipple & multi-tone river pebbles along rock borders
    const pebbleTones = lampOn
      ? ['#8f8473', '#6e6456', '#b5aa96', '#544b40', '#9e8b70']
      : ['#38332c', '#292520', '#474138', '#1f1c18'];
    for (let i = 0; i < 115; i += 1) {
      const gx = 16 + rand() * (WIDTH - 32);
      // Concentrate pebbles near the rock-sand transition (y around SAND_Y - 2 .. SAND_Y + 9)
      const gy = SAND_Y - 2 + Math.pow(rand(), 1.3) * 12;
      const rx = 1.0 + rand() * 3.2;
      const ry = 0.7 + rand() * 1.6;
      ctx.fillStyle = pebbleTones[i % pebbleTones.length];
      ctx.beginPath();
      ctx.ellipse(gx, gy, rx, ry, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    return { back, front };
  }

  function makeFishInstance(speciesId, index = 0) {
    const spec = SPECIES_MAP[speciesId] || SPECIES[0];
    const [minY, maxY] = spec.zone;
    const baseCommon = {
      speciesId: spec.id,
      spec,
      depth: index % 3,
      depthTimer: 160 + Math.floor(Math.random() * 240),
      burstTimer: 0,
      burstCooldown: 60 + Math.floor(Math.random() * 190),
      burstMult: 1,
      strayTimer: 0,
      strayX: 200,
      strayY: 100,
    };
    if (SCHOOLING_IDS.has(speciesId)) {
      const seedX = 195 + ((spec.schoolOffset || 0) * 18) % 90;
      const seedY = (minY + maxY) * 0.5;
      return {
        ...baseCommon,
        x: seedX + ((index % 5) - 2) * 14 + (Math.random() - 0.5) * 8,
        y: seedY + ((index % 3) - 1) * 10 + (Math.random() - 0.5) * 6,
        vx: spec.speed,
        vy: (Math.random() - 0.5) * 0.2,
        dir: 1,
        phase: index * 0.85,
        wagSpeed: 0.2 + Math.random() * 0.04,
      };
    }
    const dir = Math.random() > 0.5 ? 1 : -1;
    return {
      ...baseCommon,
      x: 64 + Math.random() * (WIDTH - 140),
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
    const sceneDay = buildStaticScenery(true);
    const sceneNight = buildStaticScenery(false);

    const fishes = [];
    const pellets = [];
    const mist = [];
    const ripples = [];
    let isPaused = Boolean(paused);
    let isLampOn = Boolean(lampOn);
    let tick = 0;
    let pointerX = -1;
    let pointerY = -1;

    const floaters = Array.from({ length: 16 }, (_, i) => ({
      x: 22 + i * 25 + (i % 2) * 5,
      roots: [16 + (i % 3) * 9, 26 + (i % 4) * 6, 19 + ((i + 1) % 3) * 8, 13 + (i % 2) * 7],
      size: 5.5 + (i % 3) * 1.8,
    }));

    const backFerns = [
      // Left Java Fern & Bolbitis cluster
      { x: 28, y: 178, len: 88, w: 11, ang: -0.28, layer: 0 },
      { x: 42, y: 176, len: 108, w: 13, ang: -0.14, layer: 1 },
      { x: 56, y: 174, len: 118, w: 14, ang: 0.02, layer: 0 },
      { x: 70, y: 174, len: 98, w: 12, ang: 0.16, layer: 1 },
      { x: 86, y: 176, len: 84, w: 11, ang: 0.30, layer: 0 },
      // Right Vallisneria & Narrow-leaf Java Fern cluster
      { x: 356, y: 184, len: 96, w: 9, ang: -0.22, layer: 0 },
      { x: 372, y: 182, len: 124, w: 10, ang: -0.06, layer: 1 },
      { x: 388, y: 184, len: 112, w: 11, ang: 0.08, layer: 0 },
      { x: 404, y: 186, len: 102, w: 10, ang: 0.22, layer: 1 },
      { x: 422, y: 190, len: 86, w: 9.5, ang: 0.34, layer: 0 },
    ];

    const shrimps = [
      { baseX: 224, baseY: 164, range: 14, speed: 0.015, phase: 0.3 },
      { baseX: 266, baseY: 168, range: 12, speed: 0.018, phase: 2.2 },
      { baseX: 314, baseY: 204, range: 16, speed: 0.014, phase: 4.1 },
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
      const x = Math.max(24, Math.min(WIDTH - 44, nx * WIDTH));
      const y = Math.max(WATER_Y + 4, Math.min(SAND_Y - 22, ny * HEIGHT));
      for (let i = 0; i < 3; i += 1) {
        pellets.push({
          x: x + (i - 1) * 7 + (Math.random() - 0.5) * 5,
          y: Math.max(WATER_Y + 4, y + i * 3),
          vy: 0.52 + Math.random() * 0.2,
          age: 0,
        });
      }
      ripples.push({ x, y: Math.min(WATER_Y + 6, y), r: 3, alpha: 0.85 });
      if (pellets.length > 30) pellets.splice(0, pellets.length - 30);
      render();
    }

    const schoolStrayCooldown = {};

    function step() {
      tick += 1;

      const schoolGroups = {};
      for (const f of fishes) {
        if (SCHOOLING_IDS.has(f.speciesId)) {
          if (!schoolGroups[f.speciesId]) schoolGroups[f.speciesId] = [];
          schoolGroups[f.speciesId].push(f);
        }
      }

      // Rarely let 1 fish wander away from its school for a few seconds
      for (const [spId, mates] of Object.entries(schoolGroups)) {
        if (mates.length < 3) continue;
        if (mates.some((m) => m.strayTimer > 0)) continue;
        if (schoolStrayCooldown[spId] === undefined) {
          schoolStrayCooldown[spId] = 420 + Math.floor(Math.random() * 480);
        } else {
          schoolStrayCooldown[spId] -= 1;
        }
        if (schoolStrayCooldown[spId] <= 0 && pellets.length === 0) {
          const loner = mates[Math.floor(Math.random() * mates.length)];
          const [minY, maxY] = loner.spec.zone;
          loner.strayTimer = 170 + Math.floor(Math.random() * 110);
          loner.strayX = loner.x < WIDTH * 0.5 ? 270 + Math.random() * 120 : 50 + Math.random() * 120;
          loner.strayY = minY + Math.random() * (maxY - minY);
          loner.depth = Math.random() < 0.7 ? 0 : 1;
          schoolStrayCooldown[spId] = 750 + Math.floor(Math.random() * 700);
        }
      }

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

        // Random burst / dart timer for livelier natural motion
        if (f.burstTimer > 0) {
          f.burstTimer -= 1;
        } else {
          f.burstCooldown -= 1;
          if (f.burstCooldown <= 0) {
            f.burstTimer = 14 + Math.floor(Math.random() * 22);
            f.burstMult = 1.75 + Math.random() * 0.7;
            f.burstCooldown = 85 + Math.floor(Math.random() * 230);
            if (!SCHOOLING_IDS.has(f.speciesId) && Math.random() < 0.35) {
              f.dir *= -1;
            }
          }
        }

        // Occasional depth weave behind/in-front of plants & driftwood branches
        f.depthTimer -= 1;
        if (f.depthTimer <= 0 && f.strayTimer <= 0) {
          f.depth = Math.floor(Math.random() * 3);
          f.depthTimer = 170 + Math.floor(Math.random() * 260);
        }

        const burstScale = f.burstTimer > 0 ? f.burstMult : 1;
        const cruiseWave = 0.78 + Math.sin(tick * 0.025 + f.phase) * 0.25;
        let speedMult = burstScale;

        if (target) {
          f.strayTimer = 0;
          const dx = target.x - f.x;
          const dy = target.y - f.y;
          const dist = Math.hypot(dx, dy) || 1;
          const chase = spec.speed * 2.25;
          f.vx += ((dx / dist) * chase - f.vx) * 0.16;
          f.vy += ((dy / dist) * chase - f.vy) * 0.16;
          if (Math.abs(dx) > 2) f.dir = dx >= 0 ? 1 : -1;
          speedMult = 2.2;

          if (dist < 11) {
            const idx = pellets.indexOf(target);
            if (idx !== -1) pellets.splice(idx, 1);
            if (onFeed) onFeed();
          }
        } else if (f.strayTimer > 0) {
          f.strayTimer -= 1;
          const dx = f.strayX - f.x;
          const dy = f.strayY - f.y;
          const dist = Math.hypot(dx, dy) || 1;
          const loneSpeed = spec.speed * 1.15 * burstScale;
          f.vx += ((dx / dist) * loneSpeed - f.vx) * 0.07;
          f.vy += ((dy / dist) * loneSpeed * 0.65 - f.vy) * 0.07;
          if (Math.abs(f.vx) > 0.12) f.dir = f.vx >= 0 ? 1 : -1;
          if (dist < 18) {
            const [minY, maxY] = spec.zone;
            f.strayX = 60 + Math.random() * (WIDTH - 130);
            f.strayY = minY + Math.random() * (maxY - minY);
          }
        } else if (SCHOOLING_IDS.has(f.speciesId)) {
          const mates = (schoolGroups[f.speciesId] || [f]).filter((m) => m.strayTimer <= 0);
          const off = spec.schoolOffset || 0;
          const [minY, maxY] = spec.zone;
          const midY = (minY + maxY) * 0.5;
          const leaderX = 235 + Math.sin(tick * 0.0085 + off) * 135;
          const leaderY = midY + Math.sin(tick * 0.017 + off * 1.4) * 24;

          let sepX = 0;
          let sepY = 0;
          let avgVx = 0;
          let avgVy = 0;
          for (const other of mates) {
            avgVx += other.vx;
            avgVy += other.vy;
            if (other !== f) {
              const dx = f.x - other.x;
              const dy = f.y - other.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 0 && dist < 21) {
                sepX += (dx / dist) * (21 - dist) * 0.04;
                sepY += (dy / dist) * (21 - dist) * 0.04;
              }
            }
          }
          if (mates.length > 0) {
            avgVx /= mates.length;
            avgVy /= mates.length;
          }

          let goalX = leaderX;
          let goalY = leaderY;
          if (pointerX >= 0 && pointerX < WIDTH - 48 && pointerY > WATER_Y && pointerY < SAND_Y) {
            goalX = leaderX * 0.55 + pointerX * 0.45;
            goalY = leaderY * 0.6 + pointerY * 0.4;
          }

          const maxSp = spec.speed * 1.25 * burstScale * cruiseWave;
          const toGoalX = (goalX - f.x) * 0.016 * burstScale;
          const toGoalY = (goalY - f.y) * 0.02;
          const desiredVx = Math.max(-maxSp, Math.min(maxSp, toGoalX + avgVx * 0.55 + sepX));
          const desiredVy = Math.max(-0.75 * burstScale, Math.min(0.75 * burstScale, toGoalY + avgVy * 0.35 + sepY + Math.sin(tick * 0.05 + f.phase) * 0.14));

          f.vx += (desiredVx - f.vx) * (f.burstTimer > 0 ? 0.14 : 0.08);
          f.vy += (desiredVy - f.vy) * 0.09;
          if (Math.abs(f.vx) > 0.1) f.dir = f.vx >= 0 ? 1 : -1;
        } else {
          if (pointerX >= 0 && Math.hypot(pointerX - f.x, pointerY - f.y) < 88) {
            const dx = pointerX - f.x;
            if (Math.abs(dx) > 6) f.dir = dx >= 0 ? 1 : -1;
          } else if (Math.random() < 0.004) {
            f.dir *= -1;
          }
          const targetVx = f.dir * spec.speed * cruiseWave * burstScale;
          f.vx += (targetVx - f.vx) * (f.burstTimer > 0 ? 0.14 : 0.05);
          f.vy += (Math.sin(tick * 0.04 + f.phase) * 0.25 * burstScale - f.vy) * 0.08;
        }

        f.phase += f.wagSpeed * speedMult;
        f.x += f.vx;
        f.y += f.vy;

        const leftPad = spec.len * 0.55 + 14;
        const rightPad = spec.len * 0.55 + 46;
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
        if (p.y >= SAND_Y - 2.5) {
          p.y = SAND_Y - 2.5;
          p.vy = 0;
        }
        if (p.age > 540) pellets.splice(i, 1);
      }

      // Fine lily-pipe outflow stream + rising CO2 diffuser micro-pearls
      if (tick % 4 === 0) {
        mist.push({
          x: 416,
          y: 44 + (Math.random() - 0.5) * 6,
          vx: -0.95 - Math.random() * 0.55,
          vy: 0.08 - Math.random() * 0.28,
          r: 0.65 + Math.random() * 0.95,
          life: 52 + Math.random() * 26,
        });
      }
      if (tick % 6 === 0) {
        mist.push({
          x: 428 + (Math.random() - 0.5) * 5,
          y: 162,
          vx: -0.14 + (Math.random() - 0.5) * 0.14,
          vy: -0.85 - Math.random() * 0.35,
          r: 0.6 + Math.random() * 0.9,
          life: 95,
        });
      }
      for (let i = mist.length - 1; i >= 0; i -= 1) {
        const b = mist[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life -= 1;
        if (b.life <= 0 || b.y < WATER_Y + 1) mist.splice(i, 1);
      }

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        ripples[i].r += 1.4;
        ripples[i].alpha -= 0.04;
        if (ripples[i].alpha <= 0) ripples.splice(i, 1);
      }
    }

    function drawSwayingFern(f, idx) {
      const sway = Math.sin(tick * 0.032 + idx * 0.8) * 0.045;
      const col = isLampOn
        ? (f.layer === 0 ? '#3b782e' : '#589e43')
        : (f.layer === 0 ? '#183314' : '#24471d');

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.ang + sway);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-f.w * 0.65, -f.len * 0.28, -f.w * 1.05, -f.len * 0.72, 0, -f.len);
      ctx.bezierCurveTo(f.w * 1.05, -f.len * 0.72, f.w * 0.65, -f.len * 0.28, 0, 0);
      ctx.fill();

      ctx.strokeStyle = isLampOn ? 'rgba(220, 245, 190, 0.28)' : 'rgba(10, 24, 10, 0.4)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(0, -f.len * 0.88);
      ctx.stroke();
      ctx.restore();
    }

    function drawMidgroundCarpet() {
      // Dense Hairgrass & Staurogyne valley between driftwood and right stone
      const darkBlade = isLampOn ? '#3b7a2c' : '#183313';
      const brightBlade = isLampOn ? '#62ad47' : '#26471d';
      ctx.lineCap = 'round';
      for (let gx = 216; gx <= 352; gx += 3.5) {
        const seed = Math.sin(gx * 12.7) * 0.5 + 0.5;
        const gh = 15 + seed * 26;
        const lean = (seed - 0.5) * 9 + Math.sin(tick * 0.04 + gx * 0.08) * 2.6;
        ctx.strokeStyle = Math.round(gx) % 2 === 0 ? brightBlade : darkBlade;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(gx, SAND_Y - 2);
        ctx.quadraticCurveTo(gx + lean * 0.45, SAND_Y - gh * 0.55, gx + lean, SAND_Y - gh);
        ctx.stroke();
      }
    }

    function drawPipesAndGlassware() {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Rear stainless inflow J-pipe with precision intake slots
      ctx.strokeStyle = '#5c6970';
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(440, 148);
      ctx.lineTo(440, 13);
      ctx.arc(449, 13, 9, Math.PI, 0, false);
      ctx.lineTo(458, 168);
      ctx.stroke();

      ctx.strokeStyle = '#d4dfe6';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(438.8, 146);
      ctx.lineTo(438.8, 13);
      ctx.arc(449, 13, 9, Math.PI, 0, false);
      ctx.stroke();

      ctx.strokeStyle = '#262e33';
      ctx.lineWidth = 1.0;
      for (let sy = 124; sy <= 144; sy += 3) {
        ctx.beginPath();
        ctx.moveTo(437.5, sy);
        ctx.lineTo(442.5, sy);
        ctx.stroke();
      }

      // Front stainless outflow Lily Pipe curving over rim
      ctx.strokeStyle = '#6c7a82';
      ctx.lineWidth = 7.4;
      ctx.beginPath();
      ctx.moveTo(421, 44);
      ctx.lineTo(426, 44);
      ctx.quadraticCurveTo(430, 44, 430, 38);
      ctx.lineTo(430, 15);
      ctx.arc(443, 15, 13, Math.PI, 0, false);
      ctx.lineTo(456, 224);
      ctx.stroke();

      // Chrome specular highlight
      ctx.strokeStyle = '#f2f7fa';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(422, 42.5);
      ctx.lineTo(428.5, 42.5);
      ctx.lineTo(428.5, 15);
      ctx.arc(443, 15, 13, Math.PI, 0, false);
      ctx.stroke();

      // Flared glass lily nozzle mouth
      ctx.fillStyle = 'rgba(225, 244, 250, 0.45)';
      ctx.beginPath();
      ctx.ellipse(419, 44, 3.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ceramic CO2 diffuser near lower right
      ctx.strokeStyle = 'rgba(220, 240, 246, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(428, 165);
      ctx.lineTo(428, 186);
      ctx.stroke();
      ctx.fillStyle = '#f5f8fa';
      ctx.fillRect(424.5, 162, 7, 3.5);

      // Glass CO2 drop checker on upper right glass
      ctx.strokeStyle = 'rgba(225, 244, 250, 0.75)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(424, 88);
      ctx.lineTo(424, 67);
      ctx.arc(428.5, 67, 4.5, Math.PI, 0, false);
      ctx.lineTo(433, 76);
      ctx.stroke();
      ctx.fillStyle = isLampOn ? '#34ba6f' : '#1d613b';
      ctx.beginPath();
      ctx.arc(433, 79, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function renderFishLayer(targetDepth) {
      for (const f of fishes) {
        if ((f.depth ?? 2) !== targetDepth) continue;
        if (targetDepth === 2 && isLampOn && f.y > 158) {
          const prox = Math.max(0, 1 - (SAND_Y - f.y) / 56);
          ctx.fillStyle = `rgba(38, 28, 16, ${(prox * 0.22).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(f.x, SAND_Y + 2, f.spec.len * 0.36, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.save();
        ctx.translate(f.x, f.y);
        const depthScale = targetDepth === 0 ? 0.90 : (targetDepth === 1 ? 0.95 : 1);
        ctx.scale(depthScale, depthScale);
        const pitch = Math.max(-0.32, Math.min(0.32, f.vy * 0.18));
        if (f.dir < 0) ctx.scale(-1, 1);
        ctx.rotate(pitch);
        const speedAmp = Math.min(2.1, Math.hypot(f.vx, f.vy) / f.spec.speed);
        drawSingleFish(ctx, f.spec, f.phase, isPaused ? 0.25 : speedAmp, isLampOn);
        ctx.restore();
      }
    }

    function render() {
      ctx.save();
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

      const scene = isLampOn ? sceneDay : sceneNight;

      // 1. Frosted backlit water background
      ctx.drawImage(scene.back, 0, 0, WIDTH, HEIGHT);

      // 2. Soft overhead light shafts behind hardscape
      if (isLampOn) {
        const shift = Math.sin(tick * 0.025) * 12;
        const ray = ctx.createLinearGradient(0, WATER_Y, 0, SAND_Y);
        ray.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
        ray.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = ray;
        for (const rx of [62, 188, 314]) {
          ctx.beginPath();
          ctx.moveTo(rx + shift * 0.3, WATER_Y);
          ctx.lineTo(rx + 56 + shift * 0.3, WATER_Y);
          ctx.lineTo(rx + 88 + shift, SAND_Y);
          ctx.lineTo(rx - 14 + shift, SAND_Y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // 3. Deep background fish swimming behind all plants and driftwood
      renderFishLayer(0);

      // 4. Swaying background Java Fern, Vallisneria & midground Hairgrass
      for (let i = 0; i < backFerns.length; i += 1) {
        drawSwayingFern(backFerns[i], i);
      }
      drawMidgroundCarpet();

      // 5. Mid-depth fish weaving in front of rear plants, behind driftwood & Anubias
      renderFishLayer(1);

      // 6. Foreground Dragon Stones, unified Driftwood, Java Moss, Anubias & Sand/Gravel bed
      ctx.drawImage(scene.front, 0, 0, WIDTH, HEIGHT);

      // Detailed Red Cherry Shrimp grazing on moss & sand transition
      for (const sh of shrimps) {
        const sx = sh.baseX + Math.sin(tick * sh.speed + sh.phase) * sh.range;
        const sy = sh.baseY + Math.cos(tick * sh.speed * 2 + sh.phase) * 1.1;
        const sdir = Math.cos(tick * sh.speed + sh.phase) >= 0 ? 1 : -1;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(sdir, 1);
        ctx.fillStyle = isLampOn ? '#dc241f' : '#6e1714';
        ctx.beginPath();
        ctx.moveTo(4.5, 0.2);
        ctx.quadraticCurveTo(0.5, -2.6, -4.2, 0.4);
        ctx.lineTo(-5.6, 1.4);
        ctx.quadraticCurveTo(-1, 0.8, 4.5, 0.2);
        ctx.fill();
        ctx.strokeStyle = isLampOn ? 'rgba(255, 190, 180, 0.85)' : 'rgba(130, 70, 65, 0.6)';
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.moveTo(4.2, -0.2);
        ctx.quadraticCurveTo(7, -2.4, 9.2, -1.6);
        ctx.moveTo(4.2, 0.2);
        ctx.quadraticCurveTo(6.8, -0.5, 8.6, 0.8);
        ctx.stroke();
        ctx.restore();
      }

      // Floating Salvinia / Frogbit clusters with feathery dangling roots
      for (let i = 0; i < floaters.length; i += 1) {
        const fl = floaters[i];
        const bob = Math.sin(tick * 0.038 + i * 0.9) * 0.9;
        ctx.strokeStyle = isLampOn ? 'rgba(132, 168, 102, 0.62)' : 'rgba(58, 84, 52, 0.45)';
        ctx.lineWidth = 0.65;
        for (let rIdx = 0; rIdx < fl.roots.length; rIdx += 1) {
          const rx = fl.x + (rIdx - 1.5) * 2.4;
          const rLen = fl.roots[rIdx];
          const rSway = Math.sin(tick * 0.032 + i + rIdx) * 2.8;
          ctx.beginPath();
          ctx.moveTo(rx, WATER_Y + 1.5 + bob);
          ctx.quadraticCurveTo(rx + rSway * 0.5, WATER_Y + rLen * 0.55, rx + rSway, WATER_Y + rLen);
          ctx.stroke();
        }
        ctx.fillStyle = isLampOn ? '#5da83b' : '#294d1d';
        ctx.beginPath();
        ctx.ellipse(fl.x - 2.2, WATER_Y + 0.4 + bob, fl.size * 0.72, 2.2, -0.15, 0, Math.PI * 2);
        ctx.ellipse(fl.x + 2.4, WATER_Y + 0.6 + bob, fl.size * 0.68, 2.1, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isLampOn ? '#8be05e' : '#3a6b29';
        ctx.beginPath();
        ctx.ellipse(fl.x, WATER_Y - 0.6 + bob, fl.size * 0.6, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sinking food pellets
      for (const p of pellets) {
        ctx.fillStyle = '#d47922';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Foreground fish swimming in front of driftwood and plants
      renderFishLayer(2);

      // Fine CO2 & outflow micro-bubbles
      ctx.fillStyle = isLampOn ? 'rgba(255, 255, 255, 0.78)' : 'rgba(175, 222, 235, 0.42)';
      for (const b of mist) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Water meniscus shimmer line
      ctx.strokeStyle = isLampOn ? 'rgba(255, 255, 255, 0.85)' : 'rgba(128, 184, 198, 0.38)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 12) {
        const sy = WATER_Y + Math.sin(tick * 0.055 + x * 0.045) * 0.85;
        if (x === 0) ctx.moveTo(x, sy);
        else ctx.lineTo(x, sy);
      }
      ctx.stroke();

      // Stainless steel pipes & CO2 glassware on right rim
      drawPipesAndGlassware();

      // Feeding surface ripples
      for (const r of ripples) {
        ctx.strokeStyle = isLampOn
          ? `rgba(255, 255, 255, ${r.alpha.toFixed(2)})`
          : `rgba(175, 225, 238, ${r.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rimless low-iron glass side edge tint (ADA style)
      ctx.fillStyle = isLampOn ? 'rgba(140, 206, 196, 0.26)' : 'rgba(40, 82, 88, 0.22)';
      ctx.fillRect(0, 0, 3, HEIGHT);
      ctx.fillRect(WIDTH - 3, 0, 3, HEIGHT);

      ctx.restore();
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
