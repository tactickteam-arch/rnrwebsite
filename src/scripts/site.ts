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
let stateNow = 0, shown = 0, swapTimer = 0, spinTo = 0;
// One chapter on screen at a time: the old one leaves completely before the next one comes in.
const show = (n: number) => {
  states.forEach((st, i) => {
    const on = i === n;
    st.classList.toggle('now', on); if (!on) st.classList.remove('out');
    on ? st.removeAttribute('aria-hidden') : st.setAttribute('aria-hidden', 'true');
    const b = st.querySelector<HTMLElement>('[data-open-menu]'); if (b) on ? b.removeAttribute('tabindex') : b.setAttribute('tabindex', '-1');
  });
  shown = n;
};
const setState = (n: number) => {
  if (n === stateNow) return;
  spinTo += 30 * Math.sign(n - stateNow); stateNow = n;
  clearTimeout(swapTimer);
  if (calm) { show(n); return; }
  const leaving = states[shown];
  states.forEach((st) => st.classList.remove('out'));
  leaving.classList.remove('now'); leaving.classList.add('out'); leaving.setAttribute('aria-hidden', 'true');
  swapTimer = window.setTimeout(() => show(stateNow), 460);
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
  // the story's chapter is set by where the page sits in its run (each scroll step moves one chapter, see below)
  if (story && storyRun) {
    const s0 = flowTop(story);
    setState(y < s0 + vh * .5 ? 0 : y < s0 + vh * 1.5 ? 1 : 2);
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

/* ---------- the emblem keeps turning; it spins one figure further at each chapter ---------- */
let spin = 0, turn = 0, last = 0, spinning = false;
const spinLoop = (t: number) => {
  const dt = last ? Math.min(64, t - last) : 16; last = t;
  turn += dt * .006; // 6° a second, always
  spin += (spinTo - spin) * Math.min(1, dt * .006);
  emSvg?.style.setProperty('--rot', `${(turn + spin).toFixed(2)}deg`);
  if (spinning) requestAnimationFrame(spinLoop); else last = 0;
};
if (story && emSvg && !calm) new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !spinning) { spinning = true; requestAnimationFrame(spinLoop); } else if (!e.isIntersecting) spinning = false;
}).observe(story);

/* ---------- story: every scroll gesture moves exactly one chapter, three in all ---------- */
if (story && storyRun) {
  const vh = () => innerHeight;
  const snaps = () => { const s0 = flowTop(story); return [s0, s0 + vh(), s0 + vh() * 2]; };
  let lock = 0, lastWheel = 0, lastDelta = 0, held = false;
  const busy = () => html.style.overflow === 'hidden';
  // where should a step in this direction take the page? null = let it scroll normally
  const stepTarget = (dir: number): number | null => {
    const [a, b, c] = snaps(), y = scrollY, e = 4;
    if (dir > 0) {
      if (y > a - vh() * 1.02 && y < a - e) return a;           // arriving from the hero
      if (y >= a - e && y < b - e) return b;
      if (y >= b - e && y < c - e) return c;
      if (y >= c - e && y < c + vh() - e) return c + vh();      // last chapter: the next section slides fully over
      return null;
    }
    if (y > c + e && y <= c + vh() + e) return c;              // coming back up from the next section
    if (y > b + e && y <= c + e) return b;
    if (y > a + e && y <= b + e) return a;
    return null;
  };
  const step = (t: number) => { lock = performance.now() + (calm ? 300 : 1050); scrollTo({ top: t, behavior: calm ? 'auto' : 'smooth' }); };
  const inZone = () => { const [a, , c] = snaps(); return scrollY > a - vh() * 1.02 && scrollY < c + vh() * 1.02; };
  addEventListener('wheel', (e) => {
    if (busy() || e.ctrlKey) return;
    const now = performance.now(), d = Math.abs(e.deltaY);
    const fresh = now - lastWheel > 180 || d > lastDelta * 1.7 + 6; // a new flick, not the tail of the last one
    lastWheel = now; lastDelta = d;
    if (!d) return;
    if (!fresh || now < lock) { if (held || (now < lock && inZone())) e.preventDefault(); return; } // the rest of a flick we already used
    const t = stepTarget(Math.sign(e.deltaY));
    held = t !== null;
    if (t === null) return;
    e.preventDefault(); step(t);
  }, { passive: false });
  let ty = 0, tDir = 0, tCaught = false;
  addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; tDir = 0; tCaught = false; }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (busy()) return;
    const dy = ty - e.touches[0].clientY;
    if (!tDir && Math.abs(dy) > 6) { tDir = Math.sign(dy); tCaught = performance.now() < lock ? inZone() : stepTarget(tDir) !== null; }
    if (tCaught) e.preventDefault();
  }, { passive: false });
  addEventListener('touchend', () => { if (!tCaught || performance.now() < lock) return; const t = stepTarget(tDir); if (t !== null) step(t); });
  addEventListener('keydown', (e) => {
    if (busy() || (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
    const dir = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? (e.shiftKey && e.key === ' ' ? -1 : 1) : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
    if (!dir) return;
    if (performance.now() < lock && inZone()) { e.preventDefault(); return; }
    const t = stepTarget(dir); if (t !== null) { e.preventDefault(); step(t); }
  });
}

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

/* ---------- recommendations row: arrows scroll it a card at a time ---------- */
const recs = $('[data-recs]');
if (recs) {
  const by = (d: number) => recs.scrollBy({ left: d * (recs.querySelector('li')?.getBoundingClientRect().width ?? 300) * 2, behavior: calm ? 'auto' : 'smooth' });
  $('[data-recs-prev]')?.addEventListener('click', () => by(-1));
  $('[data-recs-next]')?.addEventListener('click', () => by(1));
}

/* ---------- the book ---------- */
initBook();
