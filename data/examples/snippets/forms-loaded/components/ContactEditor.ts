import { computed, defineComponent, html, linked, signal } from 'thane';

const contacts = [
  { name: 'Lena Fischer', phone: '030 555 0142' },
  { name: 'Mateo Ruiz', phone: '091 555 0178' },
];

export const ContactEditor = defineComponent(() => {
  const at = signal(0);
  const contact = computed(() => contacts[at()]!);
  const phone = linked(() => contact().phone);

  return html`
    <p>
      <button class="quiet" @click=${at(at() === 0 ? 1 : 0)}>Next contact</button>
    </p>
    <h3>${contact().name}</h3>
    <p><label for="phone">Phone</label> <input id="phone" type="tel" bind:value=${phone} /></p>
    <p>${phone() === contact().phone ? 'Nothing to save.' : `Changed from ${contact().phone}`}</p>
  `;
});
