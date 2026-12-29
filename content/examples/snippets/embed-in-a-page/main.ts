import { mount } from 'thane';
import './server-page.js';
import { Reviews } from './components/Reviews.js';

// One component for each place the page has for it
for (const place of document.querySelectorAll<HTMLElement>('[data-reviews]')) {
  place.replaceChildren(); // the text that stood there until now
  mount(Reviews, { target: place, props: { product: place.dataset['reviews'] ?? '' } });
}
