import { defineComponent, html, repeat, when } from 'thane';
import type { Card } from '../models/Page.js';
import styles from './CardList.css';

/** Pages as cards: the areas of the docs, the benchmarks with their figures, the example apps with their pictures */
export const CardList = defineComponent<{ look: 'areas' | 'cards' | 'app-cards'; cards: Card[] }>(({ props }) => ({
  template: html`
    <ul class=${props.look === 'app-cards' ? 'cards app-cards' : props.look}>
      ${repeat(
        props.cards,
        (card) => html`
          <li>
            ${when(
              card.image,
              (image) => html`<img src=${image} alt="" width="640" height="400" loading="lazy" decoding="async" />`,
            )}
            ${when(
              // The benchmarks stand under the title of their page, and the others under a heading
              props.look === 'cards',
              html`<h2><a href=${card.href}>${card.title}</a></h2>`,
              html`<h3><a href=${card.href}>${card.title}</a></h3>`,
            )}
            ${when(card.figure, (figure) => html`<p class="card-figure">${figure}</p>`)}
            <p>${card.text}</p>
            ${when(card.note, (note) => html`<p class="card-date">${note}</p>`)}
            ${when(
              card.links?.length,
              html`
                <p class="more">
                  ${repeat(card.links ?? [], (link) => html`<a href=${link.href}>${link.title}</a>`, { key: 'href' })}
                </p>
              `,
            )}
          </li>
        `,
        { key: 'href' },
      )}
    </ul>
  `,
  styles,
}));
