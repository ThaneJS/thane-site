import { css, definePage, html, repeat } from 'thane';
import { href } from 'thane/router';

const paints = [
  { id: 'verdigris', name: 'Verdigris', colour: '#43b3ae' },
  { id: 'madder', name: 'Madder', colour: '#c2384a' },
  { id: 'ochre', name: 'Ochre', colour: '#cc9a2b' },
];

export const PaintsPage = definePage('/', () => ({
  template: html`
    <h1>Paints</h1>
    <ul>
      ${repeat(
        paints,
        (paint) => html`
          <li>
            <a href=${href('/paints/:id', { id: paint.id })}>
              <span style="background: ${paint.colour}; view-transition-name: ${paint.id}"></span>${paint.name}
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
      gap: 24px;
      padding: 0;
      list-style: none;
    }
    span {
      display: block;
      width: 72px;
      height: 72px;
      border-radius: 8px;
    }
  `,
}));

export const PaintPage = definePage(
  '/paints/:id',
  ({ params }) => paints.find((paint) => paint.id === params.id),
  ({ data }) => ({
    template: html`
      <div style="background: ${data.colour}; view-transition-name: ${data.id}"></div>
      <h1>${data.name}</h1>
      <p><a href="/">All paints</a></p>
    `,
    styles: css`
      div {
        width: 144px;
        height: 144px;
        margin-bottom: 12px;
        border-radius: 8px;
      }
    `,
  }),
);
