import { definePage, html, ref, repeat, when } from 'thane';
import { navigate } from 'thane/router';
import { DELIVERY_NAMES, deliveryPrice, type Delivery } from '../models/basket.model.js';
import { count, subtotal } from '../services/basket.store.js';
import { checkoutForm } from '../services/checkout.form.js';
import { placed, placeOrder } from '../services/orders.store.js';
import { formatPrice } from '../services/price.js';
import { Field } from '../ui/field.component.js';
import { PageHeading } from '../ui/page-heading.component.js';
import { Totals } from '../ui/totals.component.js';
import styles from './checkout.page.css';

const DELIVERIES = Object.keys(DELIVERY_NAMES) as Delivery[];

export const CheckoutPage = definePage('/checkout', () => {
  const form = checkoutForm();
  const { name, email, address, postcode, message } = form.values;
  const { delivery, gift } = form;
  const element = ref<HTMLFormElement>();

  // covers: Forms: submit states [action, navigate]
  const submit = async (): Promise<void> => {
    if (!form.submit()) {
      // The errors are on the page by now: a write updates it before the next line runs
      element.el.querySelector<HTMLElement>('[aria-invalid]')?.focus();
      return;
    }
    const order = { details: form.details(), delivery: delivery(), message: gift() ? message().trim() : '' };
    // An action never rejects: its promise says whether it was saved, and its error() why not
    if (await placeOrder(order)) navigate('/orders/:number', { number: placed() });
  };

  return {
    template: html`
      ${PageHeading({ text: 'Checkout' })}
      <form ${element} novalidate @submit.prevent=${submit}>
        <div class="fields">
          ${Field({
            name: 'name',
            label: 'Name',
            value: name,
            autocomplete: 'name',
            error: form.shown('name'),
            onLeave: () => form.leave('name'),
          })}
          ${Field({
            name: 'email',
            label: 'Email',
            type: 'email',
            value: email,
            autocomplete: 'email',
            error: form.shown('email'),
            onLeave: () => form.leave('email'),
          })}
          <fieldset>
            <legend>Delivery</legend>
            ${repeat(
              DELIVERIES,
              (one) => html`
                <label class="choice">
                  <input type="radio" name="delivery" checked=${delivery() === one} @change=${delivery(one)} />
                  <span>${DELIVERY_NAMES[one]}</span>
                  <span
                    >${deliveryPrice(one, subtotal()) === 0 ? 'Free' : formatPrice(deliveryPrice(one, subtotal()))}</span
                  >
                </label>
              `,
              { key: (one) => one },
            )}
          </fieldset>
          ${when(
            delivery() !== 'collect',
            html`
              ${Field({
                name: 'address',
                label: 'Address',
                value: address,
                autocomplete: 'street-address',
                error: form.shown('address'),
                onLeave: () => form.leave('address'),
              })}
              ${Field({
                name: 'postcode',
                label: 'Postcode',
                value: postcode,
                autocomplete: 'postal-code',
                error: form.shown('postcode'),
                onLeave: () => form.leave('postcode'),
              })}
            `,
          )}
          <label class="choice"><input type="checkbox" bind:checked=${gift} /> It is a present: add a card</label>
          ${when(
            gift(),
            html`
              <div class="card">
                <label for="message">Message on the card</label>
                <textarea
                  id="message"
                  rows="3"
                  aria-invalid=${form.shown('message') ? 'true' : undefined}
                  aria-describedby="message-error"
                  bind:value=${message}
                  @input=${form.leave('message')}
                ></textarea>
                <p id="message-error" class="error">${form.shown('message')}</p>
              </div>
            `,
          )}
        </div>
        <section aria-label="Total">
          ${Totals({ count: count(), subtotal: subtotal(), delivery: deliveryPrice(delivery(), subtotal()) })}
          <button disabled=${placeOrder.pending()}
            >${placeOrder.pending() ? 'Placing the order…' : 'Place the order'}</button
          >
          ${when(
            placeOrder.error(),
            (error) => html`<p class="error" role="alert">${error.message}. Nothing was ordered: try again.</p>`,
          )}
        </section>
      </form>
    `,
    styles,
  };
});
