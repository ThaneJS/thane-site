import { html, signal } from 'thane';

export const windy = signal(false);

export const Delay = html`<strong>${windy() ? '20 minutes late' : 'on time'}</strong>`;
