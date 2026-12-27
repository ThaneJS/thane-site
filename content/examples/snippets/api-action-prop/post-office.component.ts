import { action, defineComponent, html, when, type Action } from 'thane';

const SaveButton = defineComponent<{ label: string; save: Action }>(
  ({ props }) => html`
    <p><button @click=${props.save()} disabled=${props.save.pending()}>${props.label}</button></p>
    ${when(props.save.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `,
);

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

export const PostOffice = defineComponent(() => {
  const hold = action(async () => {
    await wait();
  });
  const forward = action(async () => {
    await wait();
    throw new Error('No new address is on file');
  });

  return html`
    <h3>While you are away</h3>
    ${SaveButton({ label: 'Hold my post', save: hold })} ${SaveButton({ label: 'Forward my post', save: forward })}
  `;
});
