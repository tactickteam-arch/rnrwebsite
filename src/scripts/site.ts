// Everything that moves: the intro, the header, stacking sections, the story, reveals, spices, the menu cards, the book.
import { initBook } from './book';
import { spiceShower } from './spices';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => innerWidth <= 900;
const html = document.documentElement;
const main = $('main')!;
const isHome = !!$('[data-hero]');

/* ---------- drawer ---------- */
const burger = $<HTMLButtonElement>('[data-burger]');
const drawer = $('[data-drawer]');
const setDrawer = (open: boolean) => {
  if (!burger || !drawer) return;
  burger.setAttribute('aria-expanded', String(open));
  if (open) { drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('open')); html.style.overflow = 'hidden'; }
  else { drawer.classList.remove('open'); html.style.overflow = ''; setTimeout(() => { if (burger.getAttribute('aria-expanded') === 'false') drawer.hidden = true; }, 350); }
};
burger?.addEventListener('click', () => setDrawer(burger.getAttribute('aria-expanded') !== 'true'));
drawer?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setDrawer(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && burger?.getAttribute('aria-expanded') === 'true') setDrawer(false); });

/* ---------- where things sit in the flow (sticky sections move, their flow position doesn't) ---------- */
const flowTop = (el: HTMLElement): number => {
  let host: HTMLElement = el;
  while (host.parentElement && host.parentElement !== main) host = host.parentElement;
  if (host.parentElement !== main) return el.getBoundingClientRect().top + scrollY;
  let top = main.offsetTop;
  for (const sib of [...main.children] as HTMLElement[]) { if (sib === host) break; top += sib.offsetHeight; }
  return top + (el === host ? 0 : el.getBoundingClientRect().top - host.getBoundingClientRect().top);
};
const targetOf = (hash: string): number | null => {
  if (hash === '#top' || hash === '#main') return 0;
  const el = document.getElementById(hash.slice(1));
  if (!el) return null;
  return flowTop(el);
};
const go = (y: number) => scrollTo({ top: Math.max(0, y), behavior: calm ? 'auto' : 'smooth' });
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="/#"], a[href^="#"]');
  if (!a || !isHome) return;
  const hash = a.getAttribute('href')!.replace(/^\//, '');
  const y = targetOf(hash);
  if (y === null) return;
  e.preventDefault(); go(y); history.replaceState(null, '', hash === '#top' ? '/' : hash);
});
if (isHome && location.hash) { const y = targetOf(location.hash); if (y !== null) addEventListener('load', () => scrollTo({ top: y })); }

/* ---------- stacking sections ---------- */
const stacks = $$('.stack');
const storyRun = $('[data-story-run]');
const sizeStacks = () => { for (const s of stacks) s.style.setProperty('--stick', `${Math.min(0, innerHeight - s.offsetHeight)}px`); };

/* ---------- header bar + nav ---------- */
const bar = $('[data-bar]');
const hero = $('[data-hero]');
const zones = $$('[data-zone]');
const navLinks = $$('[data-nav]');
let zoneNow = '';
const setZone = (z: string) => {
  if (z === zoneNow) return; zoneNow = z;
  for (const a of navLinks) a.dataset.nav === z ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
};

/* ---------- story ---------- */
const story = $('[data-story]');
const states = $$('[data-st]');
const emblem = $('[data-emblem]');
const emSvg = emblem?.querySelector('svg') as SVGSVGElement | null;
let stateNow = 0, rot = 0;
const setState = (n: number) => {
  if (n === stateNow) return;
  const old = states[stateNow], next = states[n];
  old.classList.remove('now'); old.classList.add('out'); old.setAttribute('aria-hidden', 'true');
  old.querySelector<HTMLElement>('[data-open-menu]')?.setAttribute('tabindex', '-1');
  setTimeout(() => old.classList.remove('out'), 650);
  setTimeout(() => { next.classList.add('now'); next.removeAttribute('aria-hidden'); next.querySelector<HTMLElement>('[data-open-menu]')?.removeAttribute('tabindex'); }, calm ? 0 : 380);
  stateNow = n;
};
const buildEmblem = () => {
  if (!emblem || emblem.classList.contains('built')) return;
  emblem.classList.add('built');
  if (calm || !emSvg) return;
  const ring = emSvg.querySelector('#e0');
  ring?.animate([{ opacity: 0, transform: 'scale(.72) rotate(-30deg)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
  const figs = [...emSvg.querySelectorAll<SVGPathElement>('path[data-a]')];
  figs.forEach((p, i) => {
    const a = (Number(p.dataset.a) * Math.PI) / 180, d = 120;
    p.animate([{ opacity: 0, transform: `translate(${Math.sin(a) * d}px, ${-Math.cos(a) * d}px) rotate(-40deg) scale(.8)` }, { opacity: 1, transform: 'none' }],
      { duration: 800, delay: 250 + i * 70, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
  });
};

/* ---------- frame loop: stacking dims, story progress, emblem turn, header ---------- */
let ticking = false;
const frame = () => {
  ticking = false;
  const vh = innerHeight, y = scrollY;
  // dims: a section darkens as the next one covers it
  for (let i = 0; i < stacks.length - 1; i++) {
    const r = stacks[i + 1].getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (vh - r.top) / vh));
    stacks[i].style.setProperty('--dim', (k * .62).toFixed(3));
  }
  // story chapters follow the scroll through the run below it
  if (story && storyRun) {
    const start = flowTop(story), run = storyRun.offsetHeight;
    const p = (y - start) / run;
    setState(p < .3 ? 0 : p < .64 ? 1 : 2);
    const target = ((y - start) / vh) * 14 + stateNow * 30;
    rot = calm ? target : rot + (target - rot) * .1;
    emSvg?.style.setProperty('--rot', `${rot.toFixed(2)}deg`);
    if (Math.abs(target - rot) > .05) tick();
  }
  // the bar arrives once the hero has gone
  if (bar && !bar.dataset.fixed) bar.classList.toggle('on', phone() || !hero || y > hero.offsetHeight - 110);
  // which nav item is lit: the zone under the middle of the screen
  if (zones.length) {
    let z = zones[0].dataset.zone!;
    for (const el of zones) { const r = el.getBoundingClientRect(); if (r.top < vh * .5 && r.bottom > vh * .5) z = el.dataset.zone!; }
    setZone(z);
  }
};
const tick = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', tick, { passive: true });
addEventListener('resize', () => { sizeStacks(); tick(); });
sizeStacks(); frame();
addEventListener('load', () => { sizeStacks(); tick(); });

/* ---------- reveals ---------- */
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const el = e.target as HTMLElement;
    el.classList.add('in'); io.unobserve(el);
    if (el.matches('[data-blur]')) $$('.w', el).forEach((w, i) => w.style.setProperty('--d', `${.15 + i * .14}s`));
    if (el.matches('[data-arch]')) { const box = el.closest('[data-trend]')?.querySelector<HTMLElement>('[data-spices]'); if (box && !calm) spiceShower(box); }
    if (el === story) buildEmblem();
  }
}, { threshold: .22 });
$$('[data-reveal], [data-blur], [data-arch], [data-tickets], [data-fan]').forEach((el) => io.observe(el));
if (story) io.observe(story);

