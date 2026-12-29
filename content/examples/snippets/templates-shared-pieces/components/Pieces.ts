import { html, signal } from 'thane';

export const delay = signal(0);

export const Delay = html`<strong>${delay() === 0 ? 'on time' : `${delay()} min late`}</strong>`;
