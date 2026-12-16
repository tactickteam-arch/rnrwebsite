import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

let lenis: Lenis | null = null;
let ctx: gsap.Context | null = null;
let mm: gsap.MatchMedia | null = null;
let ac: AbortController | null = null;
let tick: ((t: number) => void) | null = null;
let tin: { destroy(): void } | null = null;
let tinToken = 0;

function setupNav(signal: AbortSignal) {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  const bar = document.querySelector<HTMLElement>('[data-orderbar]');
  const hero = document.querySelector<HTMLElement>('[data-hero-section]');
  const dark = !!hero?.hasAttribute('data-dark');
  const onScroll = () => {
    const y = window.scrollY;
    nav?.classList.toggle('scrolled', y > 40);
    nav?.classList.toggle('on-dark', dark && y <= 40);
    const limit = hero ? hero.offsetHeight * 0.7 : 300;
    bar?.classList.toggle('show', y > limit);
  };
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  onScroll();

  const ov = document.querySelector<HTMLElement>('[data-overlay]');
  const open = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const close = document.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!ov || !open || !close) return;
  const set = (o: boolean) => {
    ov.classList.toggle('open', o);
    ov.toggleAttribute('inert', !o);
    ov.setAttribute('aria-hidden', String(!o));
    open.setAttribute('aria-expanded', String(o));
    if (o) { lenis?.stop(); close.focus(); } else { lenis?.start(); }
  };
  open.addEventListener('click', () => set(true), { signal });
  close.addEventListener('click', () => { set(false); open.focus(); }, { signal });
  ov.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false), { signal }));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov.classList.contains('open')) { set(false); open.focus(); } }, { signal });
}

function setupLenis(signal: AbortSignal) {
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href')!;
      if (id.length < 2) return;
      const t = document.querySelector<HTMLElement>(id);
      if (!t) return;
      e.preventDefault();
      lenis?.scrollTo(t, { offset: -80, duration: 1.4 });
    }, { signal }),
  );
}

function splitWords(el: HTMLElement) {
  const walk = (node: Node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      (n.textContent || '').split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) frag.append(t);
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s); }
      });
      n.replaceWith(frag);
    } else walk(n);
  });
  walk(el);
  return el.querySelectorAll<HTMLElement>('.w');
}

