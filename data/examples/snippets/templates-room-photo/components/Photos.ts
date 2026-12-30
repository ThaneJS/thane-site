import { css, defineComponent, html, repeat, signal } from 'thane';

const views = [
  { name: 'The garden room', sky: '#9ad0f5', ground: '#4f8a4c' },
  { name: 'The attic', sky: '#f3c77a', ground: '#8a5a44' },
  { name: 'The boat house', sky: '#7c9bff', ground: '#1d4d6b' },
];

export const Photos = defineComponent(() => {
  const at = signal(0);

  return {
    template: html`
      <svg viewBox="0 0 160 80" role="img" aria-label=${views[at()]?.name}>
        <rect width="160" height="80" fill=${views[at()]?.sky} />
        <path d="M0 60 L50 35 L90 55 L130 30 L160 50 V80 H0 Z" fill=${views[at()]?.ground} />
      </svg>
      <p>
        <button disabled=${at() === 0} @click=${at(at() - 1)}>Previous</button>
        <button disabled=${at() === views.length - 1} @click=${at(at() + 1)}>Next</button>
      </p>
      <ol>
        ${repeat(views, (view, index) => html`<li aria-current=${index === at() ? 'true' : null}>${view.name}</li>`)}
      </ol>
    `,
    styles: css`
      svg {
        width: 200px;
        border-radius: 8px;
      }
      p {
        display: flex;
        gap: 8px;
      }
      [aria-current] {
        color: var(--accent-text);
        font-weight: 600;
      }
    `,
  };
});
