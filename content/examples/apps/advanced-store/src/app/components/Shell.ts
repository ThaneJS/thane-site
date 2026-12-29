import { computed, defineComponent, effect, html, signal, untrack, when } from 'thane';
import { isActive, navigate } from 'thane/router';
import { announcement } from '../stores/Announcer.js';
import { basket, change, count, emptyBasket } from '../stores/Basket.js';
import { onKeys } from '../services/Keys.js';
import { setSale } from '../stores/Products.js';
import { notify } from '../stores/Toasts.js';
import { NetworkPanel } from './NetworkPanel.js';
import styles from './Shell.css';
import { ShortcutsHelp } from './ShortcutsHelp.js';
import { ThemeMenu } from './ThemeMenu.js';
import { Toasts } from './Toasts.js';

export const Shell = defineComponent(() => {
  const help = signal(false);
  // A piece belongs to the shop, and the checkout to the basket
  // covers: Routing: links that show the part of the shop the visitor is in [isActive]
  const inShop = computed(() => isActive('/') || isActive('/products/:id'));
  const inBasket = computed(() => isActive('/basket') || isActive('/checkout'));

  // A save that failed is told on whatever page the visitor is by then. notify() reads the messages there are to add
  // one: followed, that read would run the effect again for each message it adds, without end
  // covers: Saving: a failure is told wherever the visitor is [untrack, effect]
  const tell = (failure: Error | undefined, now: string): void => {
    if (failure) untrack(() => notify({ text: `${failure.message}. ${now}`, failed: true }));
  };
  effect(() => tell(change.error() ?? emptyBasket.error(), 'Your basket is as it was'));
  effect(() => tell(setSale.error(), 'The prices are as they were'));

  return {
    template: html`
      <div class="tools">
        ${NetworkPanel()}
        <span class="space"></span>
        ${ThemeMenu()}
        <button class="quiet" aria-label="Keyboard shortcuts" @click=${help(true)}>?</button>
      </div>
      <header>
        <a class="brand" href="/">Marl</a>
        <nav aria-label="Main">
          <a href="/" class:here=${inShop()}>Shop</a>
          <a href="/basket" class:here=${inBasket()}>
            Basket
            ${when(
              basket.error(),
              html`<b class="count failed">!<span class="unseen"> It could not be fetched</span></b>`,
              when(count() > 0, html`<b class="count" class:saving=${change.pending()}>${count()}</b>`),
            )}
          </a>
        </nav>
      </header>
      <main><router-outlet></router-outlet></main>
      <footer>Marl is an example shop. Nothing in it is for sale.</footer>
      ${Toasts()}
      <p class="unseen" role="status">${announcement()}</p>
      ${when(help(), ShortcutsHelp({ onClose: () => help(false) }))}
    `,
    styles,
    onMount: () =>
      onKeys({
        's': () => navigate('/'),
        'b': () => navigate('/basket'),
        '?': () => help(true),
      }),
  };
});
