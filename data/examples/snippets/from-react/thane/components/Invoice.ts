import { computed, defineComponent, html, repeat, signal } from 'thane';

type Line = { id: number; work: string; amount: number };

const InvoiceLine = defineComponent<{ line: Line; onRemove: () => void }>(
  ({ props }) => html`
    ${props.line.work}: £${props.line.amount.toFixed(2)}
    <button type="button" class="quiet" aria-label="Remove ${props.line.work}" @click=${props.onRemove()}
      >Remove</button
    >
  `,
);

export const Invoice = defineComponent(() => {
  const lines = signal<Line[]>([{ id: 1, work: 'Site survey', amount: 120 }]);
  const work = signal('');
  const amount = signal('');
  const total = computed(() => lines().reduce((sum, line) => sum + line.amount, 0));

  const add = () => {
    lines([...lines(), { id: Date.now(), work: work(), amount: Number(amount()) }]);
    work('');
    amount('');
  };

  return html`
    <form @submit.prevent=${add}>
      <label for="work">Work</label>
      <input id="work" required bind:value=${work} />
      <label for="amount">Amount in pounds</label>
      <input id="amount" type="number" min="1" required bind:value=${amount} />
      <button>Add the line</button>
    </form>
    <ul>
      ${repeat(
        lines(),
        (line) => html`
          <li> ${InvoiceLine({ line, onRemove: () => lines(lines().filter((other) => other.id !== line.id)) })} </li>
        `,
        { key: 'id', empty: html`<li>No lines yet</li>` },
      )}
    </ul>
    <p>Total: £${total().toFixed(2)}</p>
  `;
});
