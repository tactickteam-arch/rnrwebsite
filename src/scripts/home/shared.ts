export const $ = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => root.querySelector<T>(q);
export const $$ = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
export const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Runs `fn` every frame, but only while `el` is on screen. */
export function whileVisible(el: Element, fn: (dt: number, now: number) => void) {
  let id = 0, last = 0;
  const tick = (now: number) => { fn(Math.min(50, now - last || 16) / 1000, now / 1000); last = now; id = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(id); id = 0;
    if (e.isIntersecting) { last = performance.now(); id = requestAnimationFrame(tick); }
  }).observe(el);
}
