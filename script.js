// script.js
// Theme toggle, mobile menu animation, smooth offset scrolling, active nav highlighting,
// and IntersectionObserver-based scroll animations (fade-up).

(() => {
  const THEME_KEY = 'theme-preference'; // "light" | "dark" | "system"
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const yearEl = document.getElementById('year');
  const header = document.getElementById('site-header');

  // ---------- THEME ----------

  function updateIcon(theme) {
    if (!themeIcon) return;
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    toggleBtn?.setAttribute('aria-pressed', theme === 'dark');
  }

  function applyTheme(theme) {
    if (theme === 'system') {
      root.removeAttribute('data-theme');
      root.classList.remove('dark');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      updateIcon(prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', theme);
      if (theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark');
      updateIcon(theme);
    }
  }

  function getStoredTheme() {
    try { return localStorage.getItem(THEME_KEY) || 'system'; }
    catch (e) { return 'system'; }
  }

  function storeTheme(value) {
    try { localStorage.setItem(THEME_KEY, value); } catch (e) {}
  }

  function nextTheme(current) {
    if (current === 'system') return 'dark';
    if (current === 'dark') return 'light';
    return 'system';
  }

  (function initTheme() {
    const stored = getStoredTheme();
    applyTheme(stored);

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (getStoredTheme() === 'system') applyTheme('system');
    });

    toggleBtn?.addEventListener('click', () => {
      const current = getStoredTheme();
      const next = nextTheme(current);
      storeTheme(next);
      applyTheme(next);
    });
  })();

  // ---------- Year ----------

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- MOBILE MENU ----------

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      if (!isOpen) {
        mobileMenu.classList.add('open');
        mobileMenu.setAttribute('aria-hidden', 'false');
      } else {
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
      }
    });

    // close when clicking a mobile link
    mobileMenu.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ---------- SMOOTH SCROLL WITH OFFSET & ACTIVE NAV ----------

  const navLinks = document.querySelectorAll('.nav-list a');
  const allLinks = document.querySelectorAll('a[href^="#"]');

  function headerHeight() {
    return header ? Math.max(header.offsetHeight, 64) : 64;
  }

  // Smooth scroll that accounts for sticky header offset.
  function scrollToHash(hash) {
    if (!hash) return;
    const target = document.querySelector(hash);
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY - headerHeight() + 8; // small gap
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  // Attach click handler to in-page links to use offset scroll
  allLinks.forEach(a => {
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;

    a.addEventListener('click', (e) => {
      // let external anchors (like "#") behave as usual
      if (href === '#') return;
      e.preventDefault();
      scrollToHash(href);
      // update focus for accessibility
      const target = document.querySelector(href);
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
      // close mobile menu if open
      if (mobileMenu && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        menuToggle?.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Active nav highlighting while scrolling
  const sections = [...document.querySelectorAll('main section[id]')];
  function setActiveNav() {
    const scrollPos = window.scrollY + headerHeight() + 12;

    let currentId = sections[0]?.id || '';
    for (const sec of sections) {
      if (scrollPos >= sec.offsetTop) currentId = sec.id;
    }

    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', setActiveNav, { passive: true });
  window.addEventListener('resize', setActiveNav);
  setActiveNav();

  // ---------- INTERSECTION OBSERVER: scroll animations ----------

  const observerOptions = { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.12 };
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        // if you want one-time animation: unobserve
        io.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach(el => io.observe(el));

  // ---------- CONTACT FORM (demo) ----------

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = 'Sending…';
      btn.disabled = true;

      setTimeout(() => {
        alert('Thanks — this is a demo. Hook the form up to a backend to actually send messages.');
        btn.textContent = original;
        btn.disabled = false;
        contactForm.reset();
      }, 700);
    });
  }

})();
