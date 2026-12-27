import { defineComponent, html, repeat, when } from 'thane';

type Block =
  | { id: number; kind: 'text'; text: string }
  | { id: number; kind: 'quote'; text: string; by: string }
  | { id: number; kind: 'steps'; steps: string[] };

const Quote = defineComponent<{ text: string; by: string }>(
  ({ props }) => html`
    <figure>
      <blockquote>${props.text}</blockquote>
      <figcaption>${props.by}</figcaption>
    </figure>
  `,
);

const Steps = defineComponent<{ steps: string[] }>(
  ({ props }) =>
    html`<ol
      >${repeat(props.steps, (step) => html`<li>${step}</li>`)}</ol
    >`,
);

const BlockView = defineComponent<{ block: Block }>(({ props }) => {
  const as = <K extends Block['kind']>(kind: K) =>
    props.block.kind === kind ? (props.block as Extract<Block, { kind: K }>) : undefined;

  return html`
    ${when(as('text'), (block) => html`<p>${block.text}</p>`)}
    ${when(as('quote'), (block) => html`${Quote({ text: block.text, by: block.by })}`)}
    ${when(as('steps'), (block) => html`${Steps({ steps: block.steps })}`)}
  `;
});

const blocks: Block[] = [
  { id: 1, kind: 'text', text: 'Sencha turns bitter when the water is too hot.' },
  { id: 2, kind: 'steps', steps: ['Boil the water.', 'Wait four minutes.', 'Steep for one minute.'] },
  { id: 3, kind: 'quote', text: 'If it bites, your kettle was in a hurry.', by: 'Naoko, tea buyer' },
];

export const Article = defineComponent(() => html`${repeat(blocks, (block) => BlockView({ block }), { key: 'id' })}`);
