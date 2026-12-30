import { css, defineComponent, html } from 'thane';

const TeaCard = defineComponent<{ name: string; note: string }>(({ props }) => ({
  template: html`
    <strong>${props.name}</strong>
    <div>${props.note}</div>
  `,
  styles: css`
    :host {
      display: block;
      padding: 12px 16px;
      border: 1px solid var(--line);
      border-radius: 6px;

      &:hover {
        border-color: var(--accent-text);
      }
    }
  `,
}));

export const TeaShelf = defineComponent(() => ({
  template: html`
    <div class="shelf">
      ${TeaCard({ name: 'Assam', note: 'Malty, four minutes' })}
      ${TeaCard({ name: 'Sencha', note: 'Green, two minutes' })}
    </div>
  `,
  styles: css`
    .shelf {
      display: flex;
      flex-wrap: wrap;
    }
    tea-card {
      margin: 0 12px 12px 0;
    }
  `,
}));
