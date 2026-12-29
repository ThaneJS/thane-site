import { action, computed, defineComponent, html, repeat, when } from 'thane';
import { loadChecks, saveCheck, type Check } from '../services/Api.js';

export const Inspection = defineComponent(() => {
  const checks = computed(async () => loadChecks());

  const tick = action(async ({ id, done }: Check) => {
    checks.optimistic((list) => list.map((one) => (one.id === id ? { ...one, done: !done } : one)), { key: id });
    await saveCheck(id, !done);
  });

  return html`
    ${when(
      checks,
      (list) => html`
        <ul>
          ${repeat(
            list,
            (check) => html`
              <li>
                <button class="quiet" aria-pressed=${check.done} @click=${tick(check)}
                  >${check.done ? '✓' : '○'}</button
                >
                ${check.name}
              </li>
            `,
            { key: 'id' },
          )}
        </ul>
      `,
      { loading: html`<p>Loading the list</p>` },
    )}
    ${when(tick.error() ?? checks.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});
