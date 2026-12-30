/** Stands in for an element of a package: any framework, or none, may have written it */
class BrewTimer extends HTMLElement {
  static observedAttributes = ['seconds'];
  private button = document.createElement('button');
  private timer = 0;

  connectedCallback() {
    this.append(this.button);
    this.button.onclick = () => {
      this.button.disabled = true;
      this.timer = window.setTimeout(() => {
        this.button.disabled = false;
        this.dispatchEvent(new CustomEvent('brewed', { detail: { cups: 2 } }));
      }, this.seconds * 1000);
    };
    this.attributeChangedCallback();
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
  }

  attributeChangedCallback() {
    this.button.textContent = `Brew for ${this.seconds} seconds`;
  }

  private get seconds(): number {
    return Number(this.getAttribute('seconds'));
  }
}

customElements.define('brew-timer', BrewTimer);
