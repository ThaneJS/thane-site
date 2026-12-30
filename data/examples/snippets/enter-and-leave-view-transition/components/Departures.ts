import { css, defineComponent, html, repeat, signal } from 'thane';

const trains = [
  { id: 'a', time: '7:42', to: 'Simon’s Town', line: 'South' },
  { id: 'b', time: '7:58', to: 'Bellville', line: 'North' },
  { id: 'c', time: '8:10', to: 'Muizenberg', line: 'South' },
  { id: 'd', time: '8:15', to: 'Wellington', line: 'North' },
];

/** The page changes in the function, and the browser animates from how it was to how it is */
const animated = (change: () => void) => {
  if (document.startViewTransition) document.startViewTransition(change);
  else change();
};

export const Departures = defineComponent(() => {
  const line = signal('All');

  return {
    template: html`
      <div role="group" aria-label="Line">
        ${repeat(
          ['All', 'North', 'South'],
          (name) => html`
            <button class="quiet" aria-pressed=${line() === name} @click=${animated(() => line(name))}>${name}</button>
          `,
          { key: (name) => name },
        )}
      </div>
      <ul>
        ${repeat(
          trains.filter((train) => line() === 'All' || train.line === line()),
          (train) => html`<li style="view-transition-name: train-${train.id}"><b>${train.time}</b> ${train.to}</li>`,
          { key: 'id' },
        )}
      </ul>
    `,
    styles: css`
      ul {
        margin-top: 16px;
        padding: 0;
        list-style: none;
      }
      li {
        padding: 6px 0;
      }
      [aria-pressed='true'] {
        border-color: var(--accent-text);
        color: var(--accent-text);
      }
    `,
  };
});
