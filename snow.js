/* Falling snow — canvas based, theme aware, pauses when hidden.
   Runs while body.christmas-active is set (removed automatically at New Year). */
(function () {
  var body = document.body;
  if (!body.classList.contains("christmas-active")) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KEY = "akkhara_snow";
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var enabled = saved ? saved === "on" : !reduce;

  var canvas = document.createElement("canvas");
  canvas.id = "snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  body.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "snow-toggle";
  btn.title = "Turn snow on or off";
  body.appendChild(btn);

  var w = 0, h = 0, dpr = 1, flakes = [], raf = 0, last = 0, t = 0, wind = 0;

  function count() {
    var n = Math.round((w * h) / 9000);
    return Math.max(40, Math.min(n, 160));
  }

  function make(initial) {
    var depth = Math.random();            // 0 far .. 1 near
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : -10 - Math.random() * 40,
      r: 1 + depth * 3.2,                 // radius
      vy: 18 + depth * 55,                // px / second
      sway: 6 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.8,
      a: 0.35 + depth * 0.55,
      soft: depth > 0.82                  // nearest flakes get a soft blur
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = count();
    while (flakes.length < n) flakes.push(make(true));
    if (flakes.length > n) flakes.length = n;
  }

  function dark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    t += dt;
    wind = Math.sin(t * 0.25) * 14;       // slow gusts left/right
    ctx.clearRect(0, 0, w, h);

    var isDark = dark();
    var rgb = isDark ? "255,255,255" : "92,140,168";
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt;
      f.x += (Math.sin(t * f.speed + f.phase) * f.sway + wind * (f.r / 4)) * dt;
      if (f.y - f.r > h) { flakes[i] = make(false); continue; }
      if (f.x < -10) f.x = w + 10;
      else if (f.x > w + 10) f.x = -10;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fillStyle = "rgba(" + rgb + "," + (isDark ? f.a : f.a * 0.75) + ")";
      if (f.soft) { ctx.shadowColor = "rgba(" + rgb + ",0.9)"; ctx.shadowBlur = 6; }
      else ctx.shadowBlur = 0;
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    if (body.classList.contains("hny-active")) stop(true);
  }

  function start() {
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop(clear) {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (clear) ctx.clearRect(0, 0, w, h);
  }

  function render() {
    btn.setAttribute("aria-pressed", String(enabled));
    btn.textContent = enabled ? "❄ Snow: on" : "❄ Snow: off";
    canvas.style.display = enabled ? "block" : "none";
    if (enabled) start(); else stop(true);
  }

  btn.addEventListener("click", function () {
    enabled = !enabled;
    try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) {}
    render();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(false);
    else if (enabled && !body.classList.contains("hny-active")) start();
  });

  window.addEventListener("resize", resize);
  resize();
  render();

  // Hide the toggle once the Christmas theme ends
  setInterval(function () {
    if (!body.classList.contains("christmas-active")) {
      btn.remove();
      canvas.remove();
      stop(false);
    }
  }, 2000);
})();
