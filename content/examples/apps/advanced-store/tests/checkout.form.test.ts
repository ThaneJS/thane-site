import { beforeEach, expect, test } from 'bun:test';
import { checkoutForm } from '../src/app/services/checkout.form.js';
import { details } from '../src/app/services/preferences.store.js';

const NOBODY = { name: '', email: '', address: '', postcode: '' };
const ADA = { name: 'Ada Byron', email: 'ada@example.com', address: '1 Shore', postcode: 'EH6 7JW' };
beforeEach(() => details(NOBODY));

test('an error shows from when its field is left, and goes as the field is put right', () => {
  const form = checkoutForm();
  form.values.email('ada@example');
  expect(form.shown('email')).toBeUndefined();
  form.leave('email');
  expect(form.shown('email')).toBe('An email address looks like name@example.com');
  form.values.email('ada@example.com');
  expect(form.shown('email')).toBeUndefined();
});

test('submit() shows every error, and says whether the form can go', () => {
  const form = checkoutForm();
  expect(form.submit()).toBe(false);
  expect(form.shown('name')).toBe('Enter your name');
  expect(form.shown('postcode')).toBe('Enter the postcode');
  for (const [name, value] of Object.entries(ADA)) form.values[name as keyof typeof ADA](value);
  expect(form.submit()).toBe(true);
});

test('asks for what the order needs, and for no more', () => {
  const form = checkoutForm();
  form.values.name('Ada');
  form.values.email('ada@example.com');
  form.delivery('collect');
  expect(form.errors()).toEqual({});
  form.values.message('x'.repeat(121));
  expect(form.errors()).toEqual({});
  form.gift(true);
  expect(form.errors()).toEqual({ message: '121 characters: 120 fit on the card' });
});

test('starts from the details that were saved, and follows them until a field is written', () => {
  details(ADA);
  const form = checkoutForm();
  form.values.name('Grace');
  form.values.postcode(' eh1 1aa ');
  expect(form.details()).toEqual({ ...ADA, name: 'Grace', postcode: 'EH1 1AA' });
  details({ ...ADA, address: '2 Shore' });
  expect(form.values.address()).toBe('2 Shore');
});
