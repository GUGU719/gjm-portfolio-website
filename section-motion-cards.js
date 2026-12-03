(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window)) return;

  const groups = [
    ['.services .section-heading', 0],
    ['.services .service-card', 70],
    ['.showcase .section-heading', 0],
    ['.showcase .showcase-card', 70]
  ];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('motion-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -3% 0px' });

  groups.forEach(([selector, stagger]) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.style.setProperty('--section-delay', `${index * stagger}ms`);
      element.classList.add('motion-pending');
      observer.observe(element);
    });
  });
})();
