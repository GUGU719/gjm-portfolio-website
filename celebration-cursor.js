(() => {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["#e4ff57", "#7f83e9", "#4c4ac5", "#edf0ff", "#72d9cf"];
  const maxParticles = 140;
  const particles = [];
  let canvas = null;
  let context = null;
  let animationFrame = 0;
  let lastFrame = 0;
  let lastEmission = 0;
  let lastX = null;
  let lastY = null;
  let enabled = false;

  const resize = () => {
    if (!canvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const stop = () => {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    lastFrame = 0;
    particles.length = 0;
    if (context) context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  };

  const draw = (time) => {
    if (!enabled || document.hidden || !context) {
      stop();
      return;
    }
    const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.04) : 0;
    lastFrame = time;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const piece = particles[index];
      piece.age += delta;
      if (piece.age >= piece.lifetime) {
        particles.splice(index, 1);
        continue;
      }
      piece.vy += 125 * delta;
      piece.x += piece.vx * delta;
      piece.y += piece.vy * delta;
      piece.angle += piece.spin * delta;
      piece.tumble += piece.tumbleSpeed * delta;
      const remaining = 1 - piece.age / piece.lifetime;
      context.save();
      context.globalAlpha = Math.min(1, remaining * 3) * 0.9;
      context.fillStyle = piece.color;
      context.translate(piece.x, piece.y);
      context.rotate(piece.angle);
      context.scale(Math.cos(piece.tumble), 1);
      context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
      context.restore();
    }
    if (particles.length) animationFrame = requestAnimationFrame(draw);
    else {
      animationFrame = 0;
      lastFrame = 0;
    }
  };

  const addPiece = (x, y, burst) => {
    if (particles.length >= maxParticles) particles.shift();
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? 45 + Math.random() * 130 : 10 + Math.random() * 28;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (burst ? 45 : 16),
      width: 4 + Math.random() * 3,
      height: 6 + Math.random() * 6,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 5,
      tumble: Math.random() * Math.PI,
      tumbleSpeed: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      age: 0,
      lifetime: 1 + Math.random() * 0.7
    });
  };

  const emit = (x, y, count, burst) => {
    if (!enabled || document.hidden) return;
    for (let i = 0; i < count; i += 1) addPiece(x, y, burst);
    if (!animationFrame) animationFrame = requestAnimationFrame(draw);
  };

  const move = (event) => {
    if (event.pointerType === "touch") return;
    const now = performance.now();
    if (now - lastEmission < 32) return;
    if (lastX !== null && Math.hypot(event.clientX - lastX, event.clientY - lastY) < 7) return;
    lastEmission = now;
    lastX = event.clientX;
    lastY = event.clientY;
    emit(event.clientX, event.clientY, 3, false);
  };

  const press = (event) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    emit(event.clientX, event.clientY, 22, true);
  };

  const updateEnabled = () => {
    const shouldEnable = finePointer.matches && !reducedMotion.matches;
    if (shouldEnable === enabled) return;
    enabled = shouldEnable;
    if (enabled) {
      canvas = document.createElement("canvas");
      canvas.className = "celebration-cursor-layer";
      canvas.setAttribute("aria-hidden", "true");
      context = canvas.getContext("2d");
      if (!context) {
        canvas = null;
        enabled = false;
        return;
      }
      document.body.appendChild(canvas);
      resize();
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerdown", press, { passive: true });
      window.addEventListener("resize", resize, { passive: true });
    } else {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("resize", resize);
      stop();
      canvas?.remove();
      canvas = null;
      context = null;
      lastX = null;
      lastY = null;
      lastEmission = 0;
    }
  };

  const onMediaChange = (query) => {
    if (query.addEventListener) query.addEventListener("change", updateEnabled);
    else if (query.addListener) query.addListener(updateEnabled);
  };
  onMediaChange(finePointer);
  onMediaChange(reducedMotion);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", stop);
  window.addEventListener("pageshow", updateEnabled);
  updateEnabled();
})();
