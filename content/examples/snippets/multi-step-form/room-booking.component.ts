import { action, css, defineComponent, html, ref, repeat, signal, when } from 'thane';
import { bookStay, createStay } from './stay.js';
import { GuestStep, ReviewStep, RoomStep } from './steps.component.js';

const titles = ['Your room', 'About you', 'Is this right?'];

export const RoomBooking = defineComponent(() => {
  const stay = createStay();
  const step = signal(0);
  const heading = ref<HTMLHeadingElement>();
  const booked = signal('');

  const go = (to: number) => {
    step(to);
    heading.el.focus();
  };
  const book = action(async () => {
    const { room, nights, name, email } = stay;
    booked(await bookStay({ room: room(), nights: nights(), name: name(), email: email() }));
    heading.el.focus();
  });
  const submit = () => {
    if (step() < titles.length - 1) go(step() + 1);
    else if (!book.pending()) book();
  };

  return {
    template: html`
      <ol>
        ${repeat(
          titles,
          (title, index) => html`<li aria-current=${index === step() ? 'step' : undefined}>${title}</li>`,
        )}
      </ol>
      <h2 tabindex="-1" ${heading}>${booked() ? `Booked: ${booked()}` : titles[step()]}</h2>
      ${when(
        booked(),
        html`<p>We have sent you the details.</p>`,
        html`
          <form @submit.prevent=${submit}>
            ${when(step() === 0, RoomStep({ stay }), when(step() === 1, GuestStep({ stay }), ReviewStep({ stay })))}
            <div>
              <button type="button" class="quiet" disabled=${step() === 0} @click=${go(step() - 1)}>Back</button>
              <button>${step() < titles.length - 1 ? 'Next' : book.pending() ? 'Booking…' : 'Book the room'}</button>
            </div>
          </form>
        `,
      )}
      ${when(book.error(), (error) => html`<p role="alert">Not booked: ${error.message}</p>`)}
    `,
    styles: css`
      ol {
        display: flex;
        gap: 32px;
        color: var(--quiet);
      }
      [aria-current] {
        color: var(--ink);
        font-weight: 700;
      }
      div {
        display: flex;
        gap: 8px;
      }
    `,
  };
});