function animations(signal: AbortSignal) {
  // Masked line reveals
  gsap.utils.toArray<HTMLElement>('[data-lines]').forEach((el) => {
    const first = el.getBoundingClientRect().top < innerHeight;
    gsap.to(el.querySelectorAll('.ln > span'), {
      y: 0, duration: 1.5, stagger: 0.12, ease: 'expo.out', delay: first ? 0.15 : 0,
      scrollTrigger: first ? undefined : { trigger: el, start: 'top 88%', once: true },
    });
  });

  // Arch reveal (hero)
  gsap.utils.toArray<HTMLElement>('[data-arch-reveal]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 6px 6px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 6px 6px)', duration: 1.8, ease: 'expo.inOut' });
    const img = el.querySelector('img');
    if (img) gsap.from(img, { scale: 1.35, duration: 2.4, ease: 'expo.out' });
  });
  gsap.utils.toArray<HTMLElement>('[data-seal]').forEach((el) =>
    gsap.from(el, { scale: 0, rotate: -120, duration: 1.4, ease: 'back.out(1.6)', delay: 1 }));

  // Fade-up reveals
  gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
    const first = el.getBoundingClientRect().top < innerHeight;
    gsap.from(el, {
      y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', delay: first ? 0.6 : 0,
      scrollTrigger: first ? undefined : { trigger: el, start: 'top 90%', once: true },
    });
  });

  // Parallax images: data-parallax="10" (yPercent)
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || '10');
    gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
    gsap.to(el, { yPercent: parseFloat(el.dataset.drift || '-15'), ease: 'none', scrollTrigger: { trigger: el.closest('section') || el, start: 'top top', end: 'bottom top', scrub: true } });
  });

  // Word-by-word ink
  gsap.utils.toArray<HTMLElement>('[data-words]').forEach((p) => {
    const words = splitWords(p);
    gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: p, start: 'top 75%', end: 'bottom 45%', scrub: true } });
  });
  gsap.utils.toArray<HTMLElement>('[data-spin-scroll]').forEach((el) =>
    gsap.to(el, { rotate: 90, ease: 'none', scrollTrigger: { trigger: el.closest('section') || el, scrub: true } }));

  // Stagger groups
  gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((g) =>
    gsap.from(g.children, { y: 50, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: g, start: 'top 88%', once: true } }));

  // Hover image peek (dish lists)
  const peek = document.querySelector<HTMLElement>('[data-peek]');
  if (peek && canHover()) {
    const pimg = peek.querySelector('img')!;
    const xTo = gsap.quickTo(peek, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(peek, 'y', { duration: 0.6, ease: 'power3' });
    window.addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { signal });
    document.querySelectorAll<HTMLElement>('[data-peek-src]').forEach((d) => {
      d.addEventListener('mouseenter', () => {
        pimg.src = d.dataset.peekSrc!;
        gsap.to(peek, { opacity: 1, scale: 1, rotate: gsap.utils.random(-5, 5), duration: 0.5, ease: 'power3' });
      }, { signal });
      d.addEventListener('mouseleave', () => gsap.to(peek, { opacity: 0, scale: 0.7, duration: 0.4 }), { signal });
    });
  }

  // Footer wordmark
  gsap.utils.toArray<HTMLElement>('[data-footword]').forEach((el) =>
    gsap.from(el, { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 95%', once: true } }));
}

function responsive() {
  mm = gsap.matchMedia();
  // Horizontal chapters on desktop
  mm.add('(min-width: 901px)', () => {
    const track = document.querySelector<HTMLElement>('[data-chapters-track]');
    if (!track) return;
    const section = track.closest<HTMLElement>('[data-chapters]')!;
    const prog = section.querySelector<HTMLElement>('[data-chapters-progress]');
    const dist = () => track.scrollWidth - innerWidth;
    const tw = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: (s) => prog && gsap.set(prog, { scaleX: s.progress }) },
    });
    track.querySelectorAll<HTMLElement>('figure img').forEach((img) =>
      gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.closest('article'), containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
  });
  mm.add('(max-width: 900px)', () => {
    gsap.utils.toArray<HTMLElement>('[data-chapters-track] > article').forEach((c) =>
      gsap.from(c, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 88%', once: true } }));
  });
}

function menuSpy(signal: AbortSignal) {
  const tabs = document.querySelectorAll<HTMLAnchorElement>('[data-menu-tab]');
  if (!tabs.length) return;
  const activate = (id: string) => tabs.forEach((t) => {
    const on = t.dataset.menuTab === id;
    t.setAttribute('aria-current', on ? 'true' : 'false');
    if (on) t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  });
  tabs.forEach((t) => {
    const sec = document.getElementById(t.dataset.menuTab!);
    if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 40%', end: 'bottom 40%', onToggle: (s) => s.isActive && activate(t.dataset.menuTab!) });
  });
  // veg filter
  const vegBtn = document.querySelector<HTMLButtonElement>('[data-veg-toggle]');
  vegBtn?.addEventListener('click', () => {
    const on = vegBtn.getAttribute('aria-pressed') !== 'true';
    vegBtn.setAttribute('aria-pressed', String(on));
    const cards = document.querySelectorAll<HTMLElement>('[data-dish]');
    cards.forEach((c) => { c.hidden = on && c.dataset.veg !== 'true'; });
    document.querySelectorAll<HTMLElement>('[data-menu-section]').forEach((s) => {
      const empty = !s.querySelector('[data-dish]:not([hidden])');
      s.querySelector<HTMLElement>('[data-empty]')?.toggleAttribute('hidden', !empty);
    });
    if (!reduce()) gsap.from('[data-dish]:not([hidden])', { y: 30, opacity: 0, duration: 0.6, stagger: 0.03, ease: 'expo.out' });
    ScrollTrigger.refresh();
  }, { signal });
}

function init() {
  ac = new AbortController();
  const { signal } = ac;
  if (reduce()) root.classList.remove('anim'); else root.classList.add('anim');
  setupNav(signal);
  if (reduce()) { menuSpy(signal); return; }
  setupLenis(signal);
  ctx = gsap.context(() => { animations(signal); menuSpy(signal); });
  responsive();
  if (document.querySelector('[data-tin-anchor]')) {
    const my = ++tinToken;
    import('./tin3d').then((m) => m.mountTin()).then((h) => {
      if (my !== tinToken) h?.destroy(); else tin = h;
    }).catch(() => {});
  }
  window.addEventListener('load', () => ScrollTrigger.refresh(), { signal, once: true });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

function destroy() {
  tinToken++; tin?.destroy(); tin = null;
  ac?.abort(); ac = null;
  mm?.revert(); mm = null;
  ctx?.revert(); ctx = null;
  ScrollTrigger.getAll().forEach((s) => s.kill());
  if (tick) gsap.ticker.remove(tick);
  lenis?.destroy(); lenis = null;
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', destroy);
document.addEventListener('astro:after-swap', () => { if (!reduce()) root.classList.add('anim'); });
