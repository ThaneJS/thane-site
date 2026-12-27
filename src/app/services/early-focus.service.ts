/**
 * Somebody was quicker with the Tab key than the script. The app writes the page anew when it starts: the header at
 * once, and the page when its script is loaded. What had the focus goes with the old one, and this gives it back.
 */
export const keepFocus = (): void => {
  let had: { name: string; id: string; text: string; place: number } | undefined;
  const note = (): void => {
    const focused = document.activeElement;
    if (!focused || focused === document.body) return;
    const { localName: name, id, textContent: text } = focused;
    had = { name, id, text, place: [...document.querySelectorAll(name)].indexOf(focused) };
  };
  const forget = (): void => {
    had = undefined;
  };
  const giveBack = (): void => {
    if (!had || document.activeElement !== document.body) return;
    const now = document.querySelectorAll<HTMLElement>(had.name)[had.place];
    // What has a name is known by it, and anything else by its text
    if (now && (had.id ? now.id === had.id : now.textContent === had.text)) now.focus({ preventScroll: true });
  };

  note();
  const changes = new MutationObserver(giveBack);
  changes.observe(document.body, { childList: true, subtree: true });
  addEventListener('focusin', note);
  // A click beside everything takes the focus away on purpose
  addEventListener('pointerdown', forget);
  setTimeout(() => {
    changes.disconnect();
    removeEventListener('focusin', note);
    removeEventListener('pointerdown', forget);
  }, 10_000);
};
