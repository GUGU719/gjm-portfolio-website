(() => {
  const section = document.querySelector('.about-section');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!section || !('IntersectionObserver' in window) || reduced.matches) return;

  const items = [...section.querySelectorAll('.about-copy, .about-stat, .about-art')];
  const counters = new Map();
  const frames = new Set();
  let stopped = false;

  items.forEach((item) => {
    item.classList.add('about-motion-ready');
    const number = item.matches('.about-stat') ? item.querySelector('strong') : null;
    if (!number) return;
    const original = number.textContent.trim();
    const match = original.match(/^(\d+)(.*)$/);
    if (!match) return;
    number.setAttribute('aria-label', original);
    number.textContent = `0${match[2]}`;
    counters.set(item, { number, original, target: Number(match[1]), suffix: match[2] });
  });

  const countUp = ({ number, target, suffix }) => {
    const start = performance.now() + 550;
    const duration = 800;
    const tick = (now) => {
      if (stopped) return;
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - (1 - progress) ** 3;
      number.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) {
        const id = requestAnimationFrame((time) => { frames.delete(id); tick(time); });
        frames.add(id);
      }
    };
    const id = requestAnimationFrame((time) => { frames.delete(id); tick(time); });
    frames.add(id);
  };

  const observer = new IntersectionObserver((entries) => {
    if (stopped) return;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('about-motion-visible');
      if (counters.has(entry.target)) countUp(counters.get(entry.target));
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08 });
  items.forEach((item) => observer.observe(item));

  const stopMotion = () => {
    if (!reduced.matches) return;
    stopped = true;
    observer.disconnect();
    frames.forEach((frame) => cancelAnimationFrame(frame));
    frames.clear();
    counters.forEach(({ number, original }) => { number.textContent = original; });
    items.forEach((item) => item.classList.add('about-motion-visible'));
  };
  if (reduced.addEventListener) reduced.addEventListener('change', stopMotion);
  else if (reduced.addListener) reduced.addListener(stopMotion);
})();
