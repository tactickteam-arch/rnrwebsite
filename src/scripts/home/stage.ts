// The opening: the lid, the answers, and six biryanis that take turns filling the screen.
import { $, $$, calm, clamp, lerp, smooth, whileVisible } from './shared';
import { clock } from '../clock';
import { steam } from './steam';

const stage = $('[data-stage]');
if (stage) init(stage);

function init(stage: HTMLElement) {
  const pin = $('[data-pin]', stage)!;
  const washes = $$('[data-wash]', stage);
  const words = $$('[data-word]', stage);
  const tins = $$('[data-tin]', stage).map((el) => ({ el, flat: !!el.dataset.flat, ratio: 1 }));
  const panels = $$('[data-panel]', stage);
  const picks = $$<HTMLButtonElement>('[data-pick] button', stage);
  const props = $$('[data-prop]', stage).map((el) => ({ el, k: +el.dataset.prop!, x: +el.dataset.x!, y: +el.dataset.y!, size: +el.dataset.size!, rot: +el.dataset.rot!, depth: +el.dataset.depth! }));
  const ask = $('[data-ask]', stage)!;
  const slot = $('[data-o]', stage)!;
  const lid = $('[data-lid]', stage)!;
  const N = tins.length;

  let vw = 0, vh = 0, S = 0, cx = 0, cy = 0, phone = false;
  let o = { x: 0, y: 0, w: 0 };
  let cur = -1, active = -1, rested = true, below = 0, left = false;
  const hdrY = ($('[data-header]')?.offsetHeight ?? 64) / 2;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const puff = calm ? null : steam($<HTMLCanvasElement>('[data-steam]', stage)!);

  function measure() {
    vw = pin.clientWidth; vh = pin.clientHeight;
    phone = vw <= 760 || vw / vh <= 0.8;
    S = phone ? Math.min(vw * 0.86, vh * 0.43) : Math.min(vw * 0.43, vh * 0.72);
    cx = vw / 2; cy = vh * (phone ? 0.475 : 0.585);
    tins.forEach((t) => { const i = t.el.querySelector('img')!; t.ratio = +i.getAttribute('height')! / +i.getAttribute('width')!; t.el.style.setProperty('--s', `${width(t)}px`); });
    pin.style.setProperty('--base', `${cy - S * (phone ? 0.34 : 0.235)}px`);
    // where the "O" of Oota sits
    ask.style.transform = '';
    const p = pin.getBoundingClientRect(), r = slot.getBoundingClientRect(), fs = parseFloat(getComputedStyle(ask).fontSize);
    o = { x: r.left - p.left + r.width / 2, y: r.top - p.top + r.height / 2 + fs * (phone ? 0.0 : 0.005), w: fs * (phone ? 0.94 : 1.0) };
    stage.style.setProperty('--ox', `${o.x}px`); stage.style.setProperty('--oy', `${o.y}px`);
    puff?.size(vw, vh);
  }
  // tins photographed from above are taller than they are wide, so they get a little less width
  const width = (t: { flat: boolean }) => S * (t.flat ? (phone ? 0.9 : 0.84) : 1);

  function progress() {
    const step = (stage.offsetHeight - vh) / N;
    const p = clamp(-stage.getBoundingClientRect().top / step, 0, N);
    const i = Math.floor(p);
    return i + smooth((p - i - 0.2) / 0.6); // rest on each dish, then move
  }

  function render(t: number, now: number) {
    const bob = calm ? 0 : Math.sin(now * 1.3);
    tins.forEach((tin, i) => {
      const k = i + 1, d = k - t, w = width(tin), h = w * tin.ratio;
      let x = cx, y = cy, s = 1, r = 0, show = Math.abs(d) < 0.995;
      if (k === 1 && t < 1) { // the O rolls out of the word
        const u = t;
        x = lerp(o.x, cx, u); y = lerp(o.y, cy, u) - Math.sin(u * Math.PI) * vh * 0.06;
        s = lerp(o.w / w, 1, u); r = u * 360; show = true;
      } else {
        const a = d * 0.85, R = vw * (phone ? 1.5 : 0.95);
        x = cx + Math.sin(a) * R; y = cy + (1 - Math.cos(a)) * R; r = tin.flat ? d * 220 : d * 34;
      }
      if (Math.abs(d) < 0.5) { x += mouse.x * -10; y += mouse.y * -6 + bob * (t < 0.02 ? 0 : 3); }
      tin.el.style.visibility = show ? 'visible' : 'hidden';
      if (show) tin.el.style.transform = `translate3d(${x - w / 2}px,${y - h / 2}px,0) rotate(${r}deg) scale(${s})`;
    });

    // each colour spreads out from its tin
    const full = Math.hypot(vw, vh);
    washes.forEach((el, k) => {
      if (!k) return;
      const g = clamp(t - (k - 1)), on = g > 0.001 && t < k + 1;
      el.style.visibility = on ? 'visible' : 'hidden';
      if (!on) return;
      const x = k === 1 ? lerp(o.x, cx, g) : cx + Math.sin((1 - g) * 0.85) * vw * 0.95, y = k === 1 ? lerp(o.y, cy, g) : cy;
      el.style.clipPath = g > 0.995 ? 'none' : `circle(${g * g * full}px at ${x}px ${y}px)`;
      if (!calm) words[k - 1].style.fontStretch = phone ? '' : `${lerp(75, 125, smooth(g * 1.05)) - 30 * smooth(clamp(t - k))}%`;
    });

    ask.style.transform = t > 0.001 ? `translateX(${-t * vw * 0.5}px)` : '';

    props.forEach((p) => {
      const d = p.k - t, a = Math.abs(d), show = a < 0.8 && t > 0.2;
      p.el.style.visibility = show ? 'visible' : 'hidden';
      if (!show) return;
      const far = 1 + a * a * 5, w = p.size * S * (phone ? 0.8 : 1), kx = phone ? 0.62 : 1, ky = phone ? 1.25 : 1;
      const x = cx + p.x * kx * S * far + mouse.x * 26 * p.depth, y = cy + p.y * ky * S * far + mouse.y * 18 * p.depth + bob * 4 * p.depth;
      p.el.style.width = `${w}px`;
      p.el.style.transform = `translate3d(${x - w / 2}px,${y - w / 2}px,0) rotate(${p.rot + d * 200 + bob * 2 * p.depth}deg)`;
    });

    // the header and the phone's browser bar take the colour that is actually under the header
    let under = 0;
    for (let k = N; k >= 1; k--) {
      const g = clamp(t - (k - 1));
      if (g <= 0.001 || t >= k + 1) continue;
      if (g > 0.995) { under = k; break; }
      const x = k === 1 ? lerp(o.x, cx, g) : cx + Math.sin((1 - g) * 0.85) * vw * 0.95, y = k === 1 ? lerp(o.y, cy, g) : cy;
      if (Math.hypot(vw / 2 - x, hdrY - y) < g * g * full) { under = k; break; }
    }
    // once the stage starts to scroll away, the header turns solid in that colour, so the words leaving don't show through it
    const leaving = stage.getBoundingClientRect().bottom < vh - 1;
    if (under !== below || leaving !== left) {
      below = under; left = leaving;
      const w = washes[under];
      stage.dataset.hdr = leaving ? w.dataset.bg || 'var(--rice)' : 'none';
      stage.dataset.hdrInk = w.dataset.dark ? 'pale' : '';
      stage.dataset.theme = w.dataset.bg || 'var(--rice)';
      stage.classList.toggle('on-dark', !!w.dataset.dark);
      window.dispatchEvent(new Event('rnr:tint'));
    }

    const near = Math.round(t), settled = Math.abs(t - near) < 0.22;
    if (settled !== rested) { rested = settled; stage.classList.toggle('moving', !settled); }
    if (near !== active) {
      active = near;
      stage.classList.toggle('gone', near > 0);
      panels.forEach((el, i) => { const on = i + 1 === near; el.classList.toggle('on', on); el.toggleAttribute('inert', !on); });
      picks.forEach((b, i) => b.setAttribute('aria-current', String(i + 1 === near)));
    }
    if (t > 0.03) lift();

    if (puff) {
      const rest = 1 - clamp(Math.abs(t - near) * 3);
      if (t < 0.5) puff.draw(o.x, o.y - o.w * 0.1, o.w * 1.25, stage.classList.contains('open') ? 0.8 * rest : 0.35, now);
      else puff.draw(cx, cy - S * 0.12, S, 0.62 * rest, now);
    }
  }

  function lift() { if (!stage.classList.contains('open')) stage.classList.add('open'); }

  function go(k: number) {
    const step = (stage.offsetHeight - vh) / N;
    window.scrollTo({ top: stage.getBoundingClientRect().top + window.scrollY + step * k, behavior: calm ? 'auto' : 'smooth' });
  }

  // ---- answering the question
  const reply = $('[data-reply]', stage)!;
  $$<HTMLButtonElement>('[data-answer]', stage).forEach((b) => b.addEventListener('click', () => {
    lift();
    stage.classList.add('told');
    reply.replaceChildren($<HTMLTemplateElement>(`[data-reply-${b.dataset.answer}]`, stage)!.content.cloneNode(true));
    if (!calm) { tins[0].el.classList.remove('hop'); void tins[0].el.offsetWidth; tins[0].el.classList.add('hop'); }
    reply.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  }));
  lid.addEventListener('click', lift);
  stage.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-go]'); if (b) go(+b.dataset.go!); });

  // ---- what time it is in Bengaluru
  clock($('[data-now]', stage)!, (h, opens, closes) => h < 5 || h >= closes ? `We’re back at ${opens} am.`
    : h < opens ? `Breakfast first. We open at ${opens}.`
    : h < 12 ? 'We’ve just opened.'
    : h < 15 ? 'That’s lunch.'
    : h < 18 ? 'Late lunch or early dinner?'
    : h < 22 ? 'That’s dinner.' : `We close at ${closes - 12}.`);

  // ---- go
  if (matchMedia('(pointer: fine)').matches && !calm) window.addEventListener('pointermove', (e) => { mouse.tx = e.clientX / vw - 0.5; mouse.ty = e.clientY / vh - 0.5; }, { passive: true });
  measure();
  document.fonts?.ready.then(() => { measure(); render(cur, performance.now() / 1000); });
  window.addEventListener('resize', measure);
  cur = progress(); render(cur, 0);
  setTimeout(lift, calm ? 0 : 2300); // a couple of rattles, then the lid can't hold any longer
  whileVisible(stage, (dt, now) => {
    const k = calm ? 1 : 1 - Math.exp(-dt * 11);
    const to = progress();
    cur = Math.abs(to - cur) < 0.0004 ? to : lerp(cur, to, k);
    mouse.x = lerp(mouse.x, mouse.tx, k * 0.5); mouse.y = lerp(mouse.y, mouse.ty, k * 0.5);
    render(cur, now);
  });
}
