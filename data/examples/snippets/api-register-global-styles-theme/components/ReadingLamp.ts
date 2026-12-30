import { defineComponent, effect, html, signal } from 'thane';

export const ReadingLamp = defineComponent(() => {
  const night = signal(false);
  effect(() => {
    document.documentElement.dataset['theme'] = night() ? 'night' : 'day';
  });

  return html`
    <h1>Chapter four</h1>
    <p>The ferry had stopped running an hour ago, and nobody had told the dog.</p>
    <button aria-pressed=${night()} @click=${night(!night())}>Night colours</button>
  `;
});
