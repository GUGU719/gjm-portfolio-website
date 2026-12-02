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

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const hero = document.querySelector(".hero");
  if (hero) {
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    const properties = ["--hero-bg-x", "--hero-bg-y", "--hero-light-x", "--hero-light-y", "--hero-title-x", "--hero-title-y"];
    const resetHero = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      properties.forEach((property) => hero.style.removeProperty(property));
    };

    hero.addEventListener("pointermove", (event) => {
      if (reducedMotion.matches) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        const x = (pointerX - bounds.left) / bounds.width - 0.5;
        const y = (pointerY - bounds.top) / bounds.height - 0.5;
        hero.style.setProperty("--hero-bg-x", `${(x * -56).toFixed(1)}px`);
        hero.style.setProperty("--hero-bg-y", `${(y * -36).toFixed(1)}px`);
        hero.style.setProperty("--hero-light-x", `${(x * 70).toFixed(1)}px`);
        hero.style.setProperty("--hero-light-y", `${(y * 45).toFixed(1)}px`);
        hero.style.setProperty("--hero-title-x", `${(x * 24).toFixed(1)}px`);
        hero.style.setProperty("--hero-title-y", `${(y * 16).toFixed(1)}px`);
        frame = 0;
      });
    });
    hero.addEventListener("pointerleave", resetHero);
    reducedMotion.addEventListener("change", resetHero);
  }

  document.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (reducedMotion.matches) return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty("--tilt-x", `${(-y * 8).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(x * 8).toFixed(2)}deg`);
      card.style.setProperty("--image-x", `${(x * -16).toFixed(2)}px`);
      card.style.setProperty("--image-y", `${(y * -16).toFixed(2)}px`);
      card.style.setProperty("--shine-x", `${(100 - (x + 0.5) * 100).toFixed(2)}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
      card.style.removeProperty("--image-x");
      card.style.removeProperty("--image-y");
      card.style.removeProperty("--shine-x");
    });
  });
  document.querySelectorAll(".showcase-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (reducedMotion.matches) return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty("--image-x", `${(x * -8).toFixed(2)}px`);
      card.style.setProperty("--image-y", `${(y * -8).toFixed(2)}px`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--image-x");
      card.style.removeProperty("--image-y");
    });
  });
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
