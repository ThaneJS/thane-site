import { defineComponent, html, repeat, signal } from 'thane';

const songs = ['Waterloo', 'Euphoria', 'Fairytale'].map((title, index) => ({ id: index, title, votes: signal(0) }));

export const SongVotes = defineComponent(() => {
  const total = () => songs.reduce((sum, song) => sum + song.votes(), 0);

  return html`
    <ul>
      ${repeat(
        songs,
        (song) => html`
          <li>
            <button aria-label="Vote for ${song.title}" @click=${song.votes(song.votes() + 1)}>+1</button>
            ${song.title}: ${song.votes()}
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
    <p>Votes in all: ${total()}</p>
  `;
});
