import { css, defineComponent, html, signal } from 'thane';

export const NameBadge = defineComponent(() => {
  const name = signal('Ada Lovelace');
  const speaking = signal(false);

  return {
    template: html`
      <label for="name">Name on the badge</label>
      <input id="name" bind:value=${name} />
      <p>
        <label><input type="checkbox" bind:checked=${speaking} /> Gives a talk</label>
      </p>
      <p class="badge" class:speaker=${speaking()}>${name().trim() || 'No name yet'}</p>
    `,
    styles: css`
      .badge {
        display: inline-block;
        padding: 8px 20px;
        border: 1px solid var(--line);
        border-radius: 6px;
        font-weight: 600;
      }
      .speaker {
        border-color: var(--accent-text);
        color: var(--accent-text);
      }
    `,
  };
});
