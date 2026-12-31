/* ==========================================================================
   Prijam — page behaviour
   Small, independent pieces: header state, progress, back-to-top, the pinned
   intro, and one reveal for the learning list. All motion is off for visitors
   who ask for reduced motion.
   ========================================================================== */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGsap = Boolean(window.gsap && window.ScrollTrigger);

if (hasGsap) {
  window.gsap.registerPlugin(window.ScrollTrigger);
  window.ScrollTrigger.config({ ignoreMobileResize: true });
}

const siteHeader = document.querySelector(".site-header");
const headerHeight = () => (siteHeader ? siteHeader.offsetHeight : 74);

/* ---------- Year ---------- */
const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

/* ---------- Mobile menu ---------- */
const mobileMenu = document.querySelector(".mobile-nav");
if (mobileMenu) {
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => mobileMenu.removeAttribute("open"));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu.open) {
      mobileMenu.removeAttribute("open");
      mobileMenu.querySelector("summary")?.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) {
      mobileMenu.removeAttribute("open");
    }
  });
}

/* ---------- Progress bar + back-to-top ---------- */
const progressBar = document.querySelector("#pageProgress span");
const toTop = document.querySelector("#toTop");
const siteFooter = document.querySelector(".site-footer");
let toTopShown = false;

const setToTop = (show) => {
  if (!toTop || show === toTopShown) return;
  toTopShown = show;
  toTop.dataset.shown = show ? "true" : "false";
  toTop.inert = !show;
};

let progressFrame = 0;
const updateProgress = () => {
  if ((!progressBar && !toTop) || progressFrame) return;
  progressFrame = requestAnimationFrame(() => {
    const y = window.scrollY;
    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? y / scrollable : 0;
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    }
    const footerInView = siteFooter ? siteFooter.getBoundingClientRect().top < window.innerHeight - 24 : false;
    setToTop(y > window.innerHeight * 1.1 && !footerInView);
    progressFrame = 0;
  });
};
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress, { passive: true });
updateProgress();

if (toTop) {
  toTop.inert = true;
  toTop.addEventListener("click", () => {
    smoothScrollTo(0);
    document.querySelector(".site-header .wordmark")?.focus({ preventScroll: true });
  });
}

/* ---------- Smooth scroll: one eased scroll for nav links and back-to-top ---------- */
let scrollRun = 0;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smoothScrollTo = (targetY) => {
  cancelAnimationFrame(scrollRun);
  const y = Math.max(0, targetY);
  if (reduceMotion) { window.scrollTo(0, y); return; }
  const startY = window.scrollY;
  const distance = y - startY;
  if (Math.abs(distance) < 2) return;
  const duration = Math.min(900, Math.max(480, Math.abs(distance) * 0.42));
  const startTime = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, startY + distance * easeInOut(p));
    if (p < 1) scrollRun = requestAnimationFrame(step);
  };
  scrollRun = requestAnimationFrame(step);
};
// A wheel or touch input takes over at once.
["wheel", "touchstart"].forEach((type) => {
  window.addEventListener(type, () => cancelAnimationFrame(scrollRun), { passive: true });
});

/* ---------- In-page anchors scroll smoothly, below the sticky header ---------- */
document.addEventListener("click", (event) => {
  const link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
  // The skip link must jump straight away for keyboard users.
  if (!link || link.classList.contains("skip-link")) return;
  const hash = link.getAttribute("href");
  if (!hash || hash === "#") return;
  const target = document.querySelector(hash);
  if (!target) return;

  event.preventDefault();
  const top = target.getBoundingClientRect().top + window.scrollY - headerHeight() - 16;
  smoothScrollTo(top);
  if (window.history && history.replaceState) history.replaceState(null, "", hash);
});

