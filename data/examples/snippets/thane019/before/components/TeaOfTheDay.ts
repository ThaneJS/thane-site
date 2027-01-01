import { defineComponent, html, signal, when } from 'thane';

const TeaCard = defineComponent<{ name: string }>(({ props }) => html`<p>Today: <b>${props.name}</b></p>`);

export const TeaOfTheDay = defineComponent(() => {
  const tea = signal<{ name: string } | null>(null);

  return html`
    <button @click=${tea(tea() ? null : { name: 'Sencha' })}>${tea() ? 'Put it back' : 'Pick one'}</button>
    ${when(tea(), (picked) => html`${TeaCard({ name: picked.name })}`)}
  `;
});
