import { defineComponent, html, signal, when } from 'thane';

export const Fold = defineComponent(() => {
  const open = signal(true);

  return html`
    <button aria-expanded=${open()} @click=${open(!open())}>${open() ? 'Fold' : 'Unfold'}</button>
    ${when(
      open(),
      html`<p
        ><label>In a when() <input /></label
      ></p>`,
    )}
    <p hidden=${!open()}
      ><label>In a hidden element <input /></label
    ></p>
  `;
});
