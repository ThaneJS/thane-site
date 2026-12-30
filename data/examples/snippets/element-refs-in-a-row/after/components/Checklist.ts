import { css, defineComponent, html, repeat, signal } from 'thane';

const STEPS = ['Close the valve', 'Switch off the pump', 'Log the time'];

export const Checklist = defineComponent(() => {
  const done = signal<string[]>([]);

  return {
    template: html`
      <ol>
        ${repeat(
          STEPS,
          (text) => html`
            <li class:done=${done().includes(text)}>
              ${text} <button @click=${done([...done(), text])}>Done</button>
            </li>
          `,
        )}
      </ol>
    `,
    styles: css`
      .done {
        text-decoration: line-through;
      }
    `,
  };
});
