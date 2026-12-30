import { defineComponent, html, signal } from 'thane';

export const TicketCard = defineComponent(() => {
  const used = signal(false);

  return html`
    <article class="flex items-center gap-4 p-4 rounded-lg border" class:opacity-50=${used()}>
      <div class="text-xl font-bold">7:42</div>
      <div class="grow">
        <h2 class="m-0">Harbour to Simon’s Town</h2>
        <p class=${used() ? 'm-0 line-through' : 'm-0'}>Platform 3, one adult, return</p>
      </div>
      <button @click=${used(!used())}>${used() ? 'Undo' : 'Use'}</button>
    </article>
  `;
});
