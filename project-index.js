const projectIndex = document.querySelector(".project-index");

if (projectIndex) {
  const entries = Array.from(projectIndex.querySelectorAll('a[href^="#"]'))
    .map((link) => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter((entry) => entry.target);
  let scheduled = false;

  const updateProjectIndex = () => {
    const header = document.querySelector(".header");
    const marker = (header ? header.getBoundingClientRect().height : 0) + 50;
    let current = entries[0];
    entries.forEach((entry) => {
      if (entry.target.getBoundingClientRect().top <= marker) current = entry;
    });
    entries.forEach((entry) => {
      if (entry === current) entry.link.setAttribute("aria-current", "location");
      else entry.link.removeAttribute("aria-current");
    });
    scheduled = false;
  };

  const scheduleProjectIndex = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateProjectIndex);
    }
  };

  if (entries.length) {
    updateProjectIndex();
    window.addEventListener("scroll", scheduleProjectIndex, { passive: true });
    window.addEventListener("resize", scheduleProjectIndex);
    window.addEventListener("load", scheduleProjectIndex);
  }
}
