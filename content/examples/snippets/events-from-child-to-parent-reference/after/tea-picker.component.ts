import { defineComponent, html, signal } from 'thane';

const TeaButton = defineComponent<{ tea: string; onPick: (tea: string) => void }>(
  ({ props }) => html`<button class="quiet" @click=${props.onPick(props.tea)}>${props.tea}</button>`,
);

export const TeaPicker = defineComponent(() => {
  const picked = signal('nothing yet');
  return html`
    ${TeaButton({ tea: 'Assam', onPick: (tea) => picked(tea) })}
    <p>You picked ${picked()}.</p>
  `;
});
