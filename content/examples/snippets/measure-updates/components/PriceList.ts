import { css, defineComponent, html, repeat, signal, when } from 'thane';

type Price = { id: number; name: string; cents: number };
type Times = { script: number; drawn: number };

const start: Price[] = Array.from({ length: 1000 }, (_, id) => ({ id, name: `Tea no. ${id + 1}`, cents: 4000 + id }));

export const PriceList = defineComponent(() => {
  const prices = signal(start);
  const times = signal<Times | null>(null);

  const raise = () => {
    const began = performance.now();
    prices(prices().map((one, index) => (index % 10 === 0 ? { ...one, cents: one.cents + 100 } : one)));
    // The write returns when the page has the new prices, so this is all of the script's work
    const script = performance.now() - began;
    performance.measure('raise every tenth price', { start: began, end: performance.now() });
    // A frame, and the task after it: the browser has worked out the layout and painted by then
    requestAnimationFrame(() => setTimeout(() => times({ script, drawn: performance.now() - began })));
  };

  return {
    template: html`
      <button @click=${raise}>Raise every tenth price</button>
      ${when(
        times(),
        (one) =>
          html`<p role="status"
            >Script: ${one.script.toFixed(1)} ms. On the screen after: ${one.drawn.toFixed(1)} ms.</p
          >`,
        html`<p>1,000 rows. Press the button a few times: the first run is slower.</p>`,
      )}
      <ul>
        ${repeat(prices(), (one) => html`<li>${one.name}: R ${(one.cents / 100).toFixed(2)}</li>`, { key: 'id' })}
      </ul>
    `,
    styles: css`
      ul {
        height: 200px;
        margin-top: 12px;
        overflow-y: auto;
      }
    `,
  };
});
