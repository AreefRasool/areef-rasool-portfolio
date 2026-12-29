/**
 * main.js — Areef Rasool · 3D portfolio
 * Orchestrates the WebGL hero scene, the interactive 3D project universe,
 * project + archive rendering, filtering, preloader and GSAP motion system.
 */
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Experience } from './three/Experience.js';
import { Nebula } from './three/world/Nebula.js';
import { Starfield } from './three/world/Starfield.js';
import { AICore } from './three/world/AICore.js';
import { ProjectUniverse } from './three/ProjectUniverse.js';
import { PROJECTS, FILTERS, COURSEWORK } from './projects.js';
import { buildProjectArt } from './art.js';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

let experience = null;
let universe = null;

/* ================================================================== */
/*  Preloader                                                          */
/* ================================================================== */
document.body.classList.add('is-loading');

const loader = $('#loader');
const loaderPercent = $('#loader-percent');
const loaderFill = $('#loader-fill');
const loaderStatus = $('#loader-status');
const loaderSteps = [
  [0, 'Initializing the universe'],
  [28, 'Igniting the AI core'],
  [56, 'Plotting project orbits'],
  [82, 'Polishing the pixels'],
  [97, 'Almost there'],
];

function initLoader() {
  const startTime = performance.now();
  const duration = reducedMotion ? 350 : 1800;
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    if (loaderPercent) loaderPercent.textContent = '100';
    if (loaderFill) loaderFill.style.transform = 'scaleX(1)';
    if (loaderStatus) loaderStatus.textContent = 'Welcome';
    if (loader) loader.classList.add('is-done');

    window.setTimeout(() => {
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-loaded');
      playHeroIntro();
      initAfterLoad();
      window.setTimeout(() => loader && loader.remove(), 900);
    }, reducedMotion ? 40 : 260);
  };

  const tick = (now) => {
    const t = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 2.4);
    const pct = Math.round(eased * 100);
    if (loaderPercent) loaderPercent.textContent = String(pct);
    if (loaderFill) loaderFill.style.transform = `scaleX(${eased})`;
    for (let i = loaderSteps.length - 1; i >= 0; i--) {
      if (pct >= loaderSteps[i][0] && loaderStatus) {
        loaderStatus.textContent = loaderSteps[i][1];
        break;
      }
    }
    if (t < 1) requestAnimationFrame(tick);
    else finish();
  };

  requestAnimationFrame(tick);
  // Safety net: never leave a visitor stuck behind the loader
  window.setTimeout(finish, reducedMotion ? 900 : 3600);
}

/* ================================================================== */
/*  Hero intro                                                         */
/* ================================================================== */
function playHeroIntro() {
  const heroBits = ['.hero-eyebrow', '.hero-sub', '.hero-cta', '.hero-stats', '.hero-chip'];
  const lines = $$('.hero-line-inner');

  if (reducedMotion) {
    gsap.set([...heroBits, ...lines, '.hero-scroll', '.hero-side'], { clearProps: 'all' });
    return;
  }

  gsap.set(heroBits, { autoAlpha: 0, y: 24 });
  gsap.set(['.hero-scroll', '.hero-side'], { autoAlpha: 0 });
  gsap.set(lines, { yPercent: 115, rotate: 2 });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.hero-eyebrow', { autoAlpha: 1, y: 0, duration: 0.7 })
    .to(lines, { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.09, ease: 'expo.out' }, '-=0.38')
    .to('.hero-sub', { autoAlpha: 1, y: 0, duration: 0.8 }, '-=0.62')
    .to('.hero-cta', { autoAlpha: 1, y: 0, duration: 0.8 }, '-=0.55')
    .to('.hero-stats', { autoAlpha: 1, y: 0, duration: 0.8 }, '-=0.58')
    .to('.hero-chip', { autoAlpha: 1, y: 0, duration: 0.8 }, '-=0.6')
    .to(['.hero-scroll', '.hero-side'], { autoAlpha: 1, duration: 0.9, stagger: 0.1 }, '-=0.35');
}

/* ================================================================== */
/*  Hero Three.js scene                                                */
/* ================================================================== */
function initHero3D() {
  const container = $('#canvas-container');
  if (!container) return;
  try {
    experience = new Experience({ container });
    experience.add(new Nebula());
    experience.add(new Starfield({ count: 3200, radius: 58 }));
    experience.add(new AICore());
  } catch (error) {
    console.warn('WebGL hero unavailable — using CSS fallback.', error);
    document.body.classList.add('no-webgl');
    container.style.display = 'none';
  }
}

