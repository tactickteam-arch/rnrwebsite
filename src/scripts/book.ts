// The menu book: StPageFlip, centred while closed, two alternating paper sounds, arrows, keys, Escape.
type Flip = {
  loadFromHTML(els: NodeListOf<HTMLElement> | HTMLElement[]): void;
  on(ev: string, cb: (e: { data: unknown }) => void): void;
  flipNext(corner?: string): void; flipPrev(corner?: string): void;
  getCurrentPageIndex(): number; getPageCount(): number; destroy(): void;
};

export function initBook() {
  const ov = document.querySelector<HTMLElement>('[data-book]');
  if (!ov) return;
  const stage = ov.querySelector<HTMLElement>('[data-book-stage]')!;
  const shift = ov.querySelector<HTMLElement>('[data-book-shift]')!;
  const holder = ov.querySelector<HTMLElement>('[data-book-flip]')!;
  const prev = ov.querySelector<HTMLButtonElement>('[data-book-prev]')!;
  const next = ov.querySelector<HTMLButtonElement>('[data-book-next]')!;
  const close = ov.querySelector<HTMLButtonElement>('[data-book-close]')!;
  const pages = [...holder.querySelectorAll<HTMLElement>('.page')];
  let flip: Flip | null = null, portrait = false, opener: HTMLElement | null = null, sound = 0;
  const sfx = ['/sfx/page-flip.mp3', '/sfx/page-flip-2.mp3'].map((src) => { const a = new Audio(src); a.preload = 'auto'; a.volume = .85; return a; });
  const play = () => { const a = sfx[sound++ % 2]; try { a.currentTime = 0; a.play().catch(() => {}); } catch {} };

  const size = () => {
    const vw = innerWidth, vh = innerHeight;
    portrait = vw <= 900;
    let ph: number, pw: number;
    if (portrait) { pw = Math.min(vw - 32, 560, ((vh - 190) * 560) / 662); ph = (pw * 662) / 560; }
    else { ph = Math.min(662, vh - 238, ((vw - 300) / 2) * (662 / 560)); pw = (ph * 560) / 662; }
    pw = Math.round(pw); ph = Math.round(ph);
    ov.style.setProperty('--pw', `${pw}px`); ov.style.setProperty('--ph', `${ph}px`);
    stage.style.width = `${portrait ? pw : pw * 2}px`; stage.style.height = `${ph}px`;
    return { pw, ph };
  };
  const place = () => {
    if (!flip) return;
    const i = flip.getCurrentPageIndex(), n = flip.getPageCount();
    shift.classList.toggle('closed-front', !portrait && i === 0);
    shift.classList.toggle('closed-back', !portrait && i >= n - 1);
    prev.disabled = i === 0; next.disabled = i >= n - 1;
  };
  const build = async () => {
    const { pw, ph } = size();
    const mod: { PageFlip: new (el: HTMLElement, o: object) => Flip } = await import('page-flip/dist/js/page-flip.module.js');
    flip = new mod.PageFlip(holder, { width: pw, height: ph, size: 'fixed', showCover: true, usePortrait: portrait, maxShadowOpacity: .5, flippingTime: 700, mobileScrollSupport: false, drawShadow: true, showPageCorners: true, autoSize: false });
    flip.loadFromHTML(pages);
    flip.on('changeState', (e) => { if (e.data === 'flipping') play(); });
    flip.on('flip', place);
    place();
  };
  const turn = (dir: 1 | -1) => {
    if (!flip) return;
    const i = flip.getCurrentPageIndex();
    if (dir === 1 && i === 0) shift.classList.remove('closed-front');
    if (dir === -1 && i >= flip.getPageCount() - 1) shift.classList.remove('closed-back');
    dir === 1 ? flip.flipNext('bottom') : flip.flipPrev('bottom');
  };
  const open = async (from: HTMLElement | null) => {
    opener = from;
    ov.hidden = false; document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => ov.classList.add('open'));
    if (!flip) await build();
    close.focus({ preventScroll: true });
  };
  const shut = () => {
    ov.classList.remove('open'); document.documentElement.style.overflow = '';
    setTimeout(() => { ov.hidden = true; }, 450);
    opener?.focus({ preventScroll: true });
  };

  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-open-menu]');
    if (t) { e.preventDefault(); open(t); }
  });
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  close.addEventListener('click', shut);
  ov.addEventListener('click', (e) => { if (e.target === ov) shut(); });
  addEventListener('keydown', (e) => {
    if (ov.hidden) return;
    if (e.key === 'Escape') shut();
    else if (e.key === 'ArrowRight') turn(1);
    else if (e.key === 'ArrowLeft') turn(-1);
    else if (e.key === 'Tab') { // keep focus inside the dialog
      const f = [close, prev, next].filter((b) => !b.disabled);
      const i = f.indexOf(document.activeElement as HTMLButtonElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = window.setTimeout(() => { if (!flip) return; const at = flip.getCurrentPageIndex(); flip.destroy(); flip = null; holder.innerHTML = ''; pages.forEach((p) => holder.appendChild(p)); build().then(() => { if (at) (flip as unknown as { turnToPage(n: number): void }).turnToPage(at); place(); }); }, 300); });
}
