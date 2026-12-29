import { defineComponent, html, repeat, signal } from 'thane';

const menu = [
  { name: 'Soups', dishes: ['Pea', 'Fish'] },
  { name: 'Bread', dishes: ['Rye', 'Flatbread', 'Oat'] },
];

export const Menu = defineComponent(() => {
  const choice = signal('nothing yet');

  return html`
    ${repeat(
      menu,
      (section) => html`
        <section>
          <h3>${section.name}</h3>
          <ul>
            ${repeat(
              section.dishes,
              (dish) => html`
                <li><button class="quiet" @click=${choice(`${dish} (${section.name})`)}>${dish}</button></li>
              `,
              { key: (dish) => dish },
            )}
          </ul>
        </section>
      `,
      { key: 'name' },
    )}
    <p>You have chosen ${choice()}.</p>
  `;
});
