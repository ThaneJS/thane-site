import { defineComponent, html, signal } from 'thane';
import { every } from '../services/Every.js';

const time = () => new Date().toLocaleTimeString('en-GB');

export const PlatformClock = defineComponent(() => {
  const now = signal(time());
  every(1000, () => now(time()));

  return html`<p>Platform 2, <time>${now()}</time></p>`;
});
