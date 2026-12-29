import { defineComponent, html, signal } from 'thane';
import '../elements/BrewTimer.js';

export const Kitchen = defineComponent(() => {
  const seconds = signal(3);
  const poured = signal(0);

  return html`
    <label>
      Seconds <input type="range" min="2" max="9" value=${seconds()} @input=${(e) => seconds(+e.currentTarget.value)} />
    </label>
    <p>
      <brew-timer seconds=${seconds()} @brewed=${(event) => poured(poured() + event.detail.cups)}></brew-timer>
    </p>
    <p role="status">${poured()} cups poured</p>
  `;
});