/* ---------- hero slideshow ---------- */
const slides = $$('[data-slide]');
let slideAt = 0, slideTimer = 0;
const nextSlide = () => {
  if (document.hidden || (hero && scrollY > hero.offsetHeight)) return;
  const cur = slides[slideAt]; slideAt = (slideAt + 1) % slides.length; const nxt = slides[slideAt];
  cur.classList.remove('on'); cur.classList.add('was'); setTimeout(() => cur.classList.remove('was'), 900);
  nxt.classList.add('on');
};
const startSlides = () => { if (slides.length > 1 && !slideTimer) slideTimer = window.setInterval(nextSlide, 3100); };

/* ---------- intro ---------- */
const intro = $('[data-intro]');
if (intro && html.classList.contains('intro-on')) {
  const lock = $('[data-lock]', intro)!, curtain = $('[data-curtain]', intro)!;
  setTimeout(() => {
    const target = (phone() ? $('[data-bar] .logo') : $('[data-hero-logo] .logo')) as HTMLElement | null;
    const from = lock.getBoundingClientRect();
    lock.style.left = `${from.left}px`; lock.style.top = `${from.top}px`; lock.style.transform = 'none';
    const to = target?.getBoundingClientRect();
    const ease = 'cubic-bezier(.7,0,.2,1)';
    if (to) {
      const s = to.height / from.height;
      lock.animate([{ transform: 'none' }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${s})` }], { duration: 900, easing: ease, fill: 'forwards' });
    }
    curtain.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 900, easing: ease, fill: 'forwards' });
    setTimeout(() => {
      html.classList.remove('intro-on');
      try { sessionStorage.setItem('rnr-intro', '1'); } catch {}
      setTimeout(() => intro.remove(), 120);
      startSlides();
    }, 900);
  }, 3400);
} else startSlides();

/* ---------- menu cards: hover cycles a course's photos ---------- */
const fan = $('[data-fan]');
if (fan) {
  let cycle = 0;
  for (const c of $$('[data-course]', fan)) {
    const imgs = $$('.c-img', c);
    c.addEventListener('mouseenter', () => {
      fan.classList.add('hovering'); c.classList.add('hot');
      clearInterval(cycle);
      if (imgs.length > 1) cycle = window.setInterval(() => {
        const i = imgs.findIndex((im) => im.classList.contains('on'));
        imgs[i].classList.remove('on'); imgs[(i + 1) % imgs.length].classList.add('on');
      }, 820);
    });
    c.addEventListener('mouseleave', () => {
      fan.classList.remove('hovering'); c.classList.remove('hot'); clearInterval(cycle);
      imgs.forEach((im, i) => im.classList.toggle('on', i === 0));
    });
  }
}

/* ---------- contact form: opens the visitor's email app ---------- */
const form = $<HTMLFormElement>('[data-form]');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const subject = String(d.get('subject') || 'Message from rnrbiryani.com');
  const body = `${d.get('message')}\n\n${d.get('name')}\n${d.get('email')}`;
  location.href = `mailto:feedback@rnrbiryani.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const note = $('[data-note]', form); if (note) note.textContent = 'Your email app should open with your message. If it doesn’t, write to feedback@rnrbiryani.com.';
});

/* ---------- the book ---------- */
initBook();
