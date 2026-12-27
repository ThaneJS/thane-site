import { computed, defineComponent, html, signal } from 'thane';

const Progress = defineComponent<{ title: string; page: number; pages: number }>(({ props }) => {
  const percent = computed(() => Math.round((props.page / props.pages) * 100));

  return html`
    <h3>${props.title}</h3>
    <progress aria-label="Read" max=${props.pages} value=${props.page}></progress>
    <p>Page ${props.page} of ${props.pages}, ${percent()}% read.</p>
  `;
});

export const Reading = defineComponent(() => {
  const page = signal(84);

  return html`
    ${Progress({ title: 'The Left Hand of Darkness', page: page(), pages: 304 })}
    <button @click=${page(Math.min(page() + 20, 304))}>Read 20 pages</button>
  `;
});