/* ---------- Mark the current nav link ---------- */
const navLinks = [...document.querySelectorAll(".desktop-nav a[href^='#']")];
if ("IntersectionObserver" in window && navLinks.length) {
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${entry.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-40% 0px -52% 0px" });

  sections.forEach((section) => sectionObserver.observe(section));
}

/* ==========================================================================
   Intro: pinned name reveal (desktop). The name settles into place while the
   intro is pinned, then the page continues. Phones get a lighter version
   without a pin. Without JS or GSAP the plain final state from CSS stays.
   ========================================================================== */
const introSection = document.querySelector("#home");
const introStage = document.querySelector("#introStage");
const introName = document.querySelector(".intro-name");
const introSub = document.querySelector("#introSub");
const introHint = document.querySelector("#introHint");

if (hasGsap && !reduceMotion && introSection && introStage && introName && introSub && introHint) {
  // Split the visible name into letters once. The aria-label keeps the full name readable.
  const introNameText = introName.querySelector("#introNameText") || introName;
  const nameText = introNameText.textContent.trim();
  introName.setAttribute("aria-label", "Prijam Nyaupane");
  introNameText.textContent = "";
  Array.from(nameText).forEach((ch) => {
    const letter = document.createElement("span");
    letter.className = "intro-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.textContent = ch === " " ? "\u00A0" : ch;
    introNameText.appendChild(letter);
  });

  const introMedia = window.gsap.matchMedia();

  introMedia.add("(min-width: 769px) and (prefers-reduced-motion: no-preference)", () => {
    window.gsap.set(introName, { scale: 1.2, filter: "blur(6px)", transformOrigin: "50% 50%" });
    window.gsap.set(introSub, { autoAlpha: 0, y: 24 });

    const introTl = window.gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: introStage,
        pin: introStage,
        start: () => `top top+=${headerHeight()}`,
        end: "+=100%",
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    introTl
      .to(introName, { scale: 1, filter: "blur(0px)", duration: 0.75 }, 0)
      .to(introHint, { autoAlpha: 0, duration: 0.12 }, 0)
      .to(introSub, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power1.out" }, 0.35);
  });

  // Phones: the name stays sharp and readable. The letters rise in once,
  // then the hint fades as the page scrolls.
  introMedia.add("(max-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
    const letters = introName.querySelectorAll(".intro-letter");
    window.gsap.from(letters, {
      autoAlpha: 0,
      y: 42,
      duration: 0.75,
      ease: "power3.out",
      stagger: 0.045,
      delay: 0.1
    });
    window.gsap.from(introSub, {
      autoAlpha: 0,
      y: 18,
      duration: 0.7,
      ease: "power2.out",
      delay: 0.45,
      clearProps: "transform"
    });
    window.gsap.to(introHint, {
      autoAlpha: 0,
      ease: "none",
      scrollTrigger: {
        trigger: introSection,
        start: 0,
        end: 160,
        scrub: true,
        invalidateOnRefresh: true
      }
    });
  });
}

/* ==========================================================================
   Learning timeline: the line draws as the list scrolls by, and each step
   arrives when it enters view (card, dot, doodle, note). Reduced-motion
   visitors see the finished state from CSS.
   ========================================================================== */
const timelineRoot = document.querySelector(".journey-timeline");

if (hasGsap && !reduceMotion && timelineRoot) {
  const linePath = timelineRoot.querySelector(".timeline-line path");

  if (linePath) {
    window.gsap.set(linePath, { strokeDasharray: 1, strokeDashoffset: 1 });
    window.gsap.to(linePath, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: timelineRoot,
        start: "top 72%",
        end: "bottom 80%",
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });
  }

  timelineRoot.querySelectorAll(".timeline-item").forEach((item) => {
    const card = item.querySelector(".timeline-card");
    const dot = item.querySelector(".timeline-dot");
    const doodle = item.querySelector(".timeline-doodle path");
    const note = item.querySelector(".timeline-note");

    const reveal = window.gsap.timeline({
      scrollTrigger: {
        trigger: item,
        start: "top 82%",
        toggleActions: "play none none reverse"
      }
    });

    if (card) {
      reveal.from(card, { autoAlpha: 0, y: 26, duration: 0.7, ease: "power2.out" }, 0);
    }
    if (dot) {
      reveal.from(dot, { scale: 0.4, autoAlpha: 0, duration: 0.45, ease: "back.out(2)" }, 0);
    }
    if (doodle) {
      window.gsap.set(doodle, { strokeDasharray: 1, strokeDashoffset: 1 });
      reveal.to(doodle, { strokeDashoffset: 0, duration: 0.9, ease: "power1.inOut" }, 0.15);
    }
    if (note) {
      reveal.from(note, { autoAlpha: 0, rotate: 4, duration: 0.5, ease: "power1.out" }, 0.2);
    }
  });
}

