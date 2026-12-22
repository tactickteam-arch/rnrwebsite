// Press and hold: the years count up from 1953, the lid rattles harder, then it flies off and the film plays.
import { $, calm, clamp, lerp, whileVisible } from './shared';

const root = $('[data-wait]');
if (root) {
  const from = +root.dataset.from!, to = new Date().getFullYear();
  const y1 = $('[data-y1]', root)!, y2 = $('[data-y2]', root)!, years = y1.parentElement!;
  const cover = $('[data-cover]', root)!, film = $<HTMLVideoElement>('[data-film]', root)!;
  const hold = $<HTMLButtonElement>('[data-hold]', root)!, fill = $('[data-fill]', root)!, label = $('[data-label]', root)!;
  const line = $('[data-line]', root)!, sub = $('[data-sub]', root)!;
  const done = $<HTMLTemplateElement>('[data-done]', root)!.content;
  const start = { line: line.textContent!, sub: sub.textContent! };
  let h = 0, held = false, open = false, shown = -1, byKey = false;

  const paint = (now: number) => {
    const y = from + Math.floor(h * (to - from) + 0.001);
    if (y !== shown) { shown = y; y1.textContent = String(y).slice(0, 2); y2.textContent = String(y).slice(2); }
    fill.style.transform = `scaleX(${h})`;
    years.style.setProperty('--st', `${lerp(75, innerWidth <= 760 ? 104 : 125, h)}%`);
    if (!open) {
      const a = calm ? 0 : h * h;
      cover.style.transform = `translate(${Math.sin(now * 61) * a * 1.6}%, ${Math.cos(now * 47) * a * 1.6}%) rotate(${Math.sin(now * 53) * a * 5}deg) scale(${1 + h * 0.05})`;
    }
  };
  const press = () => { if (open) return; held = true; film.preload = 'auto'; label.textContent = 'Keep holding'; };
  const release = () => {
    if (!held) return;
    held = false;
    if (!open) { label.textContent = 'Press and hold'; if (h > 0.08) { line.textContent = 'Ajji says wait.'; sub.textContent = 'Ajji is grandmother in Kannada, and it’s her recipe. Hold on a little longer.'; } }
  };
  const finish = () => {
    if (open) return;
    if (held) { // the finger is still down where new buttons are about to appear: ignore them until it lifts
      root.classList.add('just');
      const free = () => setTimeout(() => root.classList.remove('just'), 450);
      window.addEventListener('pointerup', free, { once: true }); window.addEventListener('pointercancel', free, { once: true }); window.addEventListener('touchend', free, { once: true }); window.addEventListener('keyup', free, { once: true });
    }
    open = true; held = false; h = 1; paint(0);
    root.classList.add('open');
    line.textContent = $('[data-t="line"]', done)!.textContent!.replace(/^\d+/, String(to - from));
    sub.textContent = $('[data-t="sub"]', done)!.textContent;
    if (calm) film.controls = true; else film.play().catch(() => { film.controls = true; });
  };
  const reset = () => { open = false; h = 0; root.classList.remove('open'); line.textContent = start.line; sub.textContent = start.sub; label.textContent = 'Press and hold'; film.pause(); hold.focus({ preventScroll: true }); };

  for (const el of [hold, cover]) {
    el.addEventListener('pointerdown', (e) => { if (e.button === 0) { el.setPointerCapture(e.pointerId); press(); } });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, release);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { byKey = true; press(); } });
  hold.addEventListener('keyup', () => { release(); setTimeout(() => (byKey = false), 0); });
  hold.addEventListener('blur', release);
  // screen readers send a click with no press before it: open straight away
  hold.addEventListener('click', (e) => { if (e.detail === 0 && !byKey) finish(); });
  $('[data-skip]', root)!.addEventListener('click', () => { film.preload = 'auto'; finish(); });
  $('[data-reset]', root)!.addEventListener('click', reset);

  whileVisible(root, (dt, now) => {
    if (open) return;
    const next = clamp(h + (held ? dt / 2.8 : -dt / 0.9));
    if (next === h && !held) { if (h === 0 && shown === from) return; }
    h = next; paint(now);
    if (h >= 1) finish();
  });
  new IntersectionObserver(([e]) => { if (open && !calm) (e.isIntersecting ? film.play().catch(() => {}) : film.pause()); }).observe(root);
}
