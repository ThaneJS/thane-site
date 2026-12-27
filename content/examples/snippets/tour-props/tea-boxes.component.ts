import { defineComponent, html, signal } from 'thane';

const TeaBox = defineComponent<{ name: string; count: number; onAdd: () => void }>(
  ({ props }) => html`
    <p
      >${props.name}: ${props.count === 1 ? 'one box' : `${props.count} boxes`}
      <button @click=${props.onAdd}>Add</button></p
    >
  `,
);

export const TeaBoxes = defineComponent(() => {
  const assam = signal(1);
  const sencha = signal(2);

  return html`
    ${TeaBox({ name: 'Assam', count: assam(), onAdd: () => assam(assam() + 1) })}
    ${TeaBox({ name: 'Sencha', count: sencha(), onAdd: () => sencha(sencha() + 1) })}
    <p>${assam() + sencha()} boxes in all</p>
  `;
});
