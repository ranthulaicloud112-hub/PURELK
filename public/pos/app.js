/**
 * Purelk POS — Promotional Website Interactions & Easy Config
 * Update SITE_CONFIG below with your real phone number, WhatsApp, and installer URL.
 */

const SITE_CONFIG = {
  mainSiteUrl: '/',
  contactUrl: '/#contact',
  phoneDisplay: '+94 77 157 0310',
  phoneHref: 'tel:+94771570310',
  whatsappNumber: '94771570310', // Digits only, country code first (pulled from purelk.com)
  socials: {
    tiktok: 'https://www.tiktok.com/@pure.lk',
    instagram: 'https://www.instagram.com/100pure.lk',
    facebook: 'https://facebook.com/purelk',
  },
  // Optional: host Purelk POS Setup 0.1.0.exe on GitHub Releases, Cloudflare R2, or Google Drive and paste its URL here:
  installerDownloadUrl: '',
};

const SCREENS = {
  counter: {
    title: 'Clean, high-speed cashier counter',
    desc: 'Keep queues moving with a focused two-pane billing screen. Scan any barcode or filter by category while the cart updates live on the right.',
    img: './assets/screens/pos-counter.png',
    alt: 'Purelk POS cashier counter showing product catalog and active order cart',
    bullets: [
      'Instant search by product name, SKU, or barcode',
      'Live low-stock badges right on item cards',
      'Per-item discounts and quick quantity adjustments',
      'One-click lock screen without closing the shift',
    ],
  },
  overview: {
    title: 'Real-time shift & sales overview',
    desc: 'Unlock Manager Mode with a 6-digit PIN to inspect the open register, expected cash in the drawer, daily revenue, and low-stock alerts at a glance.',
    img: './assets/screens/pos-overview.png',
    alt: 'Purelk POS Manager Mode register overview showing active shift and daily revenue',
    bullets: [
      'Live active shift status & expected cash drawer total',
      'Breakdown of cash, card, voids, refunds, and tax',
      'Today’s receipt count and gross/net sales summary',
      '11 dedicated manager modules in a clean sidebar',
    ],
  },
  products: {
    title: 'Effortless product & stock catalog',
    desc: 'Add, edit, or search your entire store inventory in seconds. Stock deducts automatically on every sale and logs movements inside Stock Control.',
    img: './assets/screens/pos-products.png',
    alt: 'Purelk POS Products Catalog table showing SKUs, categories, prices, and stock',
    bullets: [
      'Manage SKU, category, price, and stock quantity',
      'Toggle discount eligibility per product',
      'Bulk import catalog from JSON inside Manager Mode',
      'Dedicated Stock Control tab for adjustments & logs',
    ],
  },
  receipt: {
    title: 'Crisp 58mm & 80mm thermal receipts',
    desc: 'Print clean, branded receipts silently on Windows thermal printers — or preview them instantly in the online demo before buying.',
    img: './assets/screens/pos-receipt.png',
    alt: 'Purelk POS thermal receipt preview modal showing an itemized 80mm receipt in LKR',
    bullets: [
      'Choose 58mm or 80mm paper width in Shop Profile',
      'Customize shop name, address, phone, logo & footer',
      'Works with USB, network & Bluetooth Windows printers',
      'Built-in test print utility and reprint from Shift Sales',
    ],
  },
};

/* Toast helper */
const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

