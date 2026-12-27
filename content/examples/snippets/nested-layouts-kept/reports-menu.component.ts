import { computed, css, defineComponent, html, repeat, signal } from 'thane';
import { href } from 'thane/router';

const months = ['January', 'February', 'March', 'April', 'May', 'June'];

export const ReportsMenu = defineComponent(() => {
  const text = signal('');
  const found = computed(() => months.filter((month) => month.toLowerCase().includes(text().toLowerCase())));

  return {
    template: html`
      <label for="month">Find a month</label>
      <input id="month" type="search" bind:value=${text} />
      <ul>
        ${repeat(found(), (month) => html`<li><a href=${href('/reports/:month', { month })}>${month}</a></li>`, {
          key: (month) => month,
          empty: html`<li>No such month</li>`,
        })}
      </ul>
    `,
    styles: css`
      input {
        width: 100%;
        margin-bottom: 8px;
      }
    `,
  };
});
