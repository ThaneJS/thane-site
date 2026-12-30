/**
 * What a visitor pressed before its script was there. The script in `index.html`, which is in every page, notes the
 * buttons of one part of the page, and they are pressed again as soon as they can do something.
 */
const page = window as unknown as {
  early?: { part: string; inExample: boolean; buttons: number[] } | undefined;
};

/** The part that has just started: a window with code, the running example within one, or the playground's choice of what shows */
export const pressAgain = (started: HTMLElement, buttonsIn: ParentNode, inExample = false): void => {
  (started as HTMLElement & { live?: boolean }).live = true;
  const { early } = page;
  if (!early || early.inExample !== inExample || early.part !== started.closest('[data-early]')?.id) return;
  page.early = undefined;
  for (const place of early.buttons) buttonsIn.querySelectorAll('button')[place]?.click();
};

export const forgetPresses = (): void => {
  page.early = undefined;
};
