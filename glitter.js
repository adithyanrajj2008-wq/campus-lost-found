/* =========================================================
   Glitter effect for Campus Lost & Found
   - twinkling sparkles across every page
   - a sparkle trail that follows the mouse / finger
   - a small burst wherever you click or tap
   Runs on a transparent canvas that never blocks clicks.
   Turned off automatically for people who ask their device
   for reduced motion.
   ========================================================= */
(function () {
  'use strict';
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'glitter';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const COLORS = ['#FFD86B', '#FFF4C2', '#FFFFFF', '#FF9A76', '#A8ABFF', '#FFB3E6'];
  let W = 0, H = 0, dpr = 1;
  let stars = [];      // ambient twinkles
  let bits = [];       // trail + burst particles
  let last = performance.now();
  let lastTrail = 0;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const want = Math.min(90, Math.round((W * H) / 16000));
    while (stars.length < want) stars.push(newStar());
    stars.length = want;
  }

  function newStar() {
    return {
      x: rand(0, W), y: rand(0, H),
      r: rand(1.2, 3.4),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.6, 1.8),
      drift: rand(-6, 6),
      rise: rand(3, 10),
      color: pick(COLORS)
    };
  }

  // A four-pointed sparkle with a soft glow
  function sparkle(x, y, r, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 4;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2.4);
    ctx.quadraticCurveTo(x, y, x + r * 2.4, y);
    ctx.quadraticCurveTo(x, y, x, y + r * 2.4);
    ctx.quadraticCurveTo(x, y, x - r * 2.4, y);
    ctx.quadraticCurveTo(x, y, x, y - r * 2.4);
    ctx.fill();
  }

  function spawn(x, y, n, spread, power) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(power * 0.3, power);
      bits.push({
        x: x + rand(-spread, spread), y: y + rand(-spread, spread),
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.3,
        r: rand(1.2, 3), life: 0, max: rand(0.6, 1.2), color: pick(COLORS)
      });
    }
    if (bits.length > 260) bits.splice(0, bits.length - 260);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, W, H);

    // ambient twinkles
    for (const s of stars) {
      s.phase += s.speed * dt * 2;
      s.y -= s.rise * dt; s.x += s.drift * dt;
      if (s.y < -10) { s.y = H + 10; s.x = rand(0, W); }
      if (s.x < -10) s.x = W + 10; else if (s.x > W + 10) s.x = -10;
      const tw = Math.pow((Math.sin(s.phase) + 1) / 2, 3); // mostly dim, quick bright flashes
      sparkle(s.x, s.y, s.r * (0.6 + tw * 0.6), s.color, 0.15 + tw * 0.75);
    }

    // trail and burst particles
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.life += dt;
      if (b.life >= b.max) { bits.splice(i, 1); continue; }
      b.vy += 60 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const k = 1 - b.life / b.max;
      sparkle(b.x, b.y, b.r * (0.5 + k * 0.5), b.color, k);
    }

    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    if (!document.hidden) requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    const t = performance.now();
    if (t - lastTrail < 30) return;
    lastTrail = t;
    spawn(e.clientX, e.clientY, 2, 4, 40);
  }, { passive: true });
  window.addEventListener('pointerdown', (e) => spawn(e.clientX, e.clientY, 18, 2, 160), { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { last = performance.now(); requestAnimationFrame(frame); }
  });

  resize();
  requestAnimationFrame(frame);
})();
