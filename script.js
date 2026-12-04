const menuToggle = document.querySelector("#menu-toggle");
const menu = document.querySelector("#menu");
const siteHeader = document.querySelector(".header");

if (siteHeader) {
  const updateHeader = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 32);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

if (menuToggle && menu) {
  const closeMenu = () => {
    menu.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menu.hidden = isOpen;
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
  });

  document.addEventListener("click", (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !menuToggle.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      closeMenu();
      menuToggle.focus();
    }
  });

  menu.querySelectorAll("[data-menu-link]").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const revealElements = document.querySelectorAll(".reveal");

// Reveal the original title artwork over a dim ghost preview, without changing its layout.
const heroTitle = document.querySelector(".hero-title");
if (heroTitle && !reducedMotion.matches && window.CSS && CSS.supports("clip-path", "inset(0)")) {
  const rows = [
    { top: 0, bottom: 390, edges: [0, 103, 381, 649, 919, 1139, 1309, 1364, 1593, 2096] },
    { top: 390, bottom: 703, edges: [0, 123, 318, 539, 713, 979, 1148, 1320, 1430, 1532, 1701, 1808, 1927, 2096] }
  ];
  const fragments = document.createDocumentFragment();
  let index = 0;
  rows.forEach(({ top, bottom, edges }) => {
    for (let i = 0; i < edges.length - 1; i += 1) {
      const letter = document.createElement("span");
      letter.className = "hero-title-letter";
      letter.setAttribute("aria-hidden", "true");
      letter.style.clipPath = `inset(${top / 703 * 100}% ${(2096 - edges[i + 1]) / 2096 * 100}% ${(703 - bottom) / 703 * 100}% ${edges[i] / 2096 * 100}%)`;
      letter.style.setProperty("--letter-delay", `${index * 0.1}s`);
      fragments.appendChild(letter);
      index += 1;
    }
  });
  const finishHeroTitle = () => {
    heroTitle.classList.remove("is-letter-animated");
    heroTitle.querySelectorAll(".hero-title-letter").forEach((letter) => letter.remove());
    reducedMotion.removeEventListener("change", handleHeroMotionChange);
  };
  const handleHeroMotionChange = (event) => {
    if (event.matches) finishHeroTitle();
  };
  reducedMotion.addEventListener("change", handleHeroMotionChange);
  fragments.lastElementChild.addEventListener("animationend", finishHeroTitle, { once: true });
  heroTitle.appendChild(fragments);
  heroTitle.classList.add("is-letter-animated");
}

const ticker = document.querySelector(".ticker");
const tickerTrack = document.querySelector(".ticker-track");
const tickerGroup = document.querySelector(".ticker-group");

if (ticker && tickerTrack && tickerGroup) {
  const fillTicker = () => {
    tickerTrack.querySelectorAll(".ticker-group:not(:first-child)").forEach((group) => group.remove());
    const groupWidth = tickerGroup.getBoundingClientRect().width;
    if (!groupWidth) return;
    const copies = Math.ceil(ticker.clientWidth / groupWidth) + 1;
    for (let i = 0; i < copies; i += 1) {
      const clone = tickerGroup.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      tickerTrack.appendChild(clone);
    }
    tickerTrack.style.setProperty("--ticker-distance", `${groupWidth}px`);
  };
  fillTicker();
  window.addEventListener("resize", fillTicker);
  if (document.fonts) document.fonts.ready.then(fillTicker);
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  document.documentElement.classList.add("js-reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: "0px 0px -5% 0px" });

  revealElements.forEach((element) => observer.observe(element));
}

const collections = {
  app: {
    number: "01 / MOBILE APP DESIGN", title: "APP / 小程序设计",
    intro: "从产品流程到界面细节，探索不同场景下的移动端体验。",
    projects: [
      { title: "影视拍摄租赁小程序", images: ["film-cover.jpg", "film-detail.jpg"] },
      { title: "发制品小程序", images: ["app-hair.jpg"] },
      { title: "职业测评小程序", images: ["app-career.jpg"] }
    ]
  },
  web: {
    number: "02 / WEB & DASHBOARD DESIGN", title: "WEB / 后台设计",
    intro: "从企业官网到后台系统，关注信息结构、业务效率与视觉表达。",
    projects: [
      { title: "人事档案综合管理系统", images: ["hr-full.jpg"] },
      { title: "Fulltrans 企业英文官网", images: ["fulltrans-cover.jpg", "fulltrans-detail.jpg"] },
      { title: "AI 大藏经官网", images: ["web-ai.jpg"] }
    ]
  },
  screen: {
    number: "03 / SMART DASHBOARD DESIGN", title: "智慧大屏设计",
    intro: "通过信息层级、色彩和可视化语言，呈现业务中的关键数据。",
    projects: [{ title: "综合智慧大屏", images: ["screen-full.jpg", "smart-detail.jpg"] }]
  },
  visual: {
    number: "04 / GRAPHIC DESIGN", title: "平面设计",
    intro: "围绕品牌与内容展开的平面视觉探索。",
    projects: [
      { title: "AI 主题海报", images: ["poster-cover.jpg"] },
      { title: "订好舱企业画册", images: ["visual-brochure.jpg"] }
    ]
  }
};

const portfolioDialog = document.querySelector(".portfolio-dialog");
if (portfolioDialog && typeof portfolioDialog.showModal === "function") {
  document.querySelectorAll("[data-category]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const collection = collections[link.dataset.category];
      if (!collection) return;
      event.preventDefault();
      portfolioDialog.querySelector(".dialog-number").textContent = collection.number;
      portfolioDialog.querySelector("#portfolio-dialog-title").textContent = collection.title;
      portfolioDialog.querySelector(".dialog-intro").textContent = collection.intro;
      const projects = collection.projects.map((project) => {
        const section = document.createElement("section");
        section.className = "dialog-project";
        const heading = document.createElement("h3");
        heading.textContent = project.title;
        section.appendChild(heading);
        project.images.forEach((filename, index) => {
          const image = document.createElement("img");
          image.src = `assets/projects/${filename}`;
          image.alt = `${project.title}，作品展示 ${index + 1}`;
          image.loading = "lazy";
          section.appendChild(image);
        });
        return section;
      });
      portfolioDialog.querySelector(".dialog-projects").replaceChildren(...projects);
      portfolioDialog.showModal();
      portfolioDialog.scrollTop = 0;
    });
  });
  portfolioDialog.querySelector(".dialog-close").addEventListener("click", () => portfolioDialog.close());
}
