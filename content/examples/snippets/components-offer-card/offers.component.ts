import { defineComponent, html } from 'thane';
import { OfferCard } from './offer-card.component.js';

export const Offers = defineComponent(
  () => html`
    <section aria-label="Offers">
      ${OfferCard({ name: 'Assam, 100 g', price: 6.5 })} ${OfferCard({ name: 'Sencha, 50 g', price: 8.25 })}
    </section>
  `,
);
