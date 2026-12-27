import { defineComponent, html, signal, when } from 'thane';

const Question = defineComponent<{ id: string; question: string; answer: string }>(({ props }) => {
  const open = signal(false);

  return html`
    <h3>
      <button class="quiet" aria-expanded=${open()} aria-controls=${props.id} @click=${open(!open())}>
        ${props.question}
      </button>
    </h3>
    <div id=${props.id}>${when(open(), html`<p>${props.answer}</p>`)}</div>
  `;
});

export const Faq = defineComponent(
  () => html`
    ${Question({ id: 'faq-dogs', question: 'May my dog come along?', answer: 'Yes, on a lead, and not in the café.' })}
    ${Question({ id: 'faq-prams', question: 'Is there a lift?', answer: 'One, beside the ticket desk.' })}
  `,
);
