/* New Year 2027 — golden fireworks. Runs while body.newyear-active is set.
   Pauses when the tab is hidden; the toggle remembers the visitor's choice. */
(function () {
  var body = document.body;
  if (!body.classList.contains("newyear-active")) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KEY = "akkhara_fx";
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var enabled = saved ? saved === "on" : !reduce;

  var canvas = document.createElement("canvas");
  canvas.id = "fx-canvas";
  canvas.setAttribute("aria-hidden", "true");
  body.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "fx-toggle";
  btn.title = "Turn fireworks on or off";
  body.appendChild(btn);

  var COLORS = ["#ffd700", "#fff4c7", "#ff5c8a", "#5cd6ff", "#8dff9e", "#c9a7ff", "#ffffff"];
  var w = 0, h = 0, dpr = 1, parts = [], raf = 0, last = 0, nextBurst = 0;

  function resize() {
    dpr = 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var MAX_PARTS = 500;

  function burst(x, y, big) {
    if (parts.length > MAX_PARTS) return;
    var n = big ? 45 : 26;
    var main = COLORS[Math.floor(Math.random() * COLORS.length)];
    var mixed = Math.random() < 0.4;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = (big ? 130 : 75) * (0.35 + Math.random() * 0.65);
      parts.push({
        x: x, y: y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0, max: 0.9 + Math.random() * 0.9,
        r: 1 + Math.random() * 1.8,
        c: mixed ? COLORS[Math.floor(Math.random() * COLORS.length)] : main
      });
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;

    if (!enabled && parts.length === 0) { stop(true); return; }
    if (enabled && now >= nextBurst && parts.length < MAX_PARTS) {
      burst(w * (0.15 + Math.random() * 0.7), h * (0.1 + Math.random() * 0.4), Math.random() < 0.5);
      nextBurst = now + 1300 + Math.random() * 1600;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life += dt;
      if (p.life > p.max) { parts.splice(i, 1); continue; }
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 60 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = 1 - p.life / p.max;
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function start() {
    canvas.style.display = "block";
    if (raf) return;
    last = 0;
    nextBurst = performance.now() + 600;
    raf = requestAnimationFrame(frame);
  }

  function stop(clear) {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    parts = [];
    if (clear) ctx.clearRect(0, 0, w, h);
  }

  function render() {
    btn.setAttribute("aria-pressed", String(enabled));
    btn.textContent = enabled ? "✨ Fireworks: on" : "✨ Fireworks: off";
    if (enabled) start();
  }

  btn.addEventListener("click", function () {
    enabled = !enabled;
    try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) {}
    render();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(false);
    else if (enabled) start();
  });

  // Click effect: a small gold burst where the visitor clicks
  document.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    if (parts.length > MAX_PARTS) return;
    burst(e.clientX, e.clientY, false);
    start();
  });

  // Cursor trail: a few tiny gold sparks, throttled so it stays light
  var lastTrail = 0;
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    var t = performance.now();
    if (t - lastTrail < 45 || parts.length > MAX_PARTS) return;
    lastTrail = t;
    parts.push({
      x: e.clientX, y: e.clientY,
      vx: (Math.random() - 0.5) * 16, vy: (Math.random() - 0.5) * 16 + 10,
      life: 0, max: 0.45 + Math.random() * 0.25,
      r: 1 + Math.random() * 0.8,
      c: Math.random() < 0.7 ? "#ffd700" : "#fff4c7"
    });
    start();
  });

  window.addEventListener("resize", resize);
  resize();
  render();
})();
