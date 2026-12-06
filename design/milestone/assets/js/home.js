// Home runtime: glass nav on scroll, accessible drawer, one-time reveals,
// hand-drawn notes, and BUG's ASCII suggestion. Content never depends on it.
const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const nav = document.querySelector('[data-nav]');
const onScroll = () => nav?.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// drawer: native <dialog> gives focus containment + Escape; we restore focus
const drawer = document.querySelector('[data-drawer]');
const opener = document.querySelector('[data-open-drawer]');
opener?.addEventListener('click', () => drawer?.showModal());
drawer?.addEventListener('close', () => opener?.focus());
drawer?.querySelector('[data-close-drawer]')?.addEventListener('click', () => drawer.close());
drawer?.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => drawer.close()));
drawer?.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });

// reveals + notes draw once
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.reveal, .hand.draw').forEach((el) => (rm ? el.classList.add('is-in') : io.observe(el)));

// BUG: a functional nudge, not a chatbot
document.querySelector('[data-bug-ascii]')?.addEventListener('click', () => {
  const s = window.__signal;
  if (!s) return;
  s.setMode(s.getMode() === 'ascii' ? 'solid' : 'ascii');
});

// active nav state (Work while chapter 01/02 is on screen)
const links = [...document.querySelectorAll('[data-nav-link]')];
const work = document.getElementById('work');
if (work) new IntersectionObserver(([e]) => {
  links.forEach((l) => l.setAttribute('aria-current', String(e.isIntersecting && l.getAttribute('href') === '#work')));
}, { rootMargin: '-40% 0px -50% 0px' }).observe(work);
