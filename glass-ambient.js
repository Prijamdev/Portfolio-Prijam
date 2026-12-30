/*!
 * glass-ambient.js — white glass light layer.
 * A fixed canvas behind the page draws slow drifting soft light, floating
 * dust, a soft spotlight that follows the pointer, and tiny white glints
 * that drop off the pointer as it moves. No dependencies. Visitors who ask
 * for reduced motion get one still frame and no pointer effects.
 */
(() => {
  const CONFIG = {
    orbs: 6,                 // soft drifting light patches
    orbAlpha: 0.085,         // how bright each patch is
    orbSize: 0.52,           // patch radius as a fraction of the smaller viewport side
    dust: 46,                // floating dust specks
    dustRadius: 140,         // px around the cursor where dust is gently pushed
    dustPush: 42,            // push strength
    spotlightRadius: 280,    // px radius of the soft light that follows the pointer
    spotlightAlpha: 0.085,
    sparkleSpacing: 18,      // px the pointer travels between glints
    sparkleLife: 900,        // ms a glint lasts
    sparkleMax: 90,          // cap on live glints
    maxDpr: 2
  };

  const canvas = document.querySelector("#ambientCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionQuery.matches;
  let W = 0;
  let H = 0;
  let raf = 0;
  let lastTime = 0;
  let time = 0;

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    tx: window.innerWidth * 0.5,
    ty: window.innerHeight * 0.5,
    lastX: window.innerWidth * 0.5,
    lastY: window.innerHeight * 0.5,
    seen: false
  };

  const orbs = [];
  const dust = [];
  const sparkles = [];

  const rand = (min, max) => min + Math.random() * (max - min);

  /* ---------- Soft radial sprite (drawn fast at any size) ---------- */
  const makeGlow = (size) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.45, "rgba(255, 255, 255, 0.35)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  };
  const glow = makeGlow(128);
  const orbSprites = new Map();

  const makeOrbSprite = (radius) => {
    const size = Math.max(8, Math.min(512, Math.round(radius * 2)));
    return makeGlow(size);
  };

  /* ---------- Build the particles ---------- */
  const seed = () => {
    orbs.length = 0;
    dust.length = 0;
    sparkles.length = 0;

    const base = Math.min(W, H) * CONFIG.orbSize;
    for (let i = 0; i < CONFIG.orbs; i += 1) {
      const radius = base * rand(0.55, 1.05);
      orbs.push({
        x: rand(0, W),
        y: rand(0, H),
        r: radius,
        vx: rand(-0.018, 0.018) * W / 60,
        vy: rand(-0.014, 0.014) * H / 60,
        phase: rand(0, Math.PI * 2),
        pulse: rand(0.0004, 0.0009),
        alpha: rand(0.6, 1) * CONFIG.orbAlpha,
        sprite: makeOrbSprite(radius)
      });
    }

    for (let i = 0; i < CONFIG.dust; i += 1) {
      dust.push({
        x: rand(0, W),
        y: rand(0, H),
        vx: rand(-0.08, 0.08),
        vy: rand(-0.12, 0.04),
        r: rand(0.6, 1.9),
        a: rand(0.08, 0.34),
        phase: rand(0, Math.PI * 2)
      });
    }
  };

  const resize = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    if (reduced) draw(false);
  };

  /* ---------- Pointer ---------- */
  const addGlint = (x, y) => {
    if (sparkles.length >= CONFIG.sparkleMax) sparkles.shift();
    sparkles.push({
      x: x + rand(-3, 3),
      y: y + rand(-3, 3),
      r: rand(1.4, 3.4),
      born: time,
      life: CONFIG.sparkleLife * rand(0.7, 1.15)
    });
  };

  const onMove = (event) => {
    if (event.pointerType === "touch") return;
    pointer.tx = event.clientX;
    pointer.ty = event.clientY;
    if (!pointer.seen) {
      pointer.seen = true;
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
      pointer.lastX = pointer.tx;
      pointer.lastY = pointer.ty;
    }

    const dx = pointer.tx - pointer.lastX;
    const dy = pointer.ty - pointer.lastY;
    const dist = Math.hypot(dx, dy);
    if (dist >= CONFIG.sparkleSpacing) {
      const steps = Math.min(6, Math.floor(dist / CONFIG.sparkleSpacing));
      for (let s = 1; s <= steps; s += 1) {
        addGlint(pointer.lastX + (dx * s) / steps, pointer.lastY + (dy * s) / steps);
      }
      pointer.lastX = pointer.tx;
      pointer.lastY = pointer.ty;
    }
  };

  /* ---------- Draw one frame ---------- */
  const draw = (animate) => {
    ctx.clearRect(0, 0, W, H);

    // Soft light patches.
    ctx.globalCompositeOperation = "lighter";
    for (const o of orbs) {
      if (animate) {
        o.x += o.vx;
        o.y += o.vy;
        if (o.x < -o.r) o.x = W + o.r;
        if (o.x > W + o.r) o.x = -o.r;
        if (o.y < -o.r) o.y = H + o.r;
        if (o.y > H + o.r) o.y = -o.r;
      }
      const pulse = animate ? 0.82 + 0.18 * Math.sin(time * o.pulse + o.phase) : 1;
      ctx.globalAlpha = o.alpha * pulse;
      ctx.drawImage(o.sprite, o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
    }

    // Dust specks, pushed gently by the pointer.
    ctx.globalAlpha = 1;
    for (const d of dust) {
      if (animate) {
        d.x += d.vx;
        d.y += d.vy;
        d.phase += 0.01;
        d.x += Math.sin(d.phase) * 0.06;
        if (d.y < -4) { d.y = H + 4; d.x = rand(0, W); }
        if (d.y > H + 4) { d.y = -4; d.x = rand(0, W); }
        if (d.x < -4) d.x = W + 4;
        if (d.x > W + 4) d.x = -4;

        if (pointer.seen) {
          const px = d.x - pointer.x;
          const py = d.y - pointer.y;
          const dist = Math.hypot(px, py);
          if (dist < CONFIG.dustRadius && dist > 0.01) {
            const force = (1 - dist / CONFIG.dustRadius) * CONFIG.dustPush * 0.012;
            d.x += (px / dist) * force;
            d.y += (py / dist) * force;
          }
        }
      }
      ctx.globalAlpha = d.a * (animate ? 0.75 + 0.25 * Math.sin(d.phase) : 1);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pointer spotlight.
    if (animate && !reduced && pointer.seen) {
      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;
      const R = CONFIG.spotlightRadius;
      ctx.globalAlpha = CONFIG.spotlightAlpha;
      ctx.drawImage(glow, pointer.x - R, pointer.y - R, R * 2, R * 2);

      // Glints shed along the pointer path.
      for (let i = sparkles.length - 1; i >= 0; i -= 1) {
        const s = sparkles[i];
        const age = (time - s.born) / s.life;
        if (age >= 1) { sparkles.splice(i, 1); continue; }
        const fade = 1 - age;
        ctx.globalAlpha = fade * 0.75;
        const size = s.r * (1.2 + age * 1.6) * 4;
        ctx.drawImage(glow, s.x - size / 2, s.y - size / 2, size, size);
        ctx.globalAlpha = fade;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (1 - age * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  /* ---------- Loop ---------- */
  const tick = (now) => {
    raf = 0;
    const delta = Math.min(64, now - lastTime || 16);
    lastTime = now;
    time += delta;
    draw(true);
    if (!reduced && !document.hidden) raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (reduced) { draw(false); return; }
    if (!raf) raf = requestAnimationFrame((now) => { lastTime = now; tick(now); });
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  motionQuery.addEventListener?.("change", (event) => {
    reduced = event.matches;
    stop();
    start();
  });

  resize();
  start();
})();
