import { computed, linked, signal } from 'thane';
import type { Delivery, Details } from '../models/basket.model.js';
import { details } from './preferences.store.js';

export type Field = keyof Details | 'message';

const check = (field: Field, value: string): string | undefined => {
  const text = value.trim();
  if (field === 'message') return text.length > 120 ? `${text.length} characters: 120 fit on the card` : undefined;
  if (!text)
    return {
      name: 'Enter your name',
      email: 'Enter your email address',
      address: 'Enter the address',
      postcode: 'Enter the postcode',
    }[field];
  if (field === 'email' && !/^\S+@\S+\.\S+$/.test(text)) return 'An email address looks like name@example.com';
  if (field === 'postcode' && !/^[a-z]{1,2}\d[a-z\d]? ?\d[a-z]{2}$/i.test(text)) return 'A postcode looks like EH6 7JW';
  return undefined;
};

/**
 * The state of the checkout form, without a page: the test makes one as the page does. Thane has no form library. The
 * pattern is a signal for each field, a computed for what is wrong, and a signal for the fields that were left.
 */
export const checkoutForm = () => {
  // Each field starts from what was saved the last time, and is then the visitor's to change. A linked signal is that:
  // a computed could not be written, and a signal would not follow when another tab saves other details
  // covers: Fine control: state linked to other state [linked]
  const values = {
    name: linked(() => details().name),
    email: linked(() => details().email),
    address: linked(() => details().address),
    postcode: linked(() => details().postcode),
    message: signal(''),
  };
  const delivery = signal<Delivery>('standard');
  const gift = signal(false);
  /** The fields that have been left once. An error shows from then on, and not while the first word is typed */
  const left = signal<Field[]>([]);

  const used = (field: Field): boolean =>
    field === 'message' ? gift() : delivery() !== 'collect' || (field !== 'address' && field !== 'postcode');
  // covers: Forms: validation as you type and on submit [computed]
  const errors = computed(() => {
    const found: Partial<Record<Field, string>> = {};
    for (const field of Object.keys(values) as Field[]) {
      const error = used(field) ? check(field, values[field]()) : undefined;
      if (error) found[field] = error;
    }
    return found;
  });

  return {
    values,
    delivery,
    gift,
    errors,
    leave: (field: Field): void => {
      if (!left().includes(field)) left([...left(), field]);
    },
    /** What to show beside a field */
    shown: (field: Field): string | undefined => (left().includes(field) ? errors()[field] : undefined),
    /** Shows every error there is, and says whether the form can be sent */
    submit: (): boolean => {
      left(Object.keys(values) as Field[]);
      return Object.keys(errors()).length === 0;
    },
    details: (): Details => ({
      name: values.name().trim(),
      email: values.email().trim(),
      address: values.address().trim(),
      postcode: values.postcode().trim().toUpperCase(),
    }),
  };
};
