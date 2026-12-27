import { css, defineComponent, html, signal } from 'thane';

const Plant = defineComponent<{ name: string; every: number }>(({ props }) => {
  const watered = signal(0);

  return {
    template: html`
      <h3>${props.name}</h3>
      <p>Every ${props.every} days. Watered ${watered()} times.</p>
      <button @click=${watered(watered() + 1)}>Water it</button>
    `,
    styles: css`
      :host {
        display: block;
        margin-bottom: 12px;
        padding: 12px;
        border: 1px solid var(--line);
        border-radius: 6px;
      }
    `,
  };
});

export const WindowSill = defineComponent(
  () => html`${Plant({ name: 'Basil', every: 2 })} ${Plant({ name: 'Aloe', every: 14 })}`,
);
