import { computed, defineComponent, html, repeat, signal } from 'thane';

const concerts = [
  { stage: 'Quay', at: '14:00', name: 'Brass from Durham' },
  { stage: 'Quay', at: '20:30', name: 'The Night Ferry' },
  { stage: 'Chapel', at: '16:15', name: 'Songs for two lutes' },
];

export const Programme = defineComponent(() => {
  const evening = signal(false);
  const stages = computed(() =>
    ['Quay', 'Chapel'].map((name) => ({
      name,
      concerts: concerts.filter((one) => one.stage === name && (!evening() || one.at >= '18:00')),
    })),
  );

  return html`
    <label><input type="checkbox" bind:checked=${evening} /> Only the evening</label>
    ${repeat(
      stages(),
      (stage) => html`
        <section>
          <h3>${stage.name}</h3>
          <ul>
            ${repeat(stage.concerts, (one) => html`<li>${one.at} ${one.name}</li>`, {
              key: 'name',
              empty: html`<li>Nothing planned.</li>`,
            })}
          </ul>
        </section>
      `,
      { key: 'name' },
    )}
  `;
});
