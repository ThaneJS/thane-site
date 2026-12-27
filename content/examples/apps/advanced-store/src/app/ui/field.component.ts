import { css, defineComponent, html, type Signal } from 'thane';

interface FieldProps {
  name: string;
  label: string;
  /** The signal itself, which the field writes */
  value: Signal<string>;
  error: string | undefined;
  type?: string;
  autocomplete?: string;
  onLeave: () => void;
}

// covers: Forms: two-way binding [defineComponent]
export const Field = defineComponent<FieldProps>(({ props }) => ({
  template: html`
    <label for=${props.name}>${props.label}</label>
    <input
      id=${props.name}
      name=${props.name}
      type=${props.type ?? 'text'}
      autocomplete=${props.autocomplete}
      aria-invalid=${props.error ? 'true' : undefined}
      aria-describedby="${props.name}-error"
      bind:value=${props.value}
      @blur=${props.onLeave()}
    />
    <p id="${props.name}-error">${props.error}</p>
  `,
  styles: css`
    :host {
      display: grid;
      gap: 4px;
    }
    label {
      font-weight: 600;
    }
    input[aria-invalid] {
      border-color: var(--bad);
    }
    p {
      min-height: 1.5rem;
      color: var(--bad);
      font-size: 0.875rem;
    }
  `,
}));
