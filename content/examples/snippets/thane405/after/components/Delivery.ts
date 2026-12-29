import { defineComponent, html, signal, when } from 'thane';

export const Delivery = defineComponent(() => {
  const express = signal(false);

  return html`
    <label><input type="checkbox" bind:checked=${express} /> Express delivery</label>
    ${when(express(), html`<p>With you <b>tomorrow</b>, £4.90</p>`, html`<p>With you on Friday, free</p>`)}
  `;
});
