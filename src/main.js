/**
 * main.js
 * Portfolio entry point. Three.js 3D experience: full-screen starfield,
 * central planet, orbiting project nodes, holographic glow effects, and
 * GSAP-powered scroll reveals + UI interactions.
 */
import './style.css';
import { Experience } from './three/Experience.js';
import { Starfield } from './three/world/Starfield.js';
import { Planet } from './three/world/Planet.js';
import { ProjectOrbit } from './three/world/ProjectOrbit.js';
import { PROJECTS, getFeaturedProjects } from './projects.js';

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const canvasContainer = document.getElementById('canvas-container');
const header = document.querySelector('.header');
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-menu a');
const yearEl = document.getElementById('year');

/* ------------------------------------------------------------------ */
/*  Year                                                              */
/* ------------------------------------------------------------------ */
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

/* ------------------------------------------------------------------ */
/*  Header scroll effect                                              */
/* ------------------------------------------------------------------ */
let ticking = false;
function onScroll() {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
      ticking = false;
    });
    ticking = true;
  }
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ------------------------------------------------------------------ */
/*  Mobile nav                                                        */
/* ------------------------------------------------------------------ */
function toggleMenu() {
  const open = navMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

navToggle.addEventListener('click', toggleMenu);

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

/* ------------------------------------------------------------------ */
/*  Smooth-scroll anchor links                                        */
/* ------------------------------------------------------------------ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    const href = anchor.getAttribute('href');
    if (href && href.length > 1) {
      const target = document.querySelector(href);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

/* ------------------------------------------------------------------ */
/*  Project cards: render + open on click / keyboard                  */
/* ------------------------------------------------------------------ */
function renderProjects() {
  const projectsGrid = document.getElementById('projects-grid');
  if (!projectsGrid) return;
  const featured = getFeaturedProjects();
  featured.forEach((project) => {
    const card = document.createElement('article');
    card.className = 'project-card reveal';
    card.setAttribute('role', 'link');
    card.setAttribute('aria-label', `Open ${project.title} — ${project.desc}`);
    card.setAttribute('tabindex', '0');
    card.dataset.url = project.url;
    card.dataset.type = project.type;
    card.dataset.id = project.id;

    const typeLabel = project.type === 'live' ? 'Live' : 'Repo';
    const typeClass = project.type === 'live' ? 'live' : 'repo';

    card.innerHTML = `
      <span class="project-badge ${typeClass}">${typeLabel}</span>
      <div class="project-thumb">
        <div class="project-thumb-3d">
          <div class="project-glow"></div>
        </div>
      </div>
      <div class="project-content">
        <div class="project-category">${project.category}</div>
        <h3 class="project-title">${escapeHtml(project.title)}</h3>
        <p class="project-desc">${escapeHtml(project.desc)}</p>
      </div>
      <div class="project-footer">
        <span>${escapeHtml(project.title)}</span>
        <span class="link-arrow">&#8594;</span>
      </div>
    `;

    const activate = () => openProject(project);
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });

    projectsGrid.appendChild(card);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function openProject(project) {
  if (!project.url) return;
  const isExternal = project.url.startsWith('http');
  if (isExternal) {
    window.open(project.url, '_blank', 'noopener,noreferrer');
  } else {
    window.location.href = project.url;
  }
}

/* ------------------------------------------------------------------ */
/*  Scroll reveal animation (IntersectionObserver)                    */
/* ------------------------------------------------------------------ */
function initReveals() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -80px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

/* ------------------------------------------------------------------ */
/*  Three.js 3D scene                                                 */
/* ------------------------------------------------------------------ */
let experience;

function init3D() {
  if (!canvasContainer) return;

  experience = new Experience({ container: canvasContainer });

  const starfield = new Starfield({ count: 3500, radius: 140 });
  const planet = new Planet({ radius: 2.2 });

  const projectOrbit = new ProjectOrbit({
    camera: experience.camera,
    renderer: experience.renderer,
    container: canvasContainer,
    projects: getFeaturedProjects(),
    onProjectClick: (project) => openProject(project),
  });

  experience.add(starfield);
  experience.add(planet);
  experience.add(projectOrbit);
}

/* ------------------------------------------------------------------ */
/*  Boot                                                              */
/* ------------------------------------------------------------------ */
renderProjects();
initReveals();
init3D();

window.addEventListener('beforeunload', () => {
  if (experience) experience.dispose();
});