/* ==========================================================================
   Glass lens + ripple trail
   A small frosted lens follows the pointer, and faint rings with a tiny
   highlight drop along its path. Pointer devices only, off for reduced
   motion. Both layers let clicks through.
   ========================================================================== */
const glassLens = document.querySelector("#glassLens");
const waterCanvas = document.querySelector("#waterTrail");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!reduceMotion && finePointer && glassLens && waterCanvas) {
  const trailCtx = waterCanvas.getContext("2d");
  const trailDpr = Math.min(window.devicePixelRatio || 1, 2);
  const LENS = 34;
  const dropSpacing = 22;
  const decayMin = 0.016;
  const decayMax = 0.034;
  let trailW = 0;
  let trailH = 0;

  const sizeTrail = () => {
    trailW = window.innerWidth;
    trailH = window.innerHeight;
    waterCanvas.width = Math.round(trailW * trailDpr);
    waterCanvas.height = Math.round(trailH * trailDpr);
    waterCanvas.style.width = `${trailW}px`;
    waterCanvas.style.height = `${trailH}px`;
    trailCtx.setTransform(trailDpr, 0, 0, trailDpr, 0, 0);
  };
  sizeTrail();
  window.addEventListener("resize", sizeTrail);

  const lens = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const target = { x: lens.x, y: lens.y };
  const lastDrop = { x: lens.x, y: lens.y };
  const drops = [];
  let trailFrame = 0;
  let lensShown = false;

  const addDrop = (x, y) => {
    drops.push({
      x,
      y,
      r: 3,
      maxR: 14 + Math.random() * 26,
      life: 1,
      decay: decayMin + Math.random() * (decayMax - decayMin)
    });
  };

  const drawTrail = () => {
    trailFrame = 0;
    lens.x += (target.x - lens.x) * 0.2;
    lens.y += (target.y - lens.y) * 0.2;
    glassLens.style.transform = `translate3d(${(lens.x - LENS / 2).toFixed(1)}px, ${(lens.y - LENS / 2).toFixed(1)}px, 0)`;

    trailCtx.clearRect(0, 0, trailW, trailH);
    for (let i = drops.length - 1; i >= 0; i -= 1) {
      const d = drops[i];
      d.life -= d.decay;
      if (d.life <= 0) { drops.splice(i, 1); continue; }
      d.r += (d.maxR - d.r) * 0.075;
      // Ripple ring
      trailCtx.beginPath();
      trailCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      trailCtx.strokeStyle = `rgba(255, 255, 255, ${(d.life * 0.3).toFixed(3)})`;
      trailCtx.lineWidth = 1;
      trailCtx.stroke();
      // Small glass highlight on the droplet
      trailCtx.beginPath();
      trailCtx.arc(d.x - d.r * 0.22, d.y - d.r * 0.22, Math.max(0.6, d.r * 0.11), 0, Math.PI * 2);
      trailCtx.fillStyle = `rgba(255, 255, 255, ${(d.life * 0.5).toFixed(3)})`;
      trailCtx.fill();
    }

    const lensMoving = Math.abs(target.x - lens.x) > 0.25 || Math.abs(target.y - lens.y) > 0.25;
    if (drops.length || lensMoving) trailFrame = requestAnimationFrame(drawTrail);
    else trailCtx.clearRect(0, 0, trailW, trailH);
  };
  const startTrail = () => {
    if (!trailFrame) trailFrame = requestAnimationFrame(drawTrail);
  };

  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    target.x = event.clientX;
    target.y = event.clientY;
    if (!lensShown) {
      lensShown = true;
      lens.x = target.x;
      lens.y = target.y;
      glassLens.classList.add("is-on");
    }
    // Drop ripples at even steps along the path.
    const dx = target.x - lastDrop.x;
    const dy = target.y - lastDrop.y;
    const dist = Math.hypot(dx, dy);
    if (dist >= dropSpacing) {
      const steps = Math.floor(dist / dropSpacing);
      for (let s = 1; s <= steps; s += 1) {
        addDrop(lastDrop.x + (dx * s) / steps, lastDrop.y + (dy * s) / steps);
      }
      lastDrop.x = target.x;
      lastDrop.y = target.y;
    }
    startTrail();
  }, { passive: true });

  document.addEventListener("mouseleave", () => glassLens.classList.remove("is-on"));
}

/* ==========================================================================
   Projects — the card deck
   One array drives everything. The first entry is the top card. Add a
   project here and the stack, panels and scroll timings follow.
   ========================================================================== */
