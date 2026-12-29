import { defineComponent, effect, html, signal } from 'thane';

const KEY = 'example-postcard';

export const Postcard = defineComponent(() => {
  const text = signal(localStorage.getItem(KEY) ?? 'Greetings from Tromsø');

  effect(() => localStorage.setItem(KEY, text()));

  return html`
    <label for="postcard">Postcard</label>
    <textarea id="postcard" rows="2" bind:value=${text}></textarea>
    <p>Reload the page: the text is still here.</p>
  `;
});
