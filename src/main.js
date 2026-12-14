/* Versa Capital, accueil premium: header state, hero reveal, staggered reveals, count-up. No libs. */
import { brancherDemandes } from './demande.js';
import { brancherTemoins } from './temoins.js';

try { brancherTemoins(); } catch (error) { console.error(error); }

const root = document.documentElement;
const params = new URLSearchParams(location.search);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('static');
root.classList.add(reduce ? 'no-motion' : 'motion');
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* versaequip.ca : français par défaut (sans JS). Anglais si navigator.language commence par en. */
if ((navigator.language || '').toLowerCase().startsWith('en')) {
  $$('a[data-versaequip]').forEach((a) => { a.href = 'https://www.versaequip.ca/'; });
}

const hdr = $('[data-hdr]');
const SEUIL = 8;
const HAUT = 80;
let lastY = window.scrollY;
let enteteFrame = false;

function positionScroll() {
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.min(Math.max(0, window.scrollY), max);
}

function menuOuvert() {
  return $$('.nav-drop__menu').some((menu) => !menu.hidden);
}

function enteteDoitRester() {
  return window.scrollY < HAUT || menuOuvert();
}

function appliquerEntete() {
  enteteFrame = false;
  if (!hdr) return;
  const y = window.scrollY;
  const pos = positionScroll();
  hdr.classList.toggle('is-scrolled', y > 40);
  if (enteteDoitRester()) {
    hdr.classList.remove('is-hidden');
    lastY = pos;
    return;
  }
  const dy = pos - lastY;
  if (dy > SEUIL) hdr.classList.add('is-hidden');
  else if (dy < -SEUIL) hdr.classList.remove('is-hidden');
  else return;
  lastY = pos;
}

function demanderEntete() {
  if (enteteFrame) return;
  enteteFrame = true;
  requestAnimationFrame(appliquerEntete);
}

if (hdr) {
  window.addEventListener('scroll', demanderEntete, { passive: true });
  hdr.addEventListener('focusin', demanderEntete);
  appliquerEntete();
}

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href'); const t = id === '#top' ? null : $(id);
  if (id !== '#top' && !t) return;
  e.preventDefault();
  window.scrollTo({ top: t ? t.getBoundingClientRect().top + scrollY - 72 : 0, behavior: reduce ? 'auto' : 'smooth' });
}));

/* Staggered card delays */
$$('[data-stagger]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--d', `${i * 110}ms`)));

/* Count-up on the credibility figures */
function countUp(el) {
  const end = +el.dataset.count; const t0 = performance.now(); const dur = 1400;
  const locale = (document.documentElement.lang || 'fr-CA').toLowerCase().startsWith('en') ? 'en-CA' : 'fr-CA';
  const step = (now) => { const p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString(locale); if (p < 1) requestAnimationFrame(step); };
  el.textContent = '0'; requestAnimationFrame(step);
}

if (reduce) {
  $$('.fade').forEach((el) => el.classList.add('is-in'));
} else {
  requestAnimationFrame(() => root.classList.add('hero-in'));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.fade').forEach((el) => io.observe(el));
}
window.__ready = true;

function fermerMenu(drop) {
  const menu = $('.nav-drop__menu', drop);
  const btn = $('.nav-drop__btn', drop);
  if (!menu || !btn) return;
  menu.hidden = true;
  btn.setAttribute('aria-expanded', 'false');
}

function ouvrirMenu(drop) {
  const menu = $('.nav-drop__menu', drop);
  const btn = $('.nav-drop__btn', drop);
  if (!menu || !btn) return;
  menu.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  if (hdr) {
    hdr.classList.remove('is-hidden');
    lastY = positionScroll();
  }
}

$$('.nav-drop').forEach((drop) => {
  const btn = $('.nav-drop__btn', drop);
  const menu = $('.nav-drop__menu', drop);
  if (!btn || !menu) return;
  const liens = () => $$('a', menu);
  liens().forEach((a) => {
    if (a.pathname === location.pathname) a.setAttribute('aria-current', 'page');
  });
  btn.addEventListener('click', () => (menu.hidden ? ouvrirMenu(drop) : fermerMenu(drop)));
  btn.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'Enter' && e.key !== ' ') return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      ouvrirMenu(drop);
      liens()[0]?.focus();
    }
  });
  menu.addEventListener('keydown', (e) => {
    const items = liens();
    const i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      fermerMenu(drop);
      btn.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!drop.contains(e.target)) fermerMenu(drop);
  });
});

brancherDemandes();

/* ---- Vivant 2026-10-16: progress bar, parallax, tilt, magnetic (no libs) ---- */
const bar = $('.progress');
const heroCopy = $('.hero__grid');
const pars = $$('[data-parallax] img');
let ticking = false;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    if (!reduce) {
      if (heroCopy && scrollY < innerHeight * 1.2) { const k = Math.min(1, scrollY / (innerHeight * 0.8)); heroCopy.style.opacity = (1 - k * 0.85).toFixed(3); heroCopy.style.translate = `0 ${(-k * 40).toFixed(1)}px`; }
      pars.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.translate = `0 ${(-p * 24).toFixed(1)}px`;
      });
    }
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  $$('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}
