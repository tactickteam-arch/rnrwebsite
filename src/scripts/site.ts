// Site-wide behaviour: the header's colour, the phone menu and the phone order bar. No libraries.
import './scroll.ts';

const header = document.querySelector<HTMLElement>('[data-header]');
const orderBar = document.querySelector<HTMLElement>('[data-mobile-order]');
const footer = document.querySelector<HTMLElement>('footer');
// the homepage's opening has its own Order buttons, so there the bar waits until it has scrolled away
const opening = document.querySelector<HTMLElement>('[data-stage]');

// The header has no bar of its own. It takes the colour of the section under it (data-hdr, "none" for
// clear) and turns rice-coloured over dark ones (data-hdr-ink="pale"). Nothing under it means the footer.
// The phone's browser bar (theme-color) follows the same colour, so the page runs up into it: a clear
// zone names its colour in data-theme (the homepage stage changes it as each biryani comes in).
const zones = [...document.querySelectorAll<HTMLElement>('[data-hdr]')];
const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const root = getComputedStyle(document.documentElement);
const resolve = (c: string) => { const m = /^var\((--[\w-]+)\)$/.exec(c.trim()); return m ? root.getPropertyValue(m[1]).trim() : c; };
function tint() {
  if (!header) return;
  const line = header.offsetHeight / 2;
  const z = zones.find((el) => { const r = el.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
  const bg = z ? z.dataset.hdr : 'var(--night)';
  const pale = !z || z.dataset.hdrInk === 'pale';
  header.style.setProperty('--hdr', !bg || bg === 'none' ? 'transparent' : bg);
  header.style.setProperty('--hdr-ink', pale ? 'var(--rice)' : 'var(--ink)');
  header.classList.toggle('pale', pale);
  const theme = bg === 'none' ? z?.dataset.theme : bg;
  if (meta && theme) { const v = resolve(theme); if (v && meta.content !== v) meta.content = v; }
}
window.addEventListener('rnr:tint', tint);

// What a phone shows when the page is pulled past either end: the opening's colour at the top (set on
// <html> by Base.astro), the footer's at the bottom. Without this a coloured strip shows on the bounce.
const html = document.documentElement;
const topColour = html.style.backgroundColor;
let atEnd = false;

function onScroll() {
  const y = window.scrollY;
  tint();
  const end = y > (html.scrollHeight - window.innerHeight) / 2;
  if (end !== atEnd) { atEnd = end; html.style.backgroundColor = end ? 'var(--night)' : topColour; }
  // the bar appears once the first screen (and its own Order button) has scrolled away,
  // and steps aside when the footer, which has its own Order button, comes into view
  const footerIn = !!footer && footer.getBoundingClientRect().top < window.innerHeight - 40;
  const past = opening ? opening.getBoundingClientRect().bottom < window.innerHeight * 0.3 : y > window.innerHeight * 0.6;
  orderBar?.classList.toggle('show', past && !footerIn);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---- phone menu
const drawer = document.querySelector<HTMLElement>('[data-drawer]');
const openBtn = document.querySelector<HTMLButtonElement>('[data-drawer-open]');
const closeBtn = document.querySelector<HTMLButtonElement>('[data-drawer-close]');
if (drawer && openBtn && closeBtn) {
  const set = (open: boolean) => {
    drawer.classList.toggle('open', open);
    drawer.toggleAttribute('inert', !open);
    drawer.setAttribute('aria-hidden', String(!open));
    openBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    (open ? closeBtn : openBtn).focus();
  };
  openBtn.addEventListener('click', () => set(true));
  closeBtn.addEventListener('click', () => set(false));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) set(false); });
}
