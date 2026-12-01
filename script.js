const langToggle = document.getElementById('langToggle');
const themeToggle = document.getElementById('themeToggle');
const menu = document.querySelector('.menu');
const navLinksContainer = document.querySelector('.nav-links');
const navItems = Array.from(document.querySelectorAll('.nav-links a'));
const themeMeta = document.querySelector('meta[name="theme-color"]');

function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The theme and language controls still work for the current page.
  }
}

let language = safeStorageGet('portfolio-language') || 'en';

function setLanguage(lang) {
  language = lang === 'id' ? 'id' : 'en';
  document.querySelectorAll('[data-en][data-id]').forEach((element) => {
    element.textContent = language === 'en' ? element.dataset.en : element.dataset.id;
  });

  if (langToggle) {
    langToggle.textContent = language === 'en' ? 'ID' : 'EN';
    langToggle.setAttribute(
      'aria-label',
      language === 'en' ? 'Switch to Indonesian' : 'Switch to English'
    );
  }

  document.documentElement.lang = language;
  document.title = language === 'en'
    ? 'Abdulhabib Hasibuan | Information Systems Graduate'
    : 'Abdulhabib Hasibuan | Lulusan Sistem Informasi';
  safeStorageSet('portfolio-language', language);
}

function setTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark-mode', isDark);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  document.body.classList.toggle('dark-mode', isDark);
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

  if (themeMeta) {
    themeMeta.setAttribute('content', isDark ? '#0b1220' : '#0f172a');
  }

  if (themeToggle) {
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Activate light mode' : 'Activate dark mode'
    );
    themeToggle.title = isDark ? 'Activate light mode' : 'Activate dark mode';
  }

  safeStorageSet('portfolio-theme', isDark ? 'dark' : 'light');
  safeStorageSet('theme', isDark ? 'dark' : 'light');
  void document.documentElement.offsetHeight;
}

function closeMenu() {
  if (!navLinksContainer || !menu) return;
  navLinksContainer.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Open navigation');
}

function initScrollReveal() {
  const revealNodes = document.querySelectorAll('.reveal');
  if (!revealNodes.length) return;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealNodes.forEach((node) => revealObserver.observe(node));
}

function initActiveNavObserver() {
  if (!navItems.length || !('IntersectionObserver' in window)) return;

  const sectionMap = new Map();
  navItems.forEach((link) => {
    const targetId = link.getAttribute('href')?.slice(1);
    const section = targetId ? document.getElementById(targetId) : null;
    if (section) sectionMap.set(section, link);
  });

  if (!sectionMap.size) return;

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeLink = sectionMap.get(entry.target);
        if (!activeLink) return;
        navItems.forEach((item) => item.classList.remove('active'));
        activeLink.classList.add('active');
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );

  sectionMap.forEach((_, section) => navObserver.observe(section));
}

if (langToggle) {
  langToggle.addEventListener('click', () => setLanguage(language === 'en' ? 'id' : 'en'));
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    setTheme(document.body.classList.contains('dark-mode') ? 'light' : 'dark');
  });
}

if (menu && navLinksContainer) {
  menu.addEventListener('click', () => {
    const isOpen = navLinksContainer.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(isOpen));
    menu.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  navLinksContainer.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 760) closeMenu();
});

setLanguage(language);
setTheme(safeStorageGet('portfolio-theme') || safeStorageGet('theme') || 'light');
initScrollReveal();
initActiveNavObserver();
