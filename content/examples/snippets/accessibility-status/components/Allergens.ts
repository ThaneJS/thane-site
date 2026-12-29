import { computed, defineComponent, html, repeat, signal } from 'thane';

const dishes = [
  { name: 'Lentil soup', nuts: false },
  { name: 'Pesto gnocchi', nuts: true },
  { name: 'Baked trout', nuts: false },
  { name: 'Almond cake', nuts: true },
];

export const Allergens = defineComponent(() => {
  const withoutNuts = signal(false);
  const shown = computed(() => dishes.filter((dish) => !withoutNuts() || !dish.nuts));

  return html`
    <label><input type="checkbox" bind:checked=${withoutNuts} /> Without nuts</label>
    <p role="status">${shown().length} of ${dishes.length} dishes</p>
    <ul>
      ${repeat(shown(), (dish) => html`<li>${dish.name}</li>`, { key: 'name' })}
    </ul>
  `;
});
