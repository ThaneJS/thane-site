import { css, defineComponent, definePage, html, repeat } from 'thane';
import { href } from 'thane/router';

const teas = [
  { id: 'assam', name: 'Assam', colour: '#a33b1f', taste: 'Malt, and a strong cup in four minutes.' },
  { id: 'sencha', name: 'Sencha', colour: '#3f7d3a', taste: 'Grass and seaweed, in two minutes at 75 °C.' },
  { id: 'rooibos', name: 'Rooibos', colour: '#c0561e', taste: 'Honey, and no caffeine to keep you up.' },
];

export const TeasPage = defineComponent(() => ({
  template: html`
    <h1>Teas</h1>
    <ul>
      ${repeat(
        teas,
        (tea) => html`
          <li>
            <a href=${href('/teas/:id', { id: tea.id })}>
              <span class="tin" style="background: ${tea.colour}; view-transition-name: tin-${tea.id}"></span>
              ${tea.name}
            </a>
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
  `,
  styles: css`
    ul {
      display: flex;
      gap: 20px;
      padding: 0;
      list-style: none;
    }
    .tin {
      display: block;
      width: 72px;
      height: 96px;
      border-radius: 8px;
    }
  `,
}));

export const TeaPage = definePage('/teas/:id', ({ route }) => {
  const tea = teas.find(({ id }) => id === route.params.id) ?? teas[0]!;
  return {
    template: html`
      <p><a href="/">All teas</a></p>
      <span class="tin" style="background: ${tea.colour}; view-transition-name: tin-${tea.id}"></span>
      <h1>${tea.name}</h1>
      <p>${tea.taste}</p>
    `,
    styles: css`
      .tin {
        float: left;
        width: 150px;
        height: 200px;
        margin-right: 20px;
        border-radius: 14px;
      }
    `,
  };
});

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
