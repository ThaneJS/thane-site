import { batch, defineComponent, effect, html, onCleanup, repeat, signal } from 'thane';
import { FakeSocket } from '../services/FakeSocket.js';

type Bid = { id: number; by: string; euros: number };

export const Auction = defineComponent(() => {
  const lot = signal('teapot');
  const bids = signal<Bid[]>([]);
  const line = signal<'connecting' | 'live' | 'lost'>('connecting');
  const attempt = signal(0);
  let failures = 0;

  effect(() => {
    attempt(); // a new attempt runs the effect again
    const socket = new FakeSocket(`wss://auction.example/lots/${lot()}`);
    let retry: ReturnType<typeof setTimeout>;
    line('connecting');

    socket.onopen = () => {
      failures = 0;
      line('live');
    };
    socket.onmessage = (event) => bids([JSON.parse(event.data) as Bid, ...bids()].slice(0, 4));
    socket.onclose = () => {
      line('lost');
      retry = setTimeout(() => attempt(attempt() + 1), Math.min(1000 * 2 ** failures++, 30_000));
    };
    onCleanup(() => {
      socket.onclose = null;
      clearTimeout(retry);
      socket.close();
    });
  });

  const choose = (next: string) =>
    batch(() => {
      lot(next);
      bids([]);
    });

  return html`
    <label for="lot">Lot</label>
    <select id="lot" @change=${(event) => choose(event.currentTarget.value)}>
      <option value="teapot">Iron teapot</option>
      <option value="scale">Brass scale</option>
    </select>
    <p role="status">
      ${line() === 'live' ? 'Live' : line() === 'lost' ? 'The line dropped. Trying again…' : 'Connecting…'}
    </p>
    <ol aria-label="Latest bids">
      ${repeat(bids(), (bid) => html`<li>€${bid.euros} by ${bid.by}</li>`, { key: 'id' })}
    </ol>
  `;
});
