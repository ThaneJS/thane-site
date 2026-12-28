// Sets what the visitor chose before anything is painted. It is put into every page, and its hash into the policy.
(() => {
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const allowed = {
    theme: ['dark', 'light'],
    pm: ['bun', 'npm', 'pnpm', 'yarn'],
    from: ['react', 'vue', 'svelte', 'solid', 'angular'],
  };
  for (const name in allowed) {
    let value = query.get(name);
    try {
      if (allowed[name].includes(value)) localStorage.setItem('thane:' + name, value);
      else value = localStorage.getItem('thane:' + name);
    } catch {}
    if (allowed[name].includes(value)) root.dataset[name] = value;
    else if (name === 'pm') root.dataset.pm = 'bun';
    else if (name === 'from') root.dataset.from = 'react';
  }
  root.dataset.script = '';
  // A button of an article, of a running example or of the playground's choice that is pressed before its script is there: `pressAgain()` in
  // early-press.service.ts presses it again. The script may come while the mouse is held down, and then there is no click
  let held = false;
  const press = (event) => {
    const button = event.composedPath()[0].closest?.('button');
    const root = button?.getRootNode();
    const inExample = root !== document;
    const part = inExample ? root?.host : button.closest('[data-island]');
    const island = part?.closest('[data-island]')?.id;
    if (!island || part.live) return;
    if (window.early?.island !== island || window.early.inExample !== inExample)
      window.early = { island, inExample, buttons: [] };
    // The mouse gives two events for a press, and a key gives one
    const isMouse = event.type === 'mousedown';
    const all = [...(inExample ? root : part).querySelectorAll('button')];
    if (!held || isMouse) window.early.buttons.push(all.indexOf(button));
    held = isMouse;
  };
  addEventListener('mousedown', press);
  addEventListener('click', press);
})();
