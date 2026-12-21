(function () {
  const target = new Date("2027-01-01T00:00:00+06:30").getTime();
  const body = document.body;

  function activate() {
    if (body.classList.contains("hny-active")) return;
    body.classList.remove("christmas-active");
    body.classList.add("hny-active");

    const cel = document.getElementById("hny-celebration");
    if (cel) cel.hidden = false;

    const container = document.getElementById("hny-confetti");
    if (container) {
      const colors = ["#ff3b3b", "#ffd700", "#3bff6f", "#3b8bff", "#ff3bff", "#ffffff"];
      for (let i = 0; i < 80; i++) {
        const span = document.createElement("span");
        span.className = "hny-confetti-piece";
        span.style.left = Math.random() * 100 + "vw";
        span.style.animationDelay = Math.random() * 4 + "s";
        span.style.animationDuration = 3 + Math.random() * 3 + "s";
        span.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        container.appendChild(span);
      }
    }
  }

  function check() {
    if (Date.now() >= target) activate();
  }

  check();
  setInterval(check, 1000);
})();