/* ================================================================== */
/*  Projects rendering                                                 */
/* ================================================================== */
function svgArrow() {
  return `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 15L15 5M7 5h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function renderProjects() {
  const grid = $('#projects-grid');
  if (!grid) return;

  grid.innerHTML = PROJECTS.map((project, index) => {
    const num = String(index + 1).padStart(2, '0');
    const isLive = Boolean(project.live);
    const liveAction = isLive
      ? `<a class="project-link project-link--primary" href="${project.live}" target="_blank" rel="noopener noreferrer" aria-label="Open the live demo of ${escapeHtml(project.title)}">
          <span>Live demo</span>${svgArrow()}
        </a>`
      : '';
    const repoAction = `<a class="project-link ${isLive ? '' : 'project-link--primary'}" href="${project.repo}" target="_blank" rel="noopener noreferrer" aria-label="Open the source repository of ${escapeHtml(project.title)}">
        <span>${isLive ? 'Source' : 'View repository'}</span>${svgArrow()}
      </a>`;

    return `
      <article
        class="project-card"
        data-group="${project.group}"
        data-id="${project.id}"
        style="--accent:${project.color}; --accent-2:${project.color2}"
      >
        <div class="card-shell">
          <div class="card-art">
            ${buildProjectArt(project)}
            <span class="card-index" aria-hidden="true">${num}</span>
            <span class="card-badge ${isLive ? 'is-live' : 'is-repo'}">
              <i aria-hidden="true"></i>${escapeHtml(project.badge)}
            </span>
            <span class="card-art-fade" aria-hidden="true"></span>
          </div>
          <div class="card-body">
            <div class="card-kicker">
              <span>${escapeHtml(project.category)}</span>
              <span class="card-year">${escapeHtml(project.year)}</span>
            </div>
            <h3 class="card-title">${escapeHtml(project.title)}</h3>
            <p class="card-desc">${escapeHtml(project.desc)}</p>
            <ul class="card-tags" aria-label="Tech stack">
              ${project.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join('')}
            </ul>
            <div class="card-actions">
              ${liveAction}
              ${repoAction}
            </div>
          </div>
          <span class="card-shine" aria-hidden="true"></span>
        </div>
      </article>
    `;
  }).join('');
}

function initCardTilt() {
  if (reducedMotion || !finePointer) return;
  $$('.project-card').forEach((card) => {
    const shell = $('.card-shell', card);
    let rect = null;

    card.addEventListener('pointerenter', () => {
      rect = card.getBoundingClientRect();
    });
    card.addEventListener('pointermove', (event) => {
      if (!rect) rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      gsap.to(shell, {
        rotateY: (px - 0.5) * 7,
        rotateX: (0.5 - py) * 7,
        y: -6,
        transformPerspective: 1100,
        duration: 0.5,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
    card.addEventListener('pointerleave', () => {
      rect = null;
      gsap.to(shell, {
        rotateY: 0,
        rotateX: 0,
        y: 0,
        duration: 0.8,
        ease: 'elastic.out(1, 0.65)',
        overwrite: 'auto',
        clearProps: 'transform',
      });
    });
  });
}

/* ================================================================== */
/*  Filtering                                                          */
/* ================================================================== */
function initFilters() {
  const bar = $('#filter-bar');
  const grid = $('#projects-grid');
  const result = $('#filter-result');
  if (!bar || !grid) return;

  const buttons = $$('.filter-btn', bar);

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      buttons.forEach((b) => {
        const active = b === button;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      const cards = $$('.project-card', grid);
      cards.forEach((card) => gsap.killTweensOf(card));
      let visibleCount = 0;
      let shownIndex = 0;

      cards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.group === filter;
        if (matches) {
          visibleCount += 1;
          card.style.display = '';
          if (!reducedMotion) {
            gsap.fromTo(
              card,
              { autoAlpha: 0, y: 26, scale: 0.97 },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.55,
                ease: 'power3.out',
                delay: shownIndex * 0.045,
                overwrite: 'auto',
                clearProps: 'transform',
              }
            );
          }
          shownIndex += 1;
        } else if (!reducedMotion) {
          gsap.to(card, {
            autoAlpha: 0,
            y: 14,
            scale: 0.97,
            duration: 0.22,
            ease: 'power2.in',
            overwrite: 'auto',
            onComplete: () => {
              card.style.display = 'none';
            },
          });
        } else {
          card.style.display = 'none';
        }
      });

      const label = (FILTERS.find((f) => f.id === filter) || {}).label || 'work';
      if (result) {
        result.textContent =
          filter === 'all'
            ? `Showing all ${visibleCount} projects`
            : `Showing ${visibleCount} ${label} project${visibleCount === 1 ? '' : 's'}`;
      }

      window.setTimeout(() => ScrollTrigger.refresh(), 620);
    });
  });
}

/* ================================================================== */
/*  Project universe (second WebGL scene)                              */
/* ================================================================== */
function renderUniverseLegend() {
  const legend = $('#universe-legend');
  if (!legend) return;
  const groups = [
    { id: 'ai', label: 'AI & Agents', color: '#22d3ee' },
    { id: 'data', label: 'Data & Analytics', color: '#facc15' },
    { id: 'web', label: 'Web & Systems', color: '#a78bfa' },
  ];
  legend.innerHTML = groups
    .map((g) => {
      const count = PROJECTS.filter((p) => p.group === g.id).length;
      return `<span class="legend-item"><i style="background:${g.color}; box-shadow:0 0 12px ${g.color}"></i>${g.label}<b>${count}</b></span>`;
    })
    .join('');
}

function openProject(project) {
  const url = project.live || project.repo;
  if (!url) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function initUniverse() {
  const canvas = $('#universe-canvas');
  const fallback = $('#universe-fallback');
  const tooltip = $('#universe-tooltip');
  if (!canvas) return;
  try {
    universe = new ProjectUniverse({
      canvas,
      tooltip,
      projects: PROJECTS,
      onOpen: openProject,
    });
  } catch (error) {
    console.warn('Project universe WebGL unavailable.', error);
    if (fallback) fallback.classList.add('is-visible');
    canvas.style.display = 'none';
  }
}

/* ================================================================== */
/*  Coursework archive                                                 */
/* ================================================================== */
function linkKind(label, url) {
  if (/live/i.test(label)) return 'live';
  if (/notebook/i.test(label)) return 'notebook';
  if (/slides/i.test(label) || /\.pptx$/i.test(url)) return 'slides';
  if (/power bi|\.pbix$/i.test(label + url)) return 'bi';
  if (/csv|logs|chart/i.test(label)) return 'data';
  if (/report|manual|proposal|brief/i.test(label)) return 'doc';
  return 'file';
}

function renderArchive() {
  const grid = $('#archive-grid');
  if (!grid) return;

  grid.innerHTML = COURSEWORK.map((course) => {
    const stats = course.stats.map((s) => `<li>${escapeHtml(s)}</li>`).join('');
    const items = course.items
      .map((item, index) => {
        const links = item.links
          .map((link) => {
            const kind = linkKind(link.label, link.url);
            return `<a class="archive-link archive-link--${kind}${link.primary ? ' is-primary' : ''}" href="${link.url}" target="_blank" rel="noopener noreferrer">
              <span>${escapeHtml(link.label)}</span><i aria-hidden="true">↗</i>
            </a>`;
          })
          .join('');
        return `
          <li class="archive-item">
            <div class="archive-item-head">
              <span class="archive-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
              <div>
                <h4>${escapeHtml(item.title)}</h4>
                <p class="archive-meta">${escapeHtml(item.meta)}</p>
              </div>
            </div>
            <p class="archive-desc">${escapeHtml(item.desc)}</p>
            <div class="archive-links">${links}</div>
          </li>
        `;
      })
      .join('');

    return `
      <article class="archive-panel reveal" style="--accent:${course.color}; --accent-2:${course.accent2}">
        <div class="archive-head">
          <div class="archive-code">${escapeHtml(course.code)}</div>
          <div>
            <h3>${escapeHtml(course.name)}</h3>
            <p class="archive-tagline">${escapeHtml(course.tagline)}</p>
          </div>
        </div>
        <p class="archive-summary">${escapeHtml(course.summary)}</p>
        <ul class="archive-stats" aria-label="Highlights">${stats}</ul>
        <ol class="archive-items">${items}</ol>
        <a class="archive-repo" href="${course.repo}" target="_blank" rel="noopener noreferrer">
          <span>View the full ${escapeHtml(course.code)} repository</span>
          <span class="archive-repo-icon" aria-hidden="true">${svgArrow()}</span>
        </a>
      </article>
    `;
  }).join('');
}

/* ================================================================== */
/*  Scroll reveals & counters                                          */
/* ================================================================== */
function initScrollReveals() {
  const els = $$('.reveal');
  if (reducedMotion) {
    els.forEach((el) => el.classList.add('is-visible'));
  } else {
    gsap.set(els, { autoAlpha: 0, y: 36 });
    ScrollTrigger.batch(els, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.08,
          overwrite: true,
          clearProps: 'transform',
        }),
    });
  }

  // Project cards: animate the whole grid in once, then leave filtering alone
  const grid = $('#projects-grid');
  const cards = grid ? $$('.project-card', grid) : [];
  if (cards.length && !reducedMotion) {
    gsap.set(cards, { autoAlpha: 0, y: 34 });
    ScrollTrigger.create({
      trigger: grid,
      start: 'top 88%',
      once: true,
      onEnter: () =>
        gsap.to(cards, {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.06,
          clearProps: 'transform',
        }),
    });
  }
}

function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  if (reducedMotion) {
    counters.forEach((el) => {
      el.textContent = `${el.dataset.count}${el.dataset.suffix || ''}`;
    });
    return;
  }

  const animate = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const state = { value: 0 };
    gsap.to(state, {
      value: target,
      duration: 1.8,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = `${Math.round(state.value)}${suffix}`;
      },
      onComplete: () => {
        el.textContent = `${target}${suffix}`;
      },
    });
  };

  // Trigger hero counters as soon as the loader lifts, everything else on scroll
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.45 }
  );
  counters.forEach((el) => {
    el.textContent = `0${el.dataset.suffix || ''}`;
    io.observe(el);
  });
}

/* ================================================================== */
/*  Header, nav, active section, scroll progress                       */
/* ================================================================== */
function initNavigation() {
  const header = $('#site-header');
  const navMenu = $('#nav-menu');
  const navToggle = $('#nav-toggle');
  const progressBar = $('#scroll-progress-bar');

  let ticking = false;
  const update = () => {
    const sy = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', sy > 28);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(Math.max(sy / max, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${progress})`;
    }
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
  update();

  const closeMenu = () => {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('is-open');
    navToggle.classList.remove('is-active');
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = !navMenu.classList.contains('is-open');
      navMenu.classList.toggle('is-open', open);
      navToggle.classList.toggle('is-active', open);
      document.body.classList.toggle('nav-open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });

    $$('a', navMenu).forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  // Active nav link driven by section visibility
  const sections = $$('[data-section]');
  const links = $$('[data-nav-link]');
  if (sections.length && links.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.dataset.section;
          links.forEach((link) => link.classList.toggle('is-active', link.dataset.navLink === id));
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
  }
}

/* ================================================================== */
/*  Copy email + toast                                                 */
/* ================================================================== */
function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function initCopyEmail() {
  const button = $('#copy-email');
  const label = $('#copy-email-label');
  if (!button) return;

  button.addEventListener('click', async () => {
    const email = button.dataset.email || 'areefrasool@gmail.com';
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }
    if (!copied) {
      try {
        const area = document.createElement('textarea');
        area.value = email;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        copied = document.execCommand('copy');
        area.remove();
      } catch (error) {
        copied = false;
      }
    }
    if (label) label.textContent = copied ? 'Copied!' : 'Select & copy';
    showToast(copied ? `Email copied — ${email}` : `Email: ${email}`);
    window.setTimeout(() => {
      if (label) label.textContent = 'Copy email';
    }, 2200);
  });
}

