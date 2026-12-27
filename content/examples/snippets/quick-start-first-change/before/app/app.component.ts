import { defineComponent, html } from 'thane';
import { count, doubled, increment } from './app.store.js';
import styles from './app.component.css';

export const App = defineComponent(() => ({
  template: html`
    <main>
      <h1>my-app</h1>
      <button @click=${increment}>Clicked ${count()} times</button>
      <p>Twice that is ${doubled()}</p>
    </main>
  `,
  styles,
}));
