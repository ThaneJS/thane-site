import { action, defineComponent, html, signal, when } from 'thane';
import { sendReply } from '../services/Api.js';

export const Invitation = defineComponent(() => {
  const status = signal('Dinner on Friday, 19:30');
  const reply = action(async () => {
    await sendReply();
  });

  const accept = action(async () => {
    try {
      await reply();
      status('Thank you, see you on Friday');
    } catch {
      status('Your reply was not sent');
    }
  });

  return html`
    <p role="status">${status()}</p>
    <button @click=${accept()} disabled=${accept.pending()}>I will be there</button>
    ${when(reply.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});
