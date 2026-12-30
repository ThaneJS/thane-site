import { defineComponent, effect, html, onCleanup, signal } from 'thane';

const notices = ['Lift out of order, stairs by gate 3', 'Lost: one red umbrella', 'The kiosk closes at 18:00'];

export const NoticeBoard = defineComponent(() => {
  const seconds = signal('3');
  const shown = signal(0);

  effect(() => {
    const timer = setInterval(() => shown((shown() + 1) % notices.length), Number(seconds()) * 1000);
    onCleanup(() => clearInterval(timer));
  });

  return html`
    <p>${notices[shown()]}</p>
    <label for="pace">Change every</label>
    <select id="pace" bind:value=${seconds}>
      <option value="1">second</option>
      <option value="3">3 seconds</option>
      <option value="10">10 seconds</option>
    </select>
  `;
});
