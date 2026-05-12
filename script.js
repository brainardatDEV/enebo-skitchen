const topBar = document.getElementById("topBar");
const header = document.getElementById("siteHeader");
const menuToggle = document.getElementById("menuToggle");
const mobilePanel = document.getElementById("mobilePanel");
const preloader = document.querySelector(".preloader");

const createIcons = () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
};

createIcons();

window.addEventListener("load", () => {
  window.setTimeout(() => {
    preloader?.classList.add("is-hidden");
  }, 450);
});

const updateChrome = () => {
  const isScrolled = window.scrollY > 24;
  header?.classList.toggle("is-scrolled", isScrolled);
  topBar?.classList.toggle("is-hidden", isScrolled);
};

window.addEventListener("scroll", updateChrome, { passive: true });
updateChrome();

menuToggle?.addEventListener("click", () => {
  const isOpen = mobilePanel.classList.toggle("is-open");
  menuToggle.classList.toggle("is-active", isOpen);
  header?.classList.toggle("menu-active", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  mobilePanel.setAttribute("aria-hidden", String(!isOpen));
});

mobilePanel?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobilePanel.classList.remove("is-open");
    menuToggle?.classList.remove("is-active");
    header?.classList.remove("menu-active");
    document.body.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    mobilePanel.setAttribute("aria-hidden", "true");
  });
});

const heroSlides = [...document.querySelectorAll(".hero__slide")];
let heroIndex = 0;

if (heroSlides.length > 1) {
  window.setInterval(() => {
    heroSlides[heroIndex]?.classList.remove("is-active");
    heroIndex = (heroIndex + 1) % heroSlides.length;
    heroSlides[heroIndex]?.classList.add("is-active");
  }, 5600);
}

