const experienceSection = document.querySelector(".experience-section");

if (experienceSection) {
  const list = experienceSection.querySelector(".experience-list");
  const line = experienceSection.querySelector(".experience-line");
  const cards = Array.from(experienceSection.querySelectorAll(".experience-card"));
  const markers = Array.from(experienceSection.querySelectorAll(".experience-line i"));
  let hoveredIndex = null;
  let framePending = false;

  const updateExperience = () => {
    framePending = false;
    if (!list || !line || !cards.length) return;

    const lineRect = line.getBoundingClientRect();
    const bounds = lineRect.height ? lineRect : list.getBoundingClientRect();
    if (!bounds.height) return;
    const positions = cards.map((card) => {
      const label = card.querySelector(".experience-meta span");
      const rect = (label || card).getBoundingClientRect();
      return Math.max(0, Math.min(1, (rect.top + rect.height / 2 - bounds.top) / bounds.height));
    });

    const scrollProgress = Math.max(0, Math.min(1, (window.innerHeight * 0.65 - bounds.top) / bounds.height));
    const progress = hoveredIndex === null ? scrollProgress : positions[hoveredIndex];
    positions.forEach((position, index) => {
      const isPassed = position <= progress + 0.001;
      cards[index].classList.toggle("is-passed", isPassed);
      if (markers[index]) {
        markers[index].style.setProperty("--marker-position", `${position * 100}%`);
        markers[index].classList.toggle("is-passed", isPassed);
      }
    });
    // The final marker sits above the end of the line, so complete the tail with it.
    const lineProgress = progress >= positions[positions.length - 1] - 0.001 ? 1 : progress;
    line.style.setProperty("--experience-progress", `${lineProgress * 100}%`);
  };

  const requestUpdate = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateExperience);
  };

  cards.forEach((card, index) => {
    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hoveredIndex = index;
      requestUpdate();
    });
    card.addEventListener("pointerleave", () => {
      hoveredIndex = null;
      requestUpdate();
    });
    card.addEventListener("focusin", () => {
      hoveredIndex = index;
      requestUpdate();
    });
    card.addEventListener("focusout", (event) => {
      if (card.contains(event.relatedTarget)) return;
      hoveredIndex = null;
      requestUpdate();
    });
  });

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  if (document.fonts) document.fonts.ready.then(requestUpdate);
  requestUpdate();
}
