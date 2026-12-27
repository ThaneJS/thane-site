import { defineComponent, html, signal } from 'thane';

export const KitchenRadio = defineComponent(() => {
  const playing = signal(false);

  return html`
    <p>${playing() ? 'Playing the morning concert' : 'Silent'}</p>
    <button @click=${playing(!playing())}>${playing() ? 'Stop' : 'Play'}</button>
  `;
});
