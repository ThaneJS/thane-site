import { computed, defineComponent, html, onCleanup, signal } from 'thane';

const ago = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' });

/** "now", "12 seconds ago", "3 minutes ago", "2 hours ago" */
const since = (from: number, to: number) => {
  const seconds = Math.round((from - to) / 1000);
  if (seconds > -60) return ago.format(seconds, 'second');
  if (seconds > -3600) return ago.format(Math.round(seconds / 60), 'minute');
  return ago.format(Math.round(seconds / 3600), 'hour');
};

export const LastTrain = defineComponent(() => {
  const now = signal(Date.now());
  const left = signal(Date.now());
  const text = computed(() => since(left(), Math.max(now(), left())));
  const timer = setInterval(() => now(Date.now()), 1000);
  onCleanup(() => clearInterval(timer));

  return html`
    <p>The last train left ${text()}.</p>
    <button @click=${left(Date.now())}>Another one leaves</button>
  `;
});
