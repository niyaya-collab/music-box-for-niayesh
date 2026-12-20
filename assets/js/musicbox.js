(() => {
  'use strict';

  const box = document.getElementById('box');
  const boxBtn = document.getElementById('openBtn');
  const btnTxt = document.getElementById('openBtnTxt');
  const medal = document.getElementById('medal');
  const medalImg = document.getElementById('medalImg');
  const dotsWrap = document.getElementById('dots');
  const hint = document.getElementById('hint');
  const audio = document.getElementById('music');

  const PHOTOS = [
    { src: 'assets/photos/niayesh-1.jpg', alt: 'نیایش' },
    { src: 'assets/photos/niayesh-2.jpg', alt: 'نیایش' },
    { src: 'assets/photos/niayesh-3.jpg', alt: 'نیایش' },
    { src: 'assets/photos/niayesh-4.jpg', alt: 'نیایش' }
  ];
  const VOL = 0.72;
  let photoIdx = 0;
  let isOpen = false;
  let fadeRaf = 0;

  /* ---------- photo dots ---------- */
  PHOTOS.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot' + (i === 0 ? ' active' : '');
    b.textContent = i === 0 ? '♥' : '♡';
    b.setAttribute('aria-label', 'عکس ' + (i + 1));
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      setPhoto(i, true);
    });
    dotsWrap.appendChild(b);
  });
  const dots = Array.from(dotsWrap.children);

  function setPhoto(i, burst) {
    if (i === photoIdx) return;
    photoIdx = i;
    const p = PHOTOS[i];
    medalImg.classList.remove('swap');
    void medalImg.offsetWidth;
    medalImg.src = p.src;
    medalImg.alt = p.alt;
    medalImg.classList.add('swap');
    dots.forEach((d, k) => {
      d.classList.toggle('active', k === i);
      d.textContent = k === i ? '♥' : '♡';
    });
    if (burst) sparkleBurst(medalCenter(), 12, true);
  }
  function nextPhoto() {
    setPhoto((photoIdx + 1) % PHOTOS.length, true);
  }

  /* ---------- music ---------- */
  function fadeTo(target, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = audio.volume;
    const t0 = performance.now();
    const dur = Math.max(1, ms);
    function step(now) {
      const k = Math.min(1, (now - t0) / dur);
      const eased = k * (2 - k);
      audio.volume = Math.max(0, Math.min(1, from + (target - from) * eased));
      if (k < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else if (done) {
        done();
      }
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function startMusic() {
    if (!audio.paused && audio.volume > 0.02) {
      fadeTo(VOL, 600);
      return;
    }
    try { audio.volume = 0; } catch (e) {}
    let p = null;
    try { p = audio.play(); } catch (e) { p = null; }
    if (p && p.then) {
      p.then(() => fadeTo(VOL, 1600)).catch(() => {});
    } else {
      fadeTo(VOL, 1600);
    }
  }
  function stopMusic() {
    fadeTo(0, 650, () => {
      try { audio.pause(); } catch (e) {}
    });
  }

  /* ---------- open / close ---------- */
  function openBox() {
    if (isOpen) return;
    isOpen = true;
    box.classList.add('open');
    document.body.classList.add('open');
    box.setAttribute('aria-expanded', 'true');
    boxBtn.classList.add('is-open');
    boxBtn.setAttribute('aria-expanded', 'true');
    btnTxt.textContent = 'ببندش';
    hint.textContent = 'عکسِ نیایش رو بزن تا عوض شه ♡';
    startMusic();
    sparkleBurst(boxCenter(), 30, false);
  }
  function closeBox() {
    if (!isOpen) return;
    isOpen = false;
    box.classList.remove('open');
    document.body.classList.remove('open');
    box.setAttribute('aria-expanded', 'false');
    boxBtn.classList.remove('is-open');
    boxBtn.setAttribute('aria-expanded', 'false');
    btnTxt.textContent = 'بازش کن';
    hint.textContent = 'روی جعبه بزن تا باز شه ♡';
    stopMusic();
  }
  function toggleBox() {
    if (isOpen) closeBox(); else openBox();
  }

  box.addEventListener('click', toggleBox);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleBox();
    }
  });
  boxBtn.addEventListener('click', toggleBox);
  medal.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen) nextPhoto(); else openBox();
  });
  medal.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (isOpen) nextPhoto(); else openBox();
    }
  });

  /* ---------- canvas: petals, twinkles, sparkles ---------- */
  const cv = document.getElementById('fx');
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function rnd(a, b) { return a + Math.random() * (b - a); }

  const PETAL_COLORS = [
    'rgba(226,200,255,', 'rgba(199,165,250,', 'rgba(246,226,255,',
    'rgba(247,190,232,', 'rgba(184,146,246,'
  ];
  const petals = [];
  function newPetal(init) {
    return {
      x: rnd(0, W),
      y: init ? rnd(0, H) : rnd(-60, -10),
      size: rnd(4, 9),
      vy: rnd(14, 32) * (reduce ? 0.4 : 1),
      amp: rnd(10, 30),
      f: rnd(0.25, 0.7),
      ph: rnd(0, 6.28),
      rot: rnd(0, 6.28),
      vr: rnd(-0.5, 0.5),
      col: PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0],
      a: rnd(0.28, 0.58)
    };
  }
  const PETAL_N = reduce ? 10 : 26;
  for (let i = 0; i < PETAL_N; i++) petals.push(newPetal(true));

  const twinkles = [];
  for (let i = 0; i < 26; i++) {
    twinkles.push({ x: rnd(0, W), y: rnd(0, H), s: rnd(0.8, 2.2), ph: rnd(0, 6.28), sp: rnd(0.4, 1.4) });
  }

  const sparks = [];
  function boxCenter() {
    const r = box.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.34 };
  }
  function medalCenter() {
    const r = medal.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function sparkleBurst(c, n, soft) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2);
      const sp = rnd(30, 140) * (soft ? 0.5 : 1);
      const r = Math.random();
      sparks.push({
        x: c.x + rnd(-14, 14),
        y: c.y + rnd(-10, 10),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - rnd(10, 40),
        life: 0,
        max: rnd(0.7, 1.5),
        size: rnd(2.2, 5.4),
        col: r < 0.55 ? '255,220,150' : (r < 0.8 ? '236,206,255' : '255,170,225')
      });
    }
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.7, p.size * 0.95, p.size * 0.5, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.95, p.size * 0.5, -p.size * 0.9, -p.size * 0.7, 0, -p.size);
    ctx.fillStyle = p.col + p.a + ')';
    ctx.fill();
    ctx.restore();
  }

  function drawSpark(s) {
    const k = s.life / s.max;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k));
    ctx.fillStyle = 'rgba(' + s.col + ',1)';
    ctx.shadowColor = 'rgba(' + s.col + ',.9)';
    ctx.shadowBlur = 10;
    const r = s.size * (1 - k * 0.45);
    ctx.beginPath();
    ctx.moveTo(0, -r * 2);
    ctx.quadraticCurveTo(r * 0.35, -r * 0.35, r * 2, 0);
    ctx.quadraticCurveTo(r * 0.35, r * 0.35, 0, r * 2);
    ctx.quadraticCurveTo(-r * 0.35, r * 0.35, -r * 2, 0);
    ctx.quadraticCurveTo(-r * 0.35, -r * 0.35, 0, -r * 2);
    ctx.fill();
    ctx.restore();
  }

  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    for (const s of twinkles) {
      const a = 0.22 + 0.5 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
      ctx.fillStyle = 'rgba(235,220,255,' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.s, 0, 6.2832);
      ctx.fill();
    }
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.y += p.vy * dt;
      p.x += Math.sin(t * p.f + p.ph) * p.amp * dt;
      p.rot += p.vr * dt;
      if (p.y > H + 24) {
        petals[i] = newPetal(false);
        continue;
      }
      drawPetal(p);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.max) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 1 - 1.6 * dt;
      s.vy = s.vy * (1 - 0.8 * dt) + 26 * dt;
      drawSpark(s);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
