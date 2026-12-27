import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import styles from './example-picker.component.css';
import { loadExamples } from './project.service.js';

const APPS = [
  { id: 'basic-store', title: 'The basic store', text: 'A small shop with a basket and three routes' },
  { id: 'advanced-store', title: 'The advanced store', text: 'The same shop with everything Thane can do' },
];

/** The example apps, and every example of the docs, by a word in its title */
export const ExamplePicker = defineComponent<{ open: string }>(({ props }) => {
  const examples = computed(async (signal) => loadExamples(signal));
  const filter = signal('');
  const shown = computed(() => {
    const words = filter().toLowerCase().split(/\s+/).filter(Boolean);
    return (examples() ?? []).filter(({ id, title, group }) => {
      const text = `${id} ${title} ${group}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  });
  const first = computed(() => shown().slice(0, 80));

  return {
    template: html`
      <h2>Apps</h2>
      <ul>
        ${repeat(
          APPS,
          (app) => html`
            <li>
              <a href="/playground?app=${app.id}" aria-current=${props.open === `app:${app.id}` ? 'true' : null}
                >${app.title}<small>${app.text}</small></a
              >
            </li>
          `,
          { key: 'id' },
        )}
      </ul>
      <h2>Examples of the docs</h2>
      <div class="filter">
        <input
          type="search"
          bind:value=${filter}
          aria-label="Filter the examples"
          placeholder="Filter: keys, form, timer"
        />
      </div>
      ${when(
        examples,
        html`
          <ul>
            ${repeat(
              first(),
              (one) => html`
                <li>
                  <a
                    href="/playground?example=${one.id}"
                    aria-current=${props.open === `example:${one.id}` ? 'true' : null}
                    >${one.title}<small>${one.group}</small></a
                  >
                </li>
              `,
              { key: 'id', empty: html`<li class="none">No example has these words.</li>` },
            )}
          </ul>
        `,
        {
          loading: html`<p class="none">Loading the list.</p>`,
          failed: html`<p class="none">The list could not be loaded: ${examples.error()?.message}</p>`,
        },
      )}
      ${when(
        shown().length > first().length,
        html`<p class="none">And ${shown().length - first().length} others: filter to see them.</p>`,
      )}
    `,
    styles,
  };
});
