import { defineComponent, html, repeat, when } from 'thane';
import { chores, tick } from '../stores/Chores.js';

export const Chores = defineComponent(
  () => html`
    ${when(
      chores,
      (list) =>
        html`${repeat(
          list,
          (chore) => html`
            <p>
              <label><input type="checkbox" checked=${chore.done} @change=${tick(chore)} /> ${chore.title}</label>
            </p>
          `,
          { key: 'id' },
        )}`,
      { loading: html`<p>Loading the chores</p>`, failed: html`<p role="alert">${chores.error()?.message}</p>` },
    )}
    ${when(chores() && chores.error(), (error) => html`<p role="alert">Not refreshed: ${error.message}</p>`)}
    ${when(tick.error(), (error) => html`<p role="alert">Not saved: ${error.message}</p>`)}
    <button class="quiet" disabled=${chores.loading()} @click=${chores.reload()}>Load again</button>
  `,
);
