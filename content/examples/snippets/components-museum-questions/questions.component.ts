import { defineComponent, html, signal, when } from 'thane';

const Question = defineComponent<{ title: string; answer: string }>(({ props }) => {
  const open = signal(false);

  return html`
    <p>
      <button class="quiet" aria-expanded=${open()} @click=${open(!open())}>${props.title}</button>
    </p>
    ${when(open(), html`<p>${props.answer}</p>`)}
  `;
});

export const Questions = defineComponent(
  () => html`
    <h2>Before you visit</h2>
    ${Question({ title: 'Can I bring a pushchair?', answer: 'Yes. There is a lift to every floor.' })}
    ${Question({ title: 'Is there a cloakroom?', answer: 'Yes, by the main entrance. It is free.' })}
    ${Question({ title: 'May I take photographs?', answer: 'Yes, without a flash.' })}
  `,
);
