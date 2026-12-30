import { defineComponent, html, repeat, signal } from 'thane';

const TOPPINGS = ['Capers', 'Olives', 'Rocket', 'Chilli'];

export const Toppings = defineComponent(() => {
  const chosen = signal(['Olives']);

  const toggle = (topping: string) =>
    chosen(chosen().includes(topping) ? chosen().filter((one) => one !== topping) : [...chosen(), topping]);

  return html`
    <fieldset>
      <legend>Toppings</legend>
      ${repeat(
        TOPPINGS,
        (topping) => html`
          <label>
            <input type="checkbox" checked=${chosen().includes(topping)} @change=${toggle(topping)} /> ${topping}
          </label>
        `,
      )}
    </fieldset>
    <p>Margherita with ${chosen().length === 0 ? 'nothing on it' : chosen().join(', ').toLowerCase()}</p>
  `;
});
