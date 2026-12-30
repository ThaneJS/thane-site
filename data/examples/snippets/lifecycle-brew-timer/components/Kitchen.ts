import { defineComponent, html, onCleanup, repeat, signal, when } from 'thane';

const BrewTimer = defineComponent<{ note: (line: string) => void }>(({ props }) => {
  const seconds = signal(0);
  props.note('Setup ran');

  return {
    template: html`<p>Brewing for ${seconds()} s</p>`,
    onMount: () => {
      const id = setInterval(() => seconds(seconds() + 1), 1000);
      props.note('onMount: the clock is running');
      onCleanup(() => {
        clearInterval(id);
        props.note(`onCleanup: stopped after ${seconds()} s`);
      });
    },
  };
});

export const Kitchen = defineComponent(() => {
  const brewing = signal(false);
  const notes = signal<string[]>([]);

  return html`
    <p><button @click=${brewing(!brewing())}>${brewing() ? 'Pour the tea' : 'Start brewing'}</button></p>
    ${when(brewing(), BrewTimer({ note: (line) => notes([...notes(), line]) }))}
    <ol>
      ${repeat(notes(), (line) => html`<li>${line}</li>`)}
    </ol>
  `;
});