/* ================================================================== */
/*  Custom cursor                                                      */
/* ================================================================== */
function initCursor() {
  if (!finePointer || reducedMotion) return;
  const dot = $('#cursor-dot');
  const ring = $('#cursor-ring');
  if (!dot || !ring) return;

  document.body.classList.add('has-cursor');

  const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3.out' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3.out' });

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    },
    { passive: true }
  );

  const interactiveSel = 'a, button, .project-card, #universe-canvas, .archive-link, .filter-btn';
  document.addEventListener('pointerover', (event) => {
    const target = event.target instanceof Element ? event.target.closest(interactiveSel) : null;
    ring.classList.toggle('is-hover', Boolean(target));
    dot.classList.toggle('is-hover', Boolean(target));
  });
  document.addEventListener('pointerout', (event) => {
    const target = event.target instanceof Element ? event.target.closest(interactiveSel) : null;
    if (target) {
      ring.classList.remove('is-hover');
      dot.classList.remove('is-hover');
    }
  });
  window.addEventListener('pointerdown', () => ring.classList.add('is-down'));
  window.addEventListener('pointerup', () => ring.classList.remove('is-down'));
  window.addEventListener('blur', () => {
    ring.classList.remove('is-hover', 'is-down');
    dot.classList.remove('is-hover');
  });
}

/* ================================================================== */
/*  After-load boot                                                    */
/* ================================================================== */
function initAfterLoad() {
  initUniverse();
  initScrollReveals();
  initCounters();
  initScrollRevealsRefresh();
}

function initScrollRevealsRefresh() {
  // Refresh once fonts settle so trigger positions stay accurate
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

/* ================================================================== */
/*  Boot                                                               */
/* ================================================================== */
function boot() {
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderProjects();
  renderArchive();
  renderUniverseLegend();
  initFilters();
  initNavigation();
  initCopyEmail();
  initCursor();

  // Start the hero scene straight away so it is alive behind the loader
  initHero3D();

  // Hero counters should be visible and animated after the intro
  initLoader();
}

boot();

window.addEventListener('beforeunload', () => {
  if (experience) experience.dispose();
  if (universe) universe.dispose();
});
