// The homepage's two moves, for every other page.
//   [data-stretch]  a giant word widens from 75% to 125% as it comes up the screen (the stage words do this)
//   [data-iris]     a round picture opens as a growing circle as it comes in (the stage's colour wipes)
//   [data-roll]     a tin rolls into place as it comes in (the page's CSS turns --p into the turn)
//   [data-wipe]     a big link row fills with colour from the point the pointer came in
// With reduced motion, words stay at full width and pictures stay open.

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stretch = [...document.querySelectorAll<HTMLElement>('[data-stretch]')];
const iris = [...document.querySelectorAll<HTMLElement>('[data-iris], [data-roll]')];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

if (!calm && (stretch.length || iris.length)) {
  let queued = false;
  const run = () => {
    queued = false;
    const vh = window.innerHeight;
    for (const el of stretch) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      // from its top entering at the bottom of the screen, to its top a quarter of the way down
      el.style.fontStretch = `${(75 + 50 * smooth(clamp((vh - r.top) / (vh * 0.75)))).toFixed(1)}%`;
    }
    for (const el of iris) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      el.style.setProperty('--p', smooth(clamp((vh - r.top) / (Math.min(r.height, vh) * 0.85))).toFixed(3));
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  run();
}

for (const row of document.querySelectorAll<HTMLElement>('[data-wipe]')) {
  row.addEventListener('pointerenter', (e) => {
    const r = row.getBoundingClientRect();
    row.style.setProperty('--x', `${e.clientX - r.left}px`);
    row.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
}
