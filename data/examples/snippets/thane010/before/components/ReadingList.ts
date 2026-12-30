import { defineComponent, html, repeat, signal } from 'thane';

export const ReadingList = defineComponent(() => {
  const books = signal([
    { id: 1, title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin' },
    { id: 2, title: 'Middlemarch', author: 'George Eliot' },
    { id: 3, title: 'Things Fall Apart', author: 'Chinua Achebe' },
  ]);

  return html`
    <ol>
      ${repeat(books(), ({ title, author }) => html`<li><em>${title}</em>, ${author}</li>`, { key: 'id' })}
    </ol>
    <button @click=${books([...books().slice(1), ...books().slice(0, 1)])}>Move the first one to the end</button>
  `;
});
