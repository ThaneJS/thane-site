import { defineComponent, html, repeat, signal } from 'thane';
import { language, languages, words, type Language } from '../stores/Words.js';

const names = Object.keys(languages) as Language[];

export const ReadingList = defineComponent(() => {
  const books = signal(1);

  return html`
    <section lang=${language()}>
      <p>
        ${repeat(
          names,
          (name) => html`
            <button
              class:quiet=${name !== language()}
              lang=${name}
              aria-pressed=${name === language()}
              @click=${language(name)}
            >
              ${languages[name].itself}
            </button>
          `,
          { key: (name) => name },
        )}
      </p>
      <h2>${words().title}</h2>
      <p>${words().waiting(books())}</p>
      <button @click=${books(books() + 1)}>${words().add}</button>
    </section>
  `;
});
