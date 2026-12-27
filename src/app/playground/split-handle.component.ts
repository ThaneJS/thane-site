import { defineComponent, html, signal, type Signal } from 'thane';
import styles from './split-handle.component.css';

interface SplitHandleProps {
  label: string;
  /** What is dragged: `x` changes a width, `y` a height */
  direction: 'x' | 'y';
  size: Signal<number>;
  min: number;
  max: number;
  /** How much of the size a pixel is */
  scale: () => number;
}

/** The line between two panels, which is dragged, or moved with the arrow keys */
export const SplitHandle = defineComponent<SplitHandleProps>(({ props }) => {
  const held = signal(false);
  let from = 0;
  let before = 0;

  const set = (size: number) => props.size(Math.round(Math.min(props.max, Math.max(props.min, size)) * 10) / 10);
  const along = (event: PointerEvent) => (props.direction === 'x' ? event.clientX : event.clientY);
  const start = (event: PointerEvent) => {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    from = along(event);
    before = props.size();
    held(true);
  };
  const move = (event: PointerEvent) => {
    if (held()) set(before + (along(event) - from) * props.scale());
  };
  const step = (event: KeyboardEvent) => {
    const by = { ArrowLeft: -16, ArrowUp: -16, ArrowRight: 16, ArrowDown: 16 }[event.key];
    if (by === undefined) return;
    event.preventDefault();
    set(props.size() + by * props.scale());
  };

  return {
    template: html`
      <div
        role="separator"
        tabindex="0"
        class:y=${props.direction === 'y'}
        class:held=${held()}
        aria-label=${props.label}
        aria-orientation=${props.direction === 'x' ? 'vertical' : 'horizontal'}
        aria-valuenow=${props.size()}
        aria-valuemin=${props.min}
        aria-valuemax=${props.max}
        @pointerdown=${start}
        @pointermove=${move}
        @pointerup=${held(false)}
        @pointercancel=${held(false)}
        @keydown=${step}
      ></div>
    `,
    styles,
  };
});
