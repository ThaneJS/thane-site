import { defineComponent, html, signal } from 'thane';

export const Message = defineComponent(() => {
  const kind = signal('info');
  const read = signal(false);

  return html`
    <p class:info=${kind() === 'info'} class:warning=${kind() === 'warning'} class:read=${read()}>
      Your parcel is at the depot.
    </p>
    <button @click=${read(true)}>Mark as read</button>
  `;
});
