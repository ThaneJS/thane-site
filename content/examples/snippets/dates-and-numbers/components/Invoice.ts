import { computed, defineComponent, html, repeat, signal } from 'thane';

const places = [
  { tag: 'en-GB', name: 'British English' },
  { tag: 'en-US', name: 'American English' },
  { tag: 'de-DE', name: 'German' },
  { tag: 'ar-EG', name: 'Egyptian Arabic' },
];
const invoice = { due: '2027-01-15T09:00:00Z', pence: 1234550, kilograms: 1250.5 };

export const Invoice = defineComponent(() => {
  const locale = signal('en-GB');
  // Made again when the locale changes, and not at each use: a formatter is dear to make
  const format = computed(() => ({
    date: new Intl.DateTimeFormat(locale(), { dateStyle: 'long', timeZone: 'Europe/London' }),
    money: new Intl.NumberFormat(locale(), { style: 'currency', currency: 'GBP' }),
    weight: new Intl.NumberFormat(locale(), { style: 'unit', unit: 'kilogram' }),
  }));

  return html`
    <label>
      Show it in
      <select bind:value=${locale}>
        ${repeat(places, (place) => html`<option value=${place.tag}>${place.name}</option>`, { key: 'tag' })}
      </select>
    </label>
    <table>
      <tbody>
        <tr>
          <th scope="row">Due</th>
          <td><time datetime=${invoice.due}>${format().date.format(new Date(invoice.due))}</time></td>
        </tr>
        <tr>
          <th scope="row">Weight</th>
          <td>${format().weight.format(invoice.kilograms)}</td>
        </tr>
        <tr>
          <th scope="row">Total</th>
          <td>${format().money.format(invoice.pence / 100)}</td>
        </tr>
      </tbody>
    </table>
  `;
});
