import { defineComponent, html, linked, signal } from 'thane';

const TitleField = defineComponent<{ title: string; onSave: (title: string) => void }>(({ props }) => {
  const draft = linked(() => props.title);

  return html`
    <label for="title">Title</label>
    <input id="title" bind:value=${draft} />
    <p>
      <button @click=${props.onSave(draft())}>Save</button> or
      <button class="quiet" @click=${draft(props.title)}>go back to “${props.title}”</button>
    </p>
  `;
});

export const Album = defineComponent(() => {
  const title = signal('Summer in Lofoten');

  return html`
    <h3>${title()}</h3>
    ${TitleField({ title: title(), onSave: (next) => title(next) })}
  `;
});
