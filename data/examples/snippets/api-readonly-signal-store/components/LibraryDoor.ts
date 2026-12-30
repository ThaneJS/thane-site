import { defineComponent, html } from 'thane';
import { enter, leave, visitors } from '../stores/Visitors.js';

export const LibraryDoor = defineComponent(
  () => html`
    <p>${visitors()} of 40 in the reading room</p>
    <p>
      <button @click=${enter} disabled=${visitors() === 40}>Someone enters</button> or
      <button class="quiet" @click=${leave}>leaves</button>
    </p>
  `,
);