const PROJECTS = [
  {
    id: "avela",
    name: "Avela",
    word: "avela",
    mark: "A",
    sub: "StudyFlow",
    images: ["avela.png"],
    poster: "avela-poster.png",
    alt: "Avela study planner landing page with the headline “Know what to study next. Before the week decides for you.” and features for tasks, calendar, focus, and rewards.",
    page: "/projects/avela/",
    href: "",
    label: "Coming soon",
    summary: "A study planner that helps students plan tasks and study blocks, use a calendar, run focus sessions and see real progress.",
    story: "I built Avela to make a study week easier to see: what is due, what to study next, and how much focus time it took. It is a personal project, and the public demo and source are not out yet.",
    role: "Solo developer",
    status: "In progress · Coming soon",
    tech: ["HTML", "CSS", "JavaScript", "Supabase"]
  }
];

const projectsPin = document.querySelector("#projectsPin");
const projectsDeck = document.querySelector("#projectsDeck");
const projectsPanels = document.querySelector("#projectsPanels");
const projectsFallback = document.querySelector("#projectsFallback");
const projectsFallbackList = document.querySelector("#projectsFallbackList");
const projectsCount = document.querySelector("#projectsCount");

const pad2 = (n) => String(n).padStart(2, "0");
const hostOf = (url) => new URL(url).hostname.replace(/^www\./, "");

// Each sheet in the pile sits a little lower, smaller and turned the other way.
const cardPose = (depth) => ({
  rot: depth === 0 ? -2.2 : (depth % 2 ? 1 : -1) * Math.max(0.8, 3 - depth * 0.3),
  x: depth === 0 ? 0 : (depth % 2 ? 1 : -1) * depth * 16,
  y: depth * 12,
  scale: 1 - depth * 0.04
});

const metaHTML = (p) => `
  <dl class="ppanel-meta">
    <div><dt>Role</dt><dd>${p.role}</dd></div>
    <div><dt>Status</dt><dd>${p.status}</dd></div>
    <div><dt>Tech</dt><dd>${p.tech.join(" · ")}</dd></div>
  </dl>`;

const buildFallbackList = () => {
  if (projectsPin) projectsPin.hidden = true;
  if (!projectsFallback || !projectsFallbackList) return;
  projectsFallbackList.innerHTML = `<ol class="projects-list">${PROJECTS.map((p) => {
    const shot = p.poster || (Array.isArray(p.images) ? p.images[0] : "");
    return `
    <li>
      ${shot ? `<figure class="projects-list-media"><img src="${shot}" alt="${p.alt || `${p.name} preview`}" width="1600" height="1000" loading="lazy" decoding="async"></figure>` : ""}
      <h3>${p.name}</h3>
      <p class="p-summary">${p.summary}</p>
      <p class="p-story">${p.story}</p>
      ${metaHTML(p)}
      ${p.page ? `<p><a class="p-more" href="${p.page}">Read more about ${p.name} <span aria-hidden="true">→</span></a></p>` : ""}
      ${p.href ? `<p><a href="${p.href}">${hostOf(p.href)} ↗</a></p>` : `<p class="p-status">Coming soon</p>`}
    </li>`;
  }).join("")}</ol>`;
  projectsFallback.hidden = false;
};

// Phones get the simple list: the pinned card deck and its poster text are
// too small to read on a phone screen.
const phoneLayout = window.matchMedia("(max-width: 760px)").matches;
const canRunDeck = hasGsap && !reduceMotion && !phoneLayout && projectsPin && projectsDeck && projectsPanels;

