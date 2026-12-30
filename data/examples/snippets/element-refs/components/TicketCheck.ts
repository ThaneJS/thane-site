import { defineComponent, html, ref, signal } from 'thane';

export const TicketCheck = defineComponent(() => {
  const code = signal('');
  const last = signal('');
  const field = ref<HTMLInputElement>();

  const check = () => {
    last(code());
    code('');
    field.el.focus();
  };

  return html`
    <form @submit.prevent=${check}>
      <label for="code">Ticket number</label>
      <input id="code" ${field} required bind:value=${code} /> <button>Check</button>
    </form>
    <p role="status">${last() === '' ? 'No ticket checked yet.' : `${last()} is valid today.`}</p>
  `;
});
