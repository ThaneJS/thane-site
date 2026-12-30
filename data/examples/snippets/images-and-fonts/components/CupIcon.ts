import { defineComponent, html } from 'thane';

/** An icon in the colour and at the size of the text beside it. It says nothing: the text does. */
export const CupIcon = defineComponent(
  () => html`
    <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true" fill="none" stroke="currentColor">
      <path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 9h2a2.5 2.5 0 0 1 0 5h-2M8 2v3M12 2v3" stroke-width="1.8" />
    </svg>
  `,
);
