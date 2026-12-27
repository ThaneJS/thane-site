import { computed, defineComponent, html, repeat, signal } from 'thane';

export const RaceResults = defineComponent(() => {
  const finished = signal(['Osei', 'Lindqvist', 'Abara']);
  const byName = signal(false);
  const shown = computed(() => (byName() ? [...finished()].sort() : finished()));

  return html`
    <label><input type="checkbox" bind:checked=${byName} /> By name</label>
    <ol>
      ${repeat(shown(), (runner) => html`<li>${runner}</li>`, { key: (runner) => runner })}
    </ol>
  `;
});
