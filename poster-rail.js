(() => {
  const rail = document.querySelector(".poster-rail");
  if (!rail) return;

  const stage = rail.querySelector(".poster-stage");
  const posters = stage ? Array.from(stage.querySelectorAll(".graphic-poster")) : [];
  const controls = rail.querySelector(".poster-controls");
  const previous = rail.querySelector(".poster-prev");
  const next = rail.querySelector(".poster-next");
  const counter = rail.querySelector(".poster-counter");
  const original = rail.querySelector(".poster-original");
  if (!stage || !posters.length || !controls || !previous || !next || !counter || !original) return;

  let current = posters.length - 1;
  let pointerStart = null;
  let suppressClickUntil = 0;
  let resizeFrame = 0;
  const count = posters.length;

  const signedOffset = (index) => {
    let offset = index - current;
    if (offset > count / 2) offset -= count;
    if (offset < -count / 2) offset += count;
    return offset;
  };

  const render = () => {
    const posterWidth = posters[current].offsetWidth || posters[0].offsetWidth;
    const focusedPoster = posters.find((poster) => poster.contains(document.activeElement));
    posters.forEach((poster, index) => {
      const offset = signedOffset(index);
      const distance = Math.abs(offset);
      const label = poster.querySelector("img")?.alt || `海报 ${index + 1}`;
      poster.hidden = distance > 2;
      poster.style.setProperty("--rail-x", `${(offset * posterWidth * 0.52).toFixed(2)}px`);
      poster.style.setProperty("--rail-angle", `${offset * 7}deg`);
      poster.style.setProperty("--rail-scale", String(1 - distance * 0.055));
      poster.style.setProperty("--rail-z", String(10 - distance));
      poster.classList.toggle("is-active", index === current);
      poster.setAttribute("aria-label", index === current
        ? `查看${label}原图（新窗口）`
        : `选择${label}（第 ${index + 1} 张）`);
      if (index === current) poster.setAttribute("aria-current", "true");
      else poster.removeAttribute("aria-current");
    });

    if (focusedPoster?.hidden) posters[current].focus({ preventScroll: true });
    counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
    original.setAttribute("href", posters[current].getAttribute("href"));
    const currentLabel = posters[current].querySelector("img")?.alt || `海报 ${current + 1}`;
    original.setAttribute("aria-label", `查看${currentLabel}原图（新窗口）`);
  };

  const select = (index) => {
    current = (index + count) % count;
    render();
  };

  rail.classList.add("is-enhanced");
  stage.setAttribute("aria-roledescription", "轮播");
  controls.hidden = false;
  render();

  previous.addEventListener("click", () => select(current - 1));
  next.addEventListener("click", () => select(current + 1));
  posters.forEach((poster, index) => {
    poster.addEventListener("click", (event) => {
      if (Date.now() < suppressClickUntil) {
        event.preventDefault();
        return;
      }
      if (index !== current) {
        event.preventDefault();
        select(index);
      }
    });
  });

  rail.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const moveFocus = posters.some((poster) => poster.contains(document.activeElement));
    select(current + (event.key === "ArrowRight" ? 1 : -1));
    if (moveFocus) posters[current].focus({ preventScroll: true });
  });

  stage.addEventListener("dragstart", (event) => event.preventDefault());
  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  window.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
    suppressClickUntil = Date.now() + 500;
    select(current + (dx < 0 ? 1 : -1));
  });
  window.addEventListener("pointercancel", (event) => {
    if (pointerStart?.id === event.pointerId) pointerStart = null;
  });

  window.addEventListener("resize", () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      render();
    });
  }, { passive: true });
})();
