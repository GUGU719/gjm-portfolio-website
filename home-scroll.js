(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const items = [];
  let frame = 0;
  let active = false;

  const addItems = (selector, directions) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      const [x, y] = directions[index % directions.length];
      items.push({ element, x, y, currentY: 0 });
    });
  };

  addItems(".services .section-heading, .showcase .section-heading", [[0, -70]]);
  addItems(".service-card", [[-100, 0], [0, -85], [0, 85], [100, 0]]);
  addItems(".showcase-card", [[-100, 0], [100, 0], [-100, 0], [100, 0]]);
  addItems(".showcase-all", [[0, 75]]);
  addItems(".about-copy", [[-100, 0]]);
  addItems(".about-stats .reveal", [[0, -75], [100, 0], [-100, 0], [100, 0], [-100, 0], [0, 75]]);
  addItems(".experience-card", [[-100, 0]]);
  addItems(".experience-copy", [[100, 0]]);
  addItems(".contact-copy", [[-100, 0]]);
  addItems(".contact-details", [[100, 0]]);

  const update = () => {
    frame = 0;
    if (!active) return;

    const height = window.innerHeight;
    const distanceScale = Math.min(1, window.innerWidth / 800);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - height);
    const states = items.map((item) => {
      const focused = item.element.matches(":focus-within");
      const top = item.element.getBoundingClientRect().top - (focused ? 0 : item.currentY);
      const documentTop = top + window.scrollY;
      const endScroll = Math.min(maxScroll, documentTop - height * 0.62);
      const startScroll = Math.min(documentTop - height * 0.98, endScroll - 1);
      const raw = focused || !maxScroll ? 1 : (window.scrollY - startScroll) / (endScroll - startScroll);
      const progress = Math.max(0, Math.min(1, raw));
      const eased = progress * progress * (3 - 2 * progress);
      const remaining = 1 - eased;
      const horizontalOnMobile = window.innerWidth <= 700 && item.x === 0 &&
        item.element.matches(".service-card, .about-stats .reveal");
      const directionX = horizontalOnMobile ? (item.y < 0 ? -80 : 80) : item.x;
      const directionY = horizontalOnMobile ? 0 : item.y;
      return {
        item,
        x: directionX * distanceScale * remaining,
        y: directionY * distanceScale * remaining,
        opacity: 0.12 + 0.88 * eased
      };
    });

    states.forEach(({ item, x, y, opacity }) => {
      item.currentY = y;
      item.element.style.setProperty("--scroll-x", `${x.toFixed(2)}px`);
      item.element.style.setProperty("--scroll-y", `${y.toFixed(2)}px`);
      item.element.style.setProperty("--scroll-opacity", opacity.toFixed(3));
    });
  };

  const schedule = () => {
    if (active && !frame) frame = window.requestAnimationFrame(update);
  };

  const setMotion = () => {
    active = !reducedMotion.matches;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    if (active) {
      items.forEach(({ element }) => element.classList.add("scroll-follow"));
      update();
      document.documentElement.classList.add("home-scroll-active");
    } else {
      document.documentElement.classList.remove("home-scroll-active");
      items.forEach((item) => {
        item.currentY = 0;
        item.element.classList.remove("scroll-follow");
        item.element.style.removeProperty("--scroll-x");
        item.element.style.removeProperty("--scroll-y");
        item.element.style.removeProperty("--scroll-opacity");
      });
    }
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  document.addEventListener("focusin", schedule);
  document.addEventListener("focusout", schedule);
  if (document.fonts) document.fonts.ready.then(schedule);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", setMotion);
  setMotion();
})();
