import './style.css';

const yearElement = document.getElementById('current-year');
if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
const sections = navLinks
  .map((link) => {
    const targetId = link.getAttribute('href')?.slice(1);
    const section = targetId ? document.getElementById(targetId) : null;
    return section ? { link, section } : null;
  })
  .filter(Boolean);

const heroSection = document.getElementById('inicio');

const setActiveNav = (activeId) => {
  for (const { link, section } of sections) {
    const isActive = section.id === activeId;
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
};

if ('IntersectionObserver' in window && sections.length > 0) {
  const visibleSections = new Map();

  const updateFromVisible = () => {
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) {
      setActiveNav(sections[sections.length - 1].section.id);
      return;
    }

    let topSectionId = null;
    let bestTop = Number.POSITIVE_INFINITY;

    for (const [id, rectTop] of visibleSections.entries()) {
      if (rectTop < bestTop) {
        bestTop = rectTop;
        topSectionId = id;
      }
    }

    if (topSectionId === 'inicio') {
      setActiveNav(null);
    } else if (topSectionId) {
      setActiveNav(topSectionId);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          visibleSections.set(entry.target.id, entry.boundingClientRect.top);
        } else {
          visibleSections.delete(entry.target.id);
        }
      }
      updateFromVisible();
    },
    {
      rootMargin: '-20% 0px -55% 0px',
      threshold: 0,
    }
  );

  if (heroSection) {
    observer.observe(heroSection);
  }
  for (const { section } of sections) {
    observer.observe(section);
  }

  let wasAtBottom = false;

  window.addEventListener(
    'scroll',
    () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && !wasAtBottom) {
        wasAtBottom = true;
        setActiveNav(sections[sections.length - 1].section.id);
      } else if (!atBottom && wasAtBottom) {
        wasAtBottom = false;
        updateFromVisible();
      }
    },
    { passive: true }
  );
}
