import { computed, defineComponent, html, linked, signal } from 'thane';

export const Contact = defineComponent(() => {
  const saved = signal({ name: 'Priya Nair', phone: '0113 496 0142' });
  const name = linked(() => saved().name);
  const phone = linked(() => saved().phone);
  const changed = computed(() => name() !== saved().name || phone() !== saved().phone);

  const save = () => saved({ name: name(), phone: phone() });
  const cancel = () => {
    name(saved().name);
    phone(saved().phone);
  };

  return html`
    <form @submit.prevent=${save}>
      <label>Name <input bind:value=${name} /></label>
      <label>Phone <input type="tel" bind:value=${phone} /></label>
      <p>
        <button disabled=${!changed()}>Save</button>
        <button type="button" class="quiet" disabled=${!changed()} @click=${cancel}>Cancel</button>
      </p>
    </form>
    <p>Saved: ${saved().name}, ${saved().phone}</p>
  `;
});
