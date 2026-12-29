/**
 * Stands in for a map library, which knows nothing of Thane. `fill` puts something into the popup of a pin, and gives
 * back what takes it out.
 */
export const drawMap = (
  place: HTMLElement,
  pins: string[],
  fill: (popup: HTMLElement, pin: string) => () => void,
): { remove(): void } => {
  let close = (): void => {};
  for (const pin of pins) {
    const button = document.createElement('button');
    button.className = 'quiet';
    button.textContent = `📍 ${pin}`;
    button.addEventListener('click', () => {
      const wasOpen = button.getAttribute('aria-expanded') === 'true';
      close();
      if (wasOpen) return;
      const popup = document.createElement('div');
      popup.style.cssText = 'margin: 12px 0; padding: 12px; border: 1px solid var(--line); border-radius: 6px';
      place.append(popup);
      button.setAttribute('aria-expanded', 'true');
      const empty = fill(popup, pin);
      close = () => {
        empty();
        popup.remove();
        button.setAttribute('aria-expanded', 'false');
        close = () => {};
      };
    });
    place.append(button, ' ');
  }
  return {
    remove: () => {
      close();
      place.replaceChildren();
    },
  };
};
