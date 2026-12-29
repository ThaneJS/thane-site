import { defineComponent, html, signal } from 'thane';

export const Delivery = defineComponent(() => {
  const express = signal(false);
  const promise = express() ? html`<p>With you <b>tomorrow</b>, £4.90</p>` : html`<p>With you on Friday, free</p>`;

  return html`
    <label><input type="checkbox" bind:checked=${express} /> Express delivery</label>
    ${promise}
  `;
});
