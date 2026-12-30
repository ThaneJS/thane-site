import { css, defineComponent, html, type Signal } from 'thane';

type FieldProps = {
  id: string;
  label: string;
  value: Signal<string>;
  /** What is wrong, or an empty text */
  problem: string;
  type?: string;
  autocomplete?: string;
  onLeave: () => void;
};

export const Field = defineComponent<FieldProps>(({ props }) => ({
  template: html`
    <label for=${props.id}>${props.label}</label>
    <input
      id=${props.id}
      type=${props.type ?? 'text'}
      autocomplete=${props.autocomplete}
      aria-invalid=${props.problem !== ''}
      aria-describedby="${props.id}-problem"
      bind:value=${props.value}
      @blur=${props.onLeave()}
    />
    <p id="${props.id}-problem">${props.problem}</p>
  `,
  styles: css`
    :host {
      display: grid;
      grid-template-columns: 90px 1fr;
      align-items: center;
      max-width: 460px;
    }
    label {
      margin: 0;
    }
    p {
      grid-column: 2;
      min-height: 1.5em;
      margin: 0 0 6px;
      color: var(--bad);
      font-size: 0.9rem;
    }
    [aria-invalid='true'] {
      border-color: var(--bad);
    }
  `,
}));
