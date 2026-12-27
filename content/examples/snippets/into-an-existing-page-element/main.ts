import { mount, unmount, type MountHandle } from 'thane';
import { DeliveryCost } from './delivery-cost.component.js';
import './other-app.js';

class DeliveryCostElement extends HTMLElement {
  private mounted?: MountHandle;

  connectedCallback(): void {
    this.mounted = mount(DeliveryCost, { target: this, props: { kilos: Number(this.getAttribute('kilos')) } });
  }

  disconnectedCallback(): void {
    if (this.mounted) unmount(this.mounted);
  }
}

customElements.define('shop-delivery-cost', DeliveryCostElement);