if (!canRunDeck) {
  buildFallbackList();
} else {
  const N = PROJECTS.length;
  const SEG = 100;          // timeline units per project
  const HOLD = 0.16;        // part of a project's scroll where its card is on top
  const visitHold = HOLD;

  /* ---------- Build the cards (last in the pile first in the DOM) ---------- */
  const cardHTML = [];
  for (let depth = N - 1; depth >= 0; depth -= 1) {
    const p = PROJECTS[depth];
    // A poster is pictures only. A project without pictures falls back to its wordmark.
    const poster = Array.isArray(p.images) && p.images.length > 0;
    const logoInner = poster
      ? `<img class="pcard-poster" src="${p.images[0]}" alt="${p.alt || p.name}" decoding="async">`
      : `<span class="logo-mark" aria-hidden="true">${p.mark}</span><span class="logo-word">${p.word}</span>${p.sub ? `<span class="logo-sub">${p.sub}</span>` : ""}`;
    const logoClass = `pcard-logo${poster ? " is-poster" : ""}`;
    const logo = p.href
      ? `<a class="${logoClass}" href="${p.href}" data-href="${p.href}" data-label="${p.label}" aria-label="${p.name}. Visit ${hostOf(p.href)}">${logoInner}</a>`
      : `<div class="${logoClass}" data-label="${p.label}">${logoInner}</div>`;
    const num = poster ? "" : `<span class="pcard-num" aria-hidden="true">${pad2(depth + 1)}</span>`;
    cardHTML.push(`<article class="pcard" data-index="${depth}" aria-label="${p.name}"><div class="pcard-shadow" aria-hidden="true"></div><div class="pcard-sheet">${num}${logo}</div></article>`);
  }
  projectsDeck.innerHTML = cardHTML.join("");

  // The panel is either the poster image (which carries the text) or a text block.
  projectsPanels.innerHTML = PROJECTS.map((p, i) => {
    const more = p.page ? `<a class="ppanel-more" href="${p.page}">Read about ${p.name} <span aria-hidden="true">→</span></a>` : "";
    if (p.poster) {
      const alt = `${p.name} poster. ${p.summary} Role: ${p.role}. Status: ${p.status}. Tech: ${p.tech.join(", ")}.`;
      return `<article class="ppanel ppanel-poster" data-index="${i}" aria-labelledby="ppanel-${p.id}">
        <h3 class="ppanel-name visually-hidden" id="ppanel-${p.id}">${p.name}</h3>
        <img src="${p.poster}" width="1600" height="1000" decoding="async" alt="${alt}">
        ${more}
      </article>`;
    }
    return `<article class="ppanel" data-index="${i}" aria-labelledby="ppanel-${p.id}">
      <p class="ppanel-kicker">${pad2(i + 1)} — ${p.name}</p>
      <h3 class="ppanel-name" id="ppanel-${p.id}">${p.name}</h3>
      <p class="ppanel-summary">${p.summary}</p>
      <p class="ppanel-story">${p.story}</p>
      ${metaHTML(p)}
      ${more}
    </article>`;
  }).join("");

  const cards = [...projectsDeck.querySelectorAll(".pcard")].map((el) => ({
    el,
    depth: +el.dataset.index,
    shadow: el.querySelector(".pcard-shadow"),
    logo: el.querySelector(".pcard-logo")
  }));
  const panels = [...projectsPanels.querySelectorAll(".ppanel")];
  let master = null;
  let activeIndex = -1;

  // Every card starts in its place in the pile.
  cards.forEach(({ el, depth, shadow }) => {
    const pose = cardPose(depth);
    window.gsap.set(el, {
      xPercent: -50,
      yPercent: -50,
      x: pose.x,
      y: pose.y,
      rotation: pose.rot,
      scale: pose.scale,
      transformPerspective: 1000,
      transformOrigin: "50% 50%",
      zIndex: N - depth
    });
    window.gsap.set(shadow, { opacity: 0.55, scale: 0.92 });
  });
  window.gsap.set(panels, { autoAlpha: 0, y: 44 });

  const projectPhase = () => {
    const p = master ? master.progress() : 0;
    const idx = Math.min(N - 1, Math.max(0, Math.floor(p * N)));
    return { p, idx, local: p * N - idx };
  };

  const updateDeckState = () => {
    const { p, idx, local } = projectPhase();
    if (idx !== activeIndex) {
      activeIndex = idx;
      if (projectsCount) projectsCount.textContent = N > 1 ? `${pad2(idx + 1)} / ${pad2(N)}` : pad2(idx + 1);
    }
    cards.forEach(({ depth, el, logo }) => {
      const onTop = depth === idx && local < visitHold;
      el.style.pointerEvents = onTop ? "auto" : "none";
      if (logo && logo.tagName === "A") logo.tabIndex = onTop ? 0 : -1;
    });
    panels.forEach((panel, i) => {
      const pos = p * N - i;
      const shown = pos >= 0.3 && (i === N - 1 || pos < 0.86);
      panel.inert = !shown;
      panel.setAttribute("aria-hidden", shown ? "false" : "true");
    });
  };

  master = window.gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: projectsPin,
      start: "top top",
      end: () => `+=${Math.round(N * 1.5 * window.innerHeight)}`,
      pin: true,
      scrub: 0.4,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefresh: updateDeckState
    }
  });
  // The timeline follows the scrub, so its own progress is the true position.
  master.eventCallback("onUpdate", updateDeckState);

  // The pile settles in when the section pins.
  cards.forEach(({ el, depth }) => {
    const pose = cardPose(depth);
    master.fromTo(el,
      { y: pose.y + 46, scale: pose.scale * 0.95, rotation: pose.rot * 0.5 },
      { y: pose.y, scale: pose.scale, rotation: pose.rot, duration: 10, ease: "power2.out", immediateRender: false },
      0
    );
  });

  // Per project: hold on the pile, peel the top sheet away, show its panel.
  PROJECTS.forEach((p, i) => {
    const base = i * SEG;
    const dir = i % 2 === 0 ? 1 : -1;
    const card = cards.find((c) => c.depth === i);

    master.to(card.el, {
      x: () => (window.innerWidth <= 768 ? 0.72 : 0.98) * dir * window.innerWidth,
      y: -34,
      rotation: dir * 16,
      rotationY: dir * 52,
      rotationX: 10,
      skewY: dir * 3,
      scale: 1.06,
      duration: 22,
      ease: "power2.in"
    }, base + 16)
      .to(card.el, { autoAlpha: 0, duration: 5, ease: "power1.in" }, base + 33)
      .to(card.shadow, { scale: 1.4, opacity: 0.95, x: dir * 60, y: 30, duration: 22, ease: "power2.in" }, base + 16)
      .to(projectsDeck, { autoAlpha: 0, duration: 6, ease: "power1.in" }, base + 32);

    // The rest of the pile comes back for the next card.
    if (i < N - 1) {
      master.to(projectsDeck, { autoAlpha: 1, duration: 10, ease: "power1.out" }, base + 82);
    }

    master.fromTo(panels[i], { autoAlpha: 0, y: 44 }, { autoAlpha: 1, y: 0, duration: 14, ease: "power2.out" }, base + 26);
    if (i < N - 1) {
      master.to(panels[i], { autoAlpha: 0, y: -24, duration: 12, ease: "power2.in" }, base + 74);
    }
  });

  // Hold the last panel through the end of the scroll distance.
  const endPad = N * SEG - master.duration();
  if (endPad > 0) master.to({}, { duration: endPad }, master.duration());

  updateDeckState();

  /* ---------- Hover to visit ---------- */
  const visitCursor = document.querySelector("#visitCursor");
  const visitRing = document.querySelector("#visitRing");
  const visitLabel = document.querySelector("#visitLabel");
  const hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (visitCursor && visitRing && visitLabel && hoverPointer) {
    const C = 2 * Math.PI * 44; // matches r="44" in the SVG
    const FILL_MS = 1200;
    visitRing.style.strokeDasharray = String(C);
    visitRing.style.strokeDashoffset = String(C);

    let hover = null;
    let start = 0;
    let raf = 0;
    let navigating = false;
    let lastScroll = -1e9;
    let px = 0;
    let py = 0;

    const resetRing = () => { visitRing.style.strokeDashoffset = String(C); };
    const clearHover = () => {
      hover = null;
      start = 0;
      resetRing();
      visitCursor.classList.remove("is-on");
      document.body.classList.remove("is-visiting");
    };

    const tick = (now) => {
      raf = 0;
      if (!hover) { clearHover(); return; }
      const phase = projectPhase();
      const card = hover.closest(".pcard");
      const depth = card ? +card.dataset.index : -1;
      const onTop = depth === phase.idx && phase.local < visitHold && phase.p < 0.999;
      if (!onTop) { clearHover(); return; }

      const href = hover.dataset.href;
      if (href && !navigating) {
        // The fill waits while the page is moving.
        if (now - lastScroll < 180) start = now;
        const progress = Math.min(1, Math.max(0, (now - start) / FILL_MS));
        visitRing.style.strokeDashoffset = String(C * (1 - progress));
        if (progress >= 1) {
          navigating = true;
          clearHover();
          window.location.href = href;
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    const run = () => { if (!raf && hover) raf = requestAnimationFrame(tick); };

    window.addEventListener("scroll", () => { lastScroll = performance.now(); }, { passive: true });

    document.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      px = event.clientX;
      py = event.clientY;
      visitCursor.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      const logo = event.target.closest ? event.target.closest(".pcard-logo") : null;
      if (logo === hover) { run(); return; }
      if (!logo) { clearHover(); return; }
      hover = logo;
      start = performance.now();
      navigating = false;
      resetRing();
      visitLabel.textContent = logo.dataset.label || "Visit";
      visitCursor.dataset.mode = logo.dataset.href ? "go" : "soon";
      visitCursor.classList.add("is-on");
      document.body.classList.add("is-visiting");
      run();
    }, { passive: true });

    document.documentElement.addEventListener("pointerleave", clearHover);

    // A click opens at once and the ring resets.
    document.addEventListener("click", (event) => {
      if (event.target.closest && event.target.closest(".pcard-logo[data-href]")) {
        navigating = true;
        clearHover();
      }
    }, true);

    // Coming back with the browser Back button must not restart the timer.
    const resetVisit = () => { navigating = false; clearHover(); };
    window.addEventListener("pageshow", resetVisit);
    window.addEventListener("pagehide", resetVisit);
  }
}

