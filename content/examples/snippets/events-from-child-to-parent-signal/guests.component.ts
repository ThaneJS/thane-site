import { css, defineComponent, html, signal, type Signal } from 'thane';

const Stepper = defineComponent<{ label: string; count: Signal<number> }>(({ props }) => {
  const by = (step: number) => props.count(props.count() + step);

  return {
    template: html`
      <span>${props.label}</span>
      <button class="quiet" aria-label="Fewer ${props.label}" disabled=${props.count() === 0} @click=${by(-1)}
        >−</button
      >
      <output>${props.count()}</output>
      <button class="quiet" aria-label="More ${props.label}" @click=${by(1)}>+</button>
    `,
    styles: css`
      :host {
        display: flex;
        gap: 10px;
        align-items: center;
        margin-bottom: 8px;
      }
      span {
        width: 70px;
      }
    `,
  };
});

export const Guests = defineComponent(() => {
  const adults = signal(2);
  const children = signal(1);

  return html`
    ${Stepper({ label: 'adults', count: adults })} ${Stepper({ label: 'children', count: children })}
    <p>A table for ${adults() + children()}.</p>
  `;
});
