import { computed, defineComponent, html, signal, when } from 'thane';

export const Postcode = defineComponent(() => {
  const postcode = signal('');
  const asked = signal(false);
  const problem = computed(() => {
    if (postcode().trim() === '') return 'Enter your postcode.';
    return /^\d{5}$/.test(postcode().trim()) ? '' : 'A postcode has five digits, such as 10115.';
  });
  const shown = computed(() => (asked() ? problem() : ''));

  return html`
    <form novalidate @submit.prevent=${asked(true)}>
      <label for="postcode">Postcode</label>
      <input
        id="postcode"
        inputmode="numeric"
        autocomplete="postal-code"
        aria-invalid=${shown() !== ''}
        aria-describedby=${shown() === '' ? 'postcode-hint' : 'postcode-problem'}
        bind:value=${postcode}
      />
      <p id="postcode-hint">Five digits, for Germany.</p>
      <button>Find a branch</button>
    </form>
    ${when(shown(), html`<p id="postcode-problem" role="alert">${shown()}</p>`)}
  `;
});
