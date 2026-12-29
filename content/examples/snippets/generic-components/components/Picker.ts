import { defineComponent, html, repeat, type Fragment } from 'thane';

export type PickerProps<T> = {
  legend: string;
  items: T[];
  /** What tells one item from another */
  id: (item: T) => string;
  label: (item: T) => string;
  chosen: T | undefined;
  onPick: (item: T) => void;
};

/** The call is generic, so each use has the type of its own items */
export const Picker: <T>(props: PickerProps<T>) => Fragment = defineComponent<PickerProps<any>>(
  ({ props }) => html`
    <fieldset>
      <legend>${props.legend}</legend>
      ${repeat(
        props.items,
        (item) => html`
          <button
            type="button"
            class=${item === props.chosen ? '' : 'quiet'}
            aria-pressed=${item === props.chosen}
            @click=${props.onPick(item)}
          >
            ${props.label(item)}
          </button>
        `,
        { key: (item) => props.id(item) },
      )}
    </fieldset>
  `,
);
