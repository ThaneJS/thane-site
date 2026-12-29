import { computed, defineComponent, html, signal, when } from 'thane';

/** The address when it is one of the web, and nothing otherwise */
const webAddress = (typed: string): string | undefined => {
  if (!URL.canParse(typed)) return undefined;
  const { protocol, href } = new URL(typed);
  return protocol === 'https:' || protocol === 'http:' ? href : undefined;
};

export const WebsiteLink = defineComponent(() => {
  const typed = signal('javascript:alert(1)');
  const address = computed(() => webAddress(typed()));

  return html`
    <p>
      <label for="website">Your website</label>
      <input id="website" bind:value=${typed} />
    </p>
    ${when(address(), (href) => html`<p><a href=${href}>Visit ${href}</a></p>`, html`<p>That is no web address.</p>`)}
    <button class="quiet" @click=${typed('https://example.com/teas')}>Try a real one</button>
  `;
});