/* ==========================================================================
   Section reveals
   Headings rise in first, then the copy below them, then rows and links.
   Each block plays once when it enters view. Off for reduced motion.
   ========================================================================== */
if (hasGsap && !reduceMotion) {
  const reveal = (targets, trigger, vars = {}) => {
    if (!targets.length || !trigger) return;
    window.gsap.from(targets, {
      autoAlpha: 0,
      y: 26,
      duration: 0.85,
      ease: "power3.out",
      stagger: 0.1,
      ...vars,
      scrollTrigger: {
        trigger,
        start: "top 86%",
        toggleActions: "play none none none"
      }
    });
  };

  // Section headings: label, title, then the short note beside it.
  document.querySelectorAll(".section-heading").forEach((heading) => {
    const parts = [...heading.querySelectorAll(".eyebrow, h2")];
    const side = heading.querySelector(":scope > p");
    if (side) parts.push(side);
    reveal(parts, heading);
  });

  // About: paragraphs, then the closing line.
  const aboutCopy = document.querySelector(".about-copy");
  if (aboutCopy) {
    reveal([...aboutCopy.querySelectorAll(":scope > p")], aboutCopy, { y: 22, stagger: 0.12 });
  }

  // Contact: intro text, then each link in turn.
  const contactLayout = document.querySelector(".contact-layout");
  if (contactLayout) {
    const intro = [...contactLayout.querySelectorAll(":scope > div:first-child > *")];
    reveal(intro, contactLayout, { y: 22, stagger: 0.08 });
    const links = [...contactLayout.querySelectorAll(".contact-links a")];
    reveal(links, contactLayout.querySelector(".contact-links"), { y: 18, duration: 0.7, stagger: 0.07, delay: 0.1 });
  }
}

