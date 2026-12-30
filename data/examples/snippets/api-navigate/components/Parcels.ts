import { defineComponent, html, signal } from 'thane';
import { navigate } from 'thane/router';

export const Parcels = defineComponent(() => {
  const number = signal('');

  return html`
    <form @submit.prevent=${navigate('/parcels/:number', { number: number() })}>
      <p><label for="number">Parcel number</label> <input id="number" required bind:value=${number} /></p>
      <button>Find it</button>
    </form>
    <router-outlet></router-outlet>
  `;
});
