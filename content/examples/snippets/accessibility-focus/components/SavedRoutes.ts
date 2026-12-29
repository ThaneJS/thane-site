import { defineComponent, html, ref, repeat, signal } from 'thane';

export const SavedRoutes = defineComponent(() => {
  const saved = signal(['Home to work', 'Work to nursery', 'Home to the lake']);
  const heading = ref<HTMLHeadingElement>();

  const remove = (route: string) => {
    saved(saved().filter((one) => one !== route));
    heading.el.focus(); // the button that had the focus is gone
  };

  return html`
    <h3 ${heading} tabindex="-1">Saved routes, ${saved().length}</h3>
    <ul>
      ${repeat(
        saved(),
        (route) => html`<li>${route} <button aria-label="Remove ${route}" @click=${remove(route)}>Remove</button></li>`,
        { key: (route) => route, empty: html`<li>None saved.</li>` },
      )}
    </ul>
  `;
});
