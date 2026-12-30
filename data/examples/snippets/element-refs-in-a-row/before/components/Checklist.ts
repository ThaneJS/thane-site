import { defineComponent, html, ref, repeat } from 'thane';

const STEPS = ['Close the valve', 'Switch off the pump', 'Log the time'];

export const Checklist = defineComponent(() => {
  const step = ref<HTMLLIElement>();
  const strike = () => step.el.classList.add('done');

  return html`
    <ol>
      ${repeat(STEPS, (text) => html`<li ${step}>${text} <button @click=${strike}>Done</button></li>`)}
    </ol>
  `;
});
