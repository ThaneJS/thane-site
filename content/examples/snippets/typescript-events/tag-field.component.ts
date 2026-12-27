import { defineComponent, html, signal } from 'thane';

export const TagField = defineComponent(() => {
  const tags = signal(['harbour', 'dusk']);
  const text = signal('');

  const onKey = (event: KeyboardEvent & { currentTarget: HTMLInputElement }) => {
    if (event.key !== ',') return;
    event.preventDefault();
    tags([...tags(), event.currentTarget.value.trim()]);
    text('');
  };

  return html`
    <label for="tag">Tags, each ended by a comma</label>
    <input id="tag" bind:value=${text} @keydown=${onKey} />
    <p>${tags().join(' · ')}</p>
  `;
});
