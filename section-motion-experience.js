(() => {
  const section = document.querySelector(".experience-section");
  if (!section) return;

  const inner = section.querySelector(".experience-inner");
  const list = section.querySelector(".experience-list");
  const line = section.querySelector(".experience-line");
  const cards = Array.from(section.querySelectorAll(".experience-card"));
  const markers = Array.from(section.querySelectorAll(".experience-line i"));
  const copy = section.querySelector(".experience-copy");
  if (!inner || !list || !line || !cards.length) return;

  let positions = [];
  const positionMarkers = () => {
    const lineRect = line.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const bounds = lineRect.height ? lineRect : listRect;
    if (!bounds.height) return;
    positions = cards.map((card, index) => {
      const label = card.querySelector(".experience-meta span");
      const item = label || card;
      const itemRect = item.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      // The card's entrance translate makes it the label's offset parent.
      // Measure the label relative to the card, then use the card's layout
      // position in the list so its temporary animation cannot move the marker.
      const center = listRect.top + card.offsetTop + itemRect.top - cardRect.top + itemRect.height / 2;
      const position = Math.max(0, Math.min(1, (center - bounds.top) / bounds.height));
      if (markers[index]) markers[index].style.setProperty("--marker-position", `${position * 100}%`);
      return position;
    });
  };
  positionMarkers();
  window.addEventListener("resize", positionMarkers);
  if (document.fonts) document.fonts.ready.then(positionMarkers);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  section.classList.add("exp-motion-ready");
  const queued = new Set();
  const queue = [];
  let processing = false;
  const processQueue = () => {
    if (processing || !queue.length) return;
    processing = true;
    const index = queue.shift();
    line.style.setProperty("--experience-motion-progress", index === cards.length - 1 ? "1" : String(positions[index] ?? 0));
    window.setTimeout(() => {
      cards[index].classList.add("exp-visible", "is-passed");
      if (markers[index]) markers[index].classList.add("is-passed");
      processing = false;
      processQueue();
    }, 650);
  };
  const queueThrough = (lastIndex) => {
    for (let index = 0; index <= lastIndex; index += 1) {
      if (!queued.has(index)) {
        queued.add(index);
        queue.push(index);
      }
    }
    processQueue();
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (entry.target === copy) {
        window.setTimeout(() => copy.classList.add("exp-visible"), 150);
      } else {
        queueThrough(cards.indexOf(entry.target));
      }
    });
  }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });
  cards.forEach((card) => observer.observe(card));
  if (copy) observer.observe(copy);
})();
