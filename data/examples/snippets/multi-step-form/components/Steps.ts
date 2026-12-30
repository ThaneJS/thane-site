import { defineComponent, html } from 'thane';
import type { Stay } from '../stores/Stay.js';

type StepProps = { stay: Stay };

export const RoomStep = defineComponent<StepProps>(
  ({ props }) => html`
    <p>
      <label for="room">Room</label>
      <select id="room" bind:value=${props.stay.room}>
        <option value="harbour">Harbour room, €95</option>
        <option value="attic">Attic, €70</option>
      </select>
    </p>
    <p>
      <label for="nights">Nights</label>
      <input id="nights" type="number" min="1" max="14" required bind:value=${props.stay.nights} />
    </p>
  `,
);

export const GuestStep = defineComponent<StepProps>(
  ({ props }) => html`
    <p>
      <label for="guest">Name</label>
      <input id="guest" autocomplete="name" required bind:value=${props.stay.name} />
    </p>
    <p>
      <label for="mail">Email</label>
      <input id="mail" type="email" autocomplete="email" required bind:value=${props.stay.email} />
    </p>
  `,
);

export const ReviewStep = defineComponent<StepProps>(
  ({ props }) => html`
    <p>The ${props.stay.room()} room for ${props.stay.nights()} nights.</p>
    <p>In the name of ${props.stay.name()}. We write to ${props.stay.email()}.</p>
  `,
);
