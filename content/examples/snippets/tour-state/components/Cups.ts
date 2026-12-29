import { defineComponent, html, signal } from 'thane';

export const Cups = defineComponent(() => {
  const cups = signal(2);

  return html`
    <p>
      <button disabled=${cups() === 1} @click=${cups(cups() - 1)}>Less</button>
      Tea for ${cups()}
      <button @click=${cups(cups() + 1)}>More</button>
    </p>
  `;
});
