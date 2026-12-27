import { computed, defineComponent, html, linked } from 'thane';

type QuantityFieldProps = {
  label: string;
  quantity: number;
  onChange: (quantity: number) => void;
};

export const QuantityField = defineComponent<QuantityFieldProps>(({ props }) => {
  const typed = linked(() => String(props.quantity));
  const valid = computed(() => /^[1-9]\d?$/.test(typed()));
  const save = () => {
    if (valid()) props.onChange(Number(typed()));
  };

  return html`
    <label>
      ${props.label} <input inputmode="numeric" bind:value=${typed} aria-invalid=${!valid()} @change=${save} />
    </label>
    <span role="status">${valid() ? '' : 'A number from 1 to 99'}</span>
  `;
});