/* Apply configurable links */
(function initConfig() {
  const waBase = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    'Hi! I would like to learn more about Purelk POS.'
  )}`;
  const waLink = document.getElementById('whatsapp-link');
  const fabWa = document.getElementById('fab-whatsapp');
  const phoneLink = document.getElementById('phone-link');
  const phoneLabel = document.getElementById('phone-label');
  const downloadBtn = document.getElementById('download-btn');
  const yearEl = document.getElementById('year');

  if (waLink) waLink.href = waBase;
  if (fabWa) fabWa.href = waBase;
  if (phoneLink) phoneLink.href = SITE_CONFIG.phoneHref;
  if (phoneLabel) phoneLabel.textContent = SITE_CONFIG.phoneDisplay;
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (SITE_CONFIG.socials) {
    document.querySelectorAll('[data-social]').forEach((el) => {
      const url = SITE_CONFIG.socials[el.dataset.social];
      if (url) el.href = url;
    });
  }

  if (downloadBtn) {
    if (SITE_CONFIG.installerDownloadUrl) {
      downloadBtn.href = SITE_CONFIG.installerDownloadUrl;
      downloadBtn.removeAttribute('target');
      downloadBtn.setAttribute('download', 'Purelk POS Setup 0.1.0.exe');
      downloadBtn.innerHTML = 'Download .exe <span class="btn-arrow">↓</span>';
    } else {
      downloadBtn.href = SITE_CONFIG.contactUrl;
    }
  }
})();

/* Light / Dark Theme Toggle */
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('purelk-theme', next);
  });
}

/* Mobile Menu Drawer (smooth CSS grid-template-rows) */
const siteHeader = document.querySelector('.site-header');
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');

function closeMobileMenu() {
  if (!mobileMenu || !menuToggle) return;
  mobileMenu.classList.remove('is-open');
  siteHeader?.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}

if (menuToggle && mobileMenu) {
  mobileMenu.hidden = false;
  menuToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    siteHeader?.classList.toggle('menu-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });
}

/* Interactive Screen Showcase Tabs (smooth cross-fade + auto-switch + lightbox) */
const screensSection = document.getElementById('screens');
const showcasePanel = document.getElementById('showcase-panel');
const showcaseMedia = document.getElementById('showcase-media');
const tabButtons = [...document.querySelectorAll('.tab-btn')];
const screenTitle = document.getElementById('screen-title');
const screenDesc = document.getElementById('screen-desc');
const screenImg = document.getElementById('screen-img');
const screenBarTitle = document.getElementById('screen-bar-title');
const screenBullets = document.getElementById('screen-bullets');
const prevBtn = document.getElementById('screen-prev');
const nextBtn = document.getElementById('screen-next');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');

const SCREEN_BAR_LABELS = {
  counter: 'Purelk POS v0.1.0 — Cashier Counter',
  overview: 'Purelk POS v0.1.0 — Manager Overview',
  products: 'Purelk POS v0.1.0 — Products & Stock',
  receipt: 'Purelk POS v0.1.0 — 80mm Thermal Receipt',
};

const AUTOPLAY_MS = 4500;
let currentTabIdx = 0;
let tabSwitchTimer;
let autoplayTimer;
let autoplayPaused = false;
let screensInView = false;

screensSection?.style.setProperty('--autoplay-ms', AUTOPLAY_MS + 'ms');

function restartProgressBar(btn) {
  const bar = btn?.querySelector('.tab-progress');
  if (!bar) return;
  bar.style.animation = 'none';
  void bar.offsetWidth;
  bar.style.animation = '';
}

function scheduleNextAuto() {
  clearTimeout(autoplayTimer);
  if (autoplayPaused || !screensInView || tabButtons.length < 2) return;
  autoplayTimer = setTimeout(() => {
    selectScreen((currentTabIdx + 1) % tabButtons.length);
  }, AUTOPLAY_MS);
}

function setAutoplayPaused(paused) {
  autoplayPaused = paused;
  screensSection?.classList.toggle('screens-paused', paused);
  if (paused) {
    clearTimeout(autoplayTimer);
  } else {
    restartProgressBar(tabButtons[currentTabIdx]);
    scheduleNextAuto();
  }
}

function selectScreen(idx) {
  const btn = tabButtons[idx];
  if (!btn) return;
  const key = btn.dataset.tab;
  const data = SCREENS[key];
  if (!data) return;

  currentTabIdx = idx;
  tabButtons.forEach((b, i) => {
    const active = i === idx;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  restartProgressBar(btn);

  clearTimeout(tabSwitchTimer);
  showcasePanel?.classList.add('is-switching');

  tabSwitchTimer = setTimeout(() => {
    if (screenTitle) screenTitle.textContent = data.title;
    if (screenDesc) screenDesc.textContent = data.desc;
    if (screenBarTitle) screenBarTitle.textContent = SCREEN_BAR_LABELS[key] || 'Purelk POS v0.1.0';
    if (screenImg) {
      screenImg.src = data.img;
      screenImg.alt = data.alt;
    }
    if (screenBullets) {
      screenBullets.innerHTML = data.bullets.map((item) => `<li>${item}</li>`).join('');
    }
    requestAnimationFrame(() => showcasePanel?.classList.remove('is-switching'));
  }, 170);

  scheduleNextAuto();
}

tabButtons.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    if (idx === currentTabIdx) {
      restartProgressBar(btn);
      scheduleNextAuto();
      return;
    }
    selectScreen(idx);
  });
});

prevBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  selectScreen((currentTabIdx - 1 + tabButtons.length) % tabButtons.length);
});

nextBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  selectScreen((currentTabIdx + 1) % tabButtons.length);
});

// Pause auto-switching while hovering over the panel or tabs
showcasePanel?.addEventListener('mouseenter', () => setAutoplayPaused(true));
showcasePanel?.addEventListener('mouseleave', () => {
  if (lightbox?.hidden) setAutoplayPaused(false);
});
document.querySelector('.screen-tabs')?.addEventListener('mouseenter', () => setAutoplayPaused(true));
document.querySelector('.screen-tabs')?.addEventListener('mouseleave', () => {
  if (lightbox?.hidden) setAutoplayPaused(false);
});

// Only auto-switch while the section is visible on screen
if (screensSection && 'IntersectionObserver' in window) {
  const screenObs = new IntersectionObserver(
    (entries) => {
      screensInView = entries[0].isIntersecting;
      screensSection.classList.toggle('screens-paused', !screensInView || autoplayPaused);
      if (screensInView && !autoplayPaused) {
        restartProgressBar(tabButtons[currentTabIdx]);
        scheduleNextAuto();
      } else {
        clearTimeout(autoplayTimer);
      }
    },
    { threshold: 0.2 }
  );
  screenObs.observe(screensSection);
} else {
  screensInView = true;
  scheduleNextAuto();
}

// Click-to-zoom lightbox
function openLightbox() {
  if (!lightbox || !lightboxImg || !screenImg) return;
  setAutoplayPaused(true);
  lightboxImg.src = screenImg.src;
  lightboxImg.alt = screenImg.alt;
  if (lightboxCaption) lightboxCaption.textContent = screenTitle?.textContent || '';
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.style.overflow = '';
  setAutoplayPaused(false);
}

showcaseMedia?.addEventListener('click', openLightbox);
showcaseMedia?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openLightbox();
  }
});
lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
});

/* Click-to-copy Demo PIN Pills */
document.querySelectorAll('.pin-pill[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const pin = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(pin);
      showToast(`Copied PIN ${pin}`);
    } catch (_) {
      showToast(`Demo PIN: ${pin}`);
    }
  });
});

/* FAQ Accordion (smooth CSS grid-template-rows) */
document.querySelectorAll('.faq-a').forEach((ans) => {
  ans.hidden = false;
});

document.querySelectorAll('.faq-q').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const willOpen = !item?.classList.contains('is-open');
    document.querySelectorAll('.faq-item.is-open').forEach((other) => {
      if (other !== item) {
        other.classList.remove('is-open');
        other.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
      }
    });
    item?.classList.toggle('is-open', willOpen);
    btn.setAttribute('aria-expanded', String(willOpen));
  });
});

/* Smooth Scroll (Lenis if available) + Morphing Pill Header + Scroll Reveals + Parallax */
(function initMotion() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;

  if (typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  function smoothScrollTo(target) {
    if (lenis) {
      lenis.scrollTo(target, { offset: target === 0 ? 0 : -80 });
    } else if (target === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target instanceof Element) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Logo click -> smoothly return to top of home page & clear hash
  document.querySelectorAll('a.brand').forEach((logo) => {
    logo.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      smoothScrollTo(0);
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  // In-page anchor links -> smooth scroll with header offset
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      smoothScrollTo(id === '#top' ? 0 : target);
      window.history.replaceState(null, '', id);
    });
  });

  // Morphing header pill + subtle hero badge parallax
  const badgeTL = document.querySelector('.float-badge-tl');
  const badgeBR = document.querySelector('.float-badge-br');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 24);
    }
    if (!reducedMotion && window.innerWidth > 1024 && y < 700) {
      if (badgeTL) badgeTL.style.translate = `0 ${(-y * 0.045).toFixed(1)}px`;
      if (badgeBR) badgeBR.style.translate = `0 ${(y * 0.055).toFixed(1)}px`;
    }
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  // Staggered IntersectionObserver reveals
  const revealGroups = [
    '.section-head',
    '.metrics-bar',
    '.steps-grid .step-card',
    '.bento-grid .feature-card',
    '.showcase-panel',
    '.demo-banner',
    '.industry-grid .industry-card',
    '.pricing-grid .price-card',
    '.faq-list .faq-item',
    '.contact-card',
  ];

  const targets = [];
  revealGroups.forEach((selector) => {
    const els = document.querySelectorAll(selector);
    els.forEach((el, idx) => {
      el.setAttribute('data-reveal', '');
      if (els.length > 1) {
        el.style.setProperty('--reveal-delay', `${Math.min(idx * 65, 320)}ms`);
      }
      if (el.getBoundingClientRect().top < window.innerHeight * 0.94) {
        el.classList.add('is-shown');
      } else {
        targets.push(el);
      }
    });
  });

  if (targets.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-shown');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    targets.forEach((el) => observer.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-shown'));
  }

  // Smooth fade-out transition when navigating to demo.html
  document.querySelectorAll('a[href$="demo.html"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return;
      e.preventDefault();
      const dest = link.getAttribute('href');
      document.body.classList.add('is-leaving');
      setTimeout(() => {
        window.location.href = dest;
      }, 200);
    });
  });
  window.addEventListener('pageshow', () => document.body.classList.remove('is-leaving'));
})();

/* Quick WhatsApp Inquiry Form */
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = contactForm.name.value.trim();
    const phone = contactForm.phone.value.trim();
    const type = contactForm.type.value;
    const msg = contactForm.message.value.trim();

    if (!name || !phone) {
      formStatus.className = 'form-status error';
      formStatus.textContent = 'Please enter your name and phone / WhatsApp number.';
      return;
    }

    const summary = [
      `Hi PURE.LK, my name is ${name}.`,
      `Phone: ${phone}`,
      `Business type: ${type}`,
      `Inquiry about: Purelk POS`,
      msg ? `Message: ${msg}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    formStatus.className = 'form-status';
    window.open(
      `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(summary)}`,
      '_blank',
      'noopener,noreferrer'
    );
    formStatus.textContent = 'Opening WhatsApp with your inquiry details…';
    contactForm.reset();
  });
}


