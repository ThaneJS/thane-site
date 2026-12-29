import { defineComponent, html, ref, repeat, signal } from 'thane';

type Loan = { id: number; title: string };

export const Loans = defineComponent(() => {
  const loans = signal<Loan[]>([
    { id: 1, title: 'Middlemarch' },
    { id: 2, title: 'Disgrace' },
    { id: 3, title: 'The Left Hand of Darkness' },
  ]);
  const heading = ref<HTMLHeadingElement>();

  const giveBack = (loan: Loan, pressed: EventTarget | null) => {
    // Look for the next button while the row is still there
    const row = (pressed as HTMLElement).closest('li');
    const next = (row?.nextElementSibling ?? row?.previousElementSibling)?.querySelector('button');
    loans(loans().filter((one) => one !== loan));
    (next ?? heading.el).focus();
  };

  return html`
    <h2 ${heading} tabindex="-1">Borrowed books: ${loans().length}</h2>
    <ul>
      ${repeat(
        loans(),
        (loan) => html`
          <li>
            ${loan.title}
            <button class="quiet" aria-label="Return ${loan.title}" @click=${(e) => giveBack(loan, e.target)}>
              Return
            </button>
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
  `;
});
