import { action, computed, defineComponent, html, ref, signal, when } from 'thane';
import { saveBooking } from './api.js';
import { Field } from './field.component.js';

type Name = 'name' | 'email' | 'guests';

export const BookingForm = defineComponent(() => {
  const form = ref<HTMLFormElement>();
  const name = signal('');
  const email = signal('');
  const guests = signal('2');

  const problems = computed<Record<Name, string>>(() => ({
    name: name().trim() ? '' : 'Whose name is the booking in?',
    email: /^\S+@\S+\.\S+$/.test(email()) ? '' : 'We need an address like ada@example.com.',
    guests: Number.isInteger(Number(guests())) && Number(guests()) > 0 ? '' : 'Write a whole number, one or more.',
  }));
  const visited = signal<Name[]>([]);
  const visit = (...names: Name[]) => visited([...new Set([...visited(), ...names])]);
  const shown = (field: Name) => (visited().includes(field) ? problems()[field] : '');

  const booked = signal('');
  const book = action(async () => {
    await saveBooking({ name: name().trim(), email: email(), guests: Number(guests()) });
    booked(name().trim());
  });
  const submit = () => {
    visit('name', 'email', 'guests');
    const wrong = form.el.querySelector<HTMLInputElement>('[aria-invalid="true"]');
    if (wrong) wrong.focus();
    else if (!book.pending()) book();
  };

  return html`
    <form novalidate ${form} @submit.prevent=${submit}>
      ${Field({
        id: 'name',
        label: 'Name',
        autocomplete: 'name',
        value: name,
        problem: shown('name'),
        onLeave: () => visit('name'),
      })}
      ${Field({
        id: 'email',
        label: 'Email',
        type: 'email',
        autocomplete: 'email',
        value: email,
        problem: shown('email'),
        onLeave: () => visit('email'),
      })}
      ${Field({
        id: 'guests',
        label: 'Guests',
        value: guests,
        problem: shown('guests'),
        onLeave: () => visit('guests'),
      })}
      <button>${book.pending() ? 'Booking…' : 'Book a table'}</button>
    </form>
    ${when(book.error(), (error) => html`<p role="alert">Not booked. ${error.message}.</p>`)}
    <p role="status">${booked() && !book.error() ? `See you soon, ${booked()}.` : ''}</p>
  `;
});
