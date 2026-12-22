// Dishes land on the leaf as it scrolls in; after that they can be dragged and thrown, and they stay on the leaf.
import { $, $$, calm, clamp } from './shared';

const bed = $('[data-leaf] .bed');
if (bed) {
  const items = $$('[data-dish]', bed);
  let top = items.length;
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting)) return;
    items.forEach((el) => el.classList.add('down'));
    setTimeout(() => items.forEach((el) => el.classList.add('set')), 1300);
    io.disconnect();
  }, { threshold: 0.18 }).observe(bed);

  for (const el of items) {
    let x = 0, y = 0, vx = 0, vy = 0, sx = 0, sy = 0, lx = 0, ly = 0, lt = 0, id = 0;
    const put = () => {
      // keep the middle of the dish on the leaf
      const W = bed.clientWidth, H = bed.clientHeight, cx = el.offsetLeft, cy = el.offsetTop, m = 40;
      const nx = clamp(x, m - cx, W - m - cx), ny = clamp(y, m - cy, H - m - cy);
      if (nx !== x) vx *= -0.5; if (ny !== y) vy *= -0.5;
      x = nx; y = ny;
      el.style.transform = `translate3d(${x}px,${y}px,0) rotate(${clamp(vx * 0.35, -9, 9)}deg)`;
    };
    const glide = () => { vx *= 0.93; vy *= 0.93; x += vx; y += vy; put(); id = Math.hypot(vx, vy) > 0.15 ? requestAnimationFrame(glide) : 0; };
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      cancelAnimationFrame(id); el.setPointerCapture(e.pointerId); el.classList.add('held', 'set'); el.style.zIndex = String(++top);
      sx = e.clientX - x; sy = e.clientY - y; lx = e.clientX; ly = e.clientY; lt = e.timeStamp; vx = vy = 0;
    });
    el.addEventListener('pointermove', (e) => {
      if (!el.classList.contains('held')) return;
      const dt = Math.max(8, e.timeStamp - lt) / 16.7;
      vx = vx * 0.6 + ((e.clientX - lx) / dt) * 0.4; vy = vy * 0.6 + ((e.clientY - ly) / dt) * 0.4;
      lx = e.clientX; ly = e.clientY; lt = e.timeStamp; x = e.clientX - sx; y = e.clientY - sy; put();
    });
    const drop = (e: PointerEvent) => { if (!el.classList.contains('held')) return; el.classList.remove('held'); if (e.timeStamp - lt > 90) vx = vy = 0; if (calm) { vx = vy = 0; put(); } else glide(); };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  }
}
