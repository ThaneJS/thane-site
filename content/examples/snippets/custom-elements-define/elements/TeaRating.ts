import { mount, signal, unmount, type MountHandle } from 'thane';
import { Stars } from '../components/Stars.js';

/** <tea-rating stars="3" label="Assam"></tea-rating>, for pages that know nothing of Thane */
class TeaRating extends HTMLElement {
  static observedAttributes = ['stars'];
  private stars = signal(0);
  private handle: MountHandle | undefined;

  connectedCallback() {
    const label = this.getAttribute('label') ?? 'Rating';
    const onPick = (stars: number) => {
      this.setAttribute('stars', String(stars));
      this.dispatchEvent(new CustomEvent('rated', { detail: { stars }, bubbles: true }));
    };
    this.handle = mount(Stars, { target: this, props: { label, stars: this.stars, onPick } });
  }

  disconnectedCallback() {
    if (this.handle) unmount(this.handle);
  }

  attributeChangedCallback() {
    this.stars(Number(this.getAttribute('stars')));
  }
}

customElements.define('tea-rating', TeaRating);