window.addEventListener(
  "scroll",
  () => {
    const offset = Math.min(window.scrollY * 0.12, 84);
    document.querySelector(".hero__media")?.style.setProperty("--parallax", `${offset}px`);

    document.querySelectorAll(".parallax-image").forEach((image, index) => {
      const direction = index % 2 === 0 ? -1 : 1;
      image.style.transform = `translateY(${direction * Math.min(window.scrollY * 0.015, 18)}px)`;
    });
  },
  { passive: true }
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -44px 0px" }
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 85}ms`;
  revealObserver.observe(element);
});

const menuTabs = [...document.querySelectorAll(".menu-tab")];
const menuPanels = [...document.querySelectorAll(".menu-panel")];

menuTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.menu;

    menuTabs.forEach((item) => {
      const isActive = item === tab;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-selected", String(isActive));
    });

    menuPanels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.panel === target);
    });
  });
});

const galleryRail = document.querySelector(".gallery-rail");
const galleryItems = galleryRail ? [...galleryRail.querySelectorAll(".gallery-item")] : [];
const lightbox = document.getElementById("lightbox");
const lightboxImage = lightbox?.querySelector("img");
const lightboxVideo = lightbox?.querySelector("video");
const lightboxCaption = lightbox?.querySelector("p");
const lightboxClose = lightbox?.querySelector(".lightbox__close");
const lightboxPrev = lightbox?.querySelector('[data-lightbox="prev"]');
const lightboxNext = lightbox?.querySelector('[data-lightbox="next"]');
let activeGalleryIndex = 0;

const getVisibleGalleryItems = () => galleryItems;

const renderLightbox = (item) => {
  if (!lightbox || !lightboxImage || !lightboxVideo || !lightboxCaption || !item) return;

  const isVideo = item.dataset.type === "video";
  lightboxImage.hidden = isVideo;
  lightboxVideo.hidden = !isVideo;

  if (isVideo) {
    lightboxImage.removeAttribute("src");
    lightboxVideo.src = item.dataset.src;
    lightboxVideo.poster = item.dataset.poster || "";
    lightboxVideo.play().catch(() => {});
  } else {
    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxImage.src = item.dataset.src;
    lightboxImage.alt = item.dataset.title;
  }

  lightboxCaption.textContent = item.dataset.title;
};

const openLightbox = (item) => {
  const visibleItems = getVisibleGalleryItems();
  activeGalleryIndex = Math.max(0, visibleItems.indexOf(item));
  renderLightbox(item);
  lightbox?.classList.add("is-open");
  lightbox?.setAttribute("aria-hidden", "false");
  document.body.classList.add("menu-open");
};

const closeLightbox = () => {
  lightbox?.classList.remove("is-open");
  lightbox?.setAttribute("aria-hidden", "true");
  lightboxVideo?.pause();
  document.body.classList.remove("menu-open");
};

const moveLightbox = (direction) => {
  const visibleItems = getVisibleGalleryItems();
  if (!visibleItems.length) return;

  activeGalleryIndex = (activeGalleryIndex + direction + visibleItems.length) % visibleItems.length;
  renderLightbox(visibleItems[activeGalleryIndex]);
};

galleryItems.forEach((item) => {
  item.addEventListener("click", () => openLightbox(item));
});

const setupEndlessGallery = () => {
  if (!galleryRail || galleryItems.length < 2) return;

  galleryItems.forEach((item, index) => {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.tabIndex = -1;
    clone.dataset.clone = "true";
    clone.addEventListener("click", () => openLightbox(galleryItems[index]));
    galleryRail.appendChild(clone);
  });

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  let loopWidth = 0;
  let isPaused = false;
  let resumeTimer;

  const measureLoop = () => {
    loopWidth = galleryRail.scrollWidth / 2;
  };

  const pauseBriefly = () => {
    isPaused = true;
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      isPaused = false;
    }, 1400);
  };

  const normalizeScroll = () => {
    if (!loopWidth) return;
    if (galleryRail.scrollLeft >= loopWidth) {
      galleryRail.scrollLeft -= loopWidth;
    }
  };

  const animateGallery = () => {
    if (!isPaused && !lightbox?.classList.contains("is-open")) {
      galleryRail.scrollLeft += 0.38;
      normalizeScroll();
    }

    window.requestAnimationFrame(animateGallery);
  };

  window.requestAnimationFrame(() => {
    measureLoop();
    animateGallery();
  });

  window.addEventListener("resize", measureLoop);
  galleryRail.addEventListener("scroll", normalizeScroll, { passive: true });
  galleryRail.addEventListener("pointerdown", pauseBriefly);
  galleryRail.addEventListener("wheel", pauseBriefly, { passive: true });
  galleryRail.addEventListener("mouseenter", () => {
    isPaused = true;
  });
  galleryRail.addEventListener("mouseleave", () => {
    isPaused = false;
  });
  galleryRail.addEventListener("focusin", () => {
    isPaused = true;
  });
  galleryRail.addEventListener("focusout", () => {
    isPaused = false;
  });
};

setupEndlessGallery();

lightboxClose?.addEventListener("click", closeLightbox);
lightboxPrev?.addEventListener("click", () => moveLightbox(-1));
lightboxNext?.addEventListener("click", () => moveLightbox(1));

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

window.addEventListener("keydown", (event) => {
  if (!lightbox?.classList.contains("is-open")) return;

  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") moveLightbox(-1);
  if (event.key === "ArrowRight") moveLightbox(1);
});

const quoteModal = document.getElementById("quoteModal");
const quoteForm = document.getElementById("quoteForm");
const quoteClose = quoteModal?.querySelector(".quote-modal__close");
const quoteOpeners = [...document.querySelectorAll("[data-quote-open]")];
const quoteStatus = quoteModal?.querySelector(".quote-form__status");
const quoteSubmit = quoteForm?.querySelector('button[type="submit"]');
const quoteSubmitLabel = quoteSubmit?.textContent || "Send Inquiry";

const setQuoteStatus = (message, type = "") => {
  if (!quoteStatus) return;

  quoteStatus.textContent = message;
  quoteStatus.classList.remove("is-loading", "is-success", "is-error");

  if (type) {
    quoteStatus.classList.add(`is-${type}`);
  }
};

const openQuoteModal = () => {
  setQuoteStatus("");

  quoteModal?.classList.add("is-open");
  quoteModal?.setAttribute("aria-hidden", "false");
  document.body.classList.add("menu-open");
  window.setTimeout(() => {
    quoteForm?.querySelector("input, select, textarea")?.focus();
  }, 80);
};

const closeQuoteModal = () => {
  quoteModal?.classList.remove("is-open");
  quoteModal?.setAttribute("aria-hidden", "true");
  document.body.classList.remove("menu-open");
};

quoteOpeners.forEach((opener) => {
  opener.addEventListener("click", (event) => {
    event.preventDefault();
    openQuoteModal();
  });
});

quoteClose?.addEventListener("click", closeQuoteModal);

quoteModal?.addEventListener("click", (event) => {
  if (event.target === quoteModal) closeQuoteModal();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && quoteModal?.classList.contains("is-open")) {
    closeQuoteModal();
  }
});

quoteForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(quoteForm);
  const payload = Object.fromEntries(formData);

  if (payload.botcheck) {
    return;
  }

  setQuoteStatus("Sending your inquiry...", "loading");

  if (quoteSubmit) {
    quoteSubmit.disabled = true;
    quoteSubmit.textContent = "Sending...";
  }

  try {
    const response = await fetch(quoteForm.action, {
      method: quoteForm.method || "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.success === false) {
      throw new Error(result.message || "Your inquiry could not be sent. Please try again.");
    }

    quoteForm.reset();
    setQuoteStatus("Thank you. Enebos Kitchen will follow up with you shortly.", "success");
  } catch (error) {
    setQuoteStatus(error.message || "Something went wrong. Please try again.", "error");
  } finally {
    if (quoteSubmit) {
      quoteSubmit.disabled = false;
      quoteSubmit.textContent = quoteSubmitLabel;
    }
  }
});

const testimonials = [...document.querySelectorAll(".testimonial")];
const testimonialDots = [...document.querySelectorAll(".testimonial-dot")];
let testimonialIndex = 0;

const showTestimonial = (index) => {
  testimonialIndex = index;
  testimonials.forEach((testimonial, currentIndex) => {
    testimonial.classList.toggle("is-active", currentIndex === index);
  });
  testimonialDots.forEach((dot, currentIndex) => {
    dot.classList.toggle("is-active", currentIndex === index);
  });
};

testimonialDots.forEach((dot) => {
  dot.addEventListener("click", () => showTestimonial(Number(dot.dataset.testimonial)));
});

if (testimonials.length > 1) {
  window.setInterval(() => {
    showTestimonial((testimonialIndex + 1) % testimonials.length);
  }, 6500);
}

document.querySelector(".newsletter")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = event.currentTarget.querySelector("input");
  input.value = "";
  input.placeholder = "Thank you";
});
