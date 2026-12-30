import { defineComponent, html, repeat } from 'thane';

/** Shows what the head of the document holds for a link preview */
export const PreviewTags = defineComponent(() => {
  const tags = [...document.head.querySelectorAll<HTMLMetaElement>('meta[property^="og:"], meta[name^="twitter:"]')]
    .map((tag) => ({ name: tag.getAttribute('property') ?? tag.name, content: tag.content }))
    .filter(({ name }) => /title|image$|alt|card/.test(name));

  return html`
    <table>
      <thead
        ><tr><th>Tag in the head</th><th>Content</th></tr></thead
      >
      <tbody>
        ${repeat(
          tags,
          (tag) =>
            html`<tr
              ><td><code>${tag.name}</code></td
              ><td>${tag.content}</td></tr
            >`,
          { key: 'name' },
        )}
      </tbody>
    </table>
  `;
});
