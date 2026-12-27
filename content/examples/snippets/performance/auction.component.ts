import { css, defineComponent, html, onCleanup, ref, repeat, signal } from 'thane';

const start = Array.from({ length: 300 }, (_, at) => ({ id: at + 1, bid: 20 + (at % 9) * 5 }));

export const Auction = defineComponent(() => {
  const lots = signal(start);
  const written = signal(0);
  const list = ref<HTMLOListElement>();

  const bidOn = (id: number) => {
    written(0);
    lots(lots().map((lot) => (lot.id === id ? { ...lot, bid: lot.bid + 5 } : lot)));
  };

  const turnRound = () => lots(lots().toReversed());

  return {
    template: html`
      <button @click=${bidOn(2)}>Bid on lot 2</button> <button @click=${turnRound}>Turn round</button>
      <p>Changes to the list since the last bid: ${written()}</p>
      <ol ${list}>
        ${repeat(lots(), (lot) => html`<li>Lot ${lot.id}: €${lot.bid}</li>`, { key: 'id' })}
      </ol>
    `,
    styles: css`
      ol {
        height: 130px;
        overflow: auto;
        list-style: none;
      }
    `,
    onMount: () => {
      const watcher = new MutationObserver((changes) => written(written() + changes.length));
      watcher.observe(list.el, { childList: true, characterData: true, subtree: true });
      onCleanup(() => watcher.disconnect());
    },
  };
});