/* ==========================================================================
   Phone project list: each entry rises in as it scrolls into view, and its
   picture settles from a slight zoom. The phone layout uses this list in
   place of the pinned deck. Off for reduced motion.
   ========================================================================== */
if (hasGsap && !reduceMotion && phoneLayout && projectsFallbackList) {
  window.gsap.from(projectsFallbackList.querySelectorAll(".projects-list-media"), {
    autoAlpha: 0,
    y: 30,
    duration: 0.8,
    ease: "power3.out",
    scrollTrigger: { trigger: projectsFallbackList, start: "top 88%" }
  });
  window.gsap.from(projectsFallbackList.querySelectorAll(".projects-list-media img"), {
    scale: 1.12,
    duration: 1.2,
    ease: "power2.out",
    scrollTrigger: { trigger: projectsFallbackList, start: "top 88%" }
  });
  projectsFallbackList.querySelectorAll(".projects-list > li > :not(.projects-list-media)").forEach((el, i) => {
    window.gsap.from(el, {
      autoAlpha: 0,
      y: 22,
      duration: 0.7,
      ease: "power3.out",
      delay: (i % 6) * 0.05,
      scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" }
    });
  });
}

/* ---------- Measure again once fonts and images are ready ---------- */
if (hasGsap) {
  const refresh = () => window.ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  window.addEventListener("load", refresh);
}
