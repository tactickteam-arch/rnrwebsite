// What time it is at the kitchen, whatever the visitor's own time zone. el carries data-hours="11-23".
// `say` turns the hour into a line; it reruns every 20 seconds.
export function clock(el: HTMLElement, say: (h: number, opens: number, closes: number) => string) {
  const [opens, closes] = el.dataset.hours!.split('-').map(Number);
  const tick = () => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const h = +f.find((p) => p.type === 'hour')!.value, m = f.find((p) => p.type === 'minute')!.value;
    el.textContent = `It’s ${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'} in Bengaluru. ${say(h, opens, closes)}`;
  };
  tick();
  setInterval(tick, 20_000);
}
