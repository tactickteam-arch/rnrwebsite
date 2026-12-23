// A one-time shower of whole spices falling diagonally through the trending section.
import anise from '../assets/spice/anise.webp?url';
import anise2 from '../assets/spice/anise2.webp?url';

const clove = '<svg viewBox="0 0 20 60" width="14" height="42"><path d="M10 14c3 0 5-3 5-6s-2-6-5-6-5 3-5 6 2 6 5 6z" fill="#5a2f17"/><path d="M8.6 13h2.8l1.2 44c0 2-1.2 3-2.6 3s-2.6-1-2.6-3z" fill="#4a2512"/></svg>';
const pod = '<svg viewBox="0 0 30 60" width="18" height="36"><ellipse cx="15" cy="30" rx="11" ry="26" fill="#7d8a3c"/><path d="M15 6v48" stroke="#5f6b2b" stroke-width="1.6"/></svg>';
const pepper = '<svg viewBox="0 0 20 20" width="9" height="9"><circle cx="10" cy="10" r="9" fill="#2a1d14"/><circle cx="7" cy="7" r="3" fill="#4a362a"/></svg>';

export function spiceShower(box: HTMLElement) {
  const W = box.clientWidth, H = box.clientHeight;
  const kinds = [anise, anise2, clove, clove, pod, pepper, pepper, clove, anise, pod, pepper, clove, anise2, pepper, clove, pod];
  kinds.forEach((k, i) => {
    let el: HTMLElement;
    if (k.startsWith('<svg')) { el = document.createElement('span'); el.innerHTML = k; el.style.position = 'absolute'; }
    else { const im = document.createElement('img'); im.src = k; im.alt = ''; im.width = 34 + Math.random() * 18; el = im; }
    box.appendChild(el);
    const x0 = W * (.45 + Math.random() * .6), y0 = -60 - Math.random() * H * .25;
    const dx = -W * (.55 + Math.random() * .35), dy = H * (1.05 + Math.random() * .3);
    const r0 = Math.random() * 360, r1 = r0 + (Math.random() > .5 ? 1 : -1) * (220 + Math.random() * 300);
    el.animate([
      { transform: `translate(${x0}px, ${y0}px) rotate(${r0}deg)`, opacity: 0 },
      { opacity: 1, offset: .12 },
      { transform: `translate(${x0 + dx * .55}px, ${y0 + dy * .62}px) rotate(${(r0 + r1) / 2}deg)`, offset: .6 },
      { transform: `translate(${x0 + dx}px, ${y0 + dy}px) rotate(${r1}deg)`, opacity: 1 },
    ], { duration: 1700 + Math.random() * 1100, delay: i * 70 + Math.random() * 200, easing: 'cubic-bezier(.35,.05,.55,1)', fill: 'both' }).finished.then(() => el.remove());
  });
}
