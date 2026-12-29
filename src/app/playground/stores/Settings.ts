import { effect, signal } from 'thane';

/** How the playground looks to a visitor, kept on the device: the sizes of its panels, and the editor's */

interface Kept {
  side: number;
  view: number;
  bottom: number;
  wrap: boolean;
  text: string;
}
const DEFAULTS: Kept = { side: 230, view: 44, bottom: 210, wrap: false, text: '14' };

const read = (): Kept => {
  try {
    return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem('thane:panels') ?? '{}') as Partial<Kept>) };
  } catch {
    return DEFAULTS;
  }
};
const kept = read();

/** The width of the files, in pixels */
export const sideWidth = signal(kept.side);
/** The width of the app, in hundredths of what the files leave */
export const viewWidth = signal(kept.view);
/** The height of the panel under the code, in pixels */
export const bottomHeight = signal(kept.bottom);
export const wrapLines = signal(kept.wrap);
/** The size of the code, in pixels: a string, as a field has it */
export const textSize = signal(kept.text);

export const resetPanels = (): void => {
  sideWidth(DEFAULTS.side);
  viewWidth(DEFAULTS.view);
  bottomHeight(DEFAULTS.bottom);
};

effect(() => {
  const now: Kept = {
    side: sideWidth(),
    view: viewWidth(),
    bottom: bottomHeight(),
    wrap: wrapLines(),
    text: textSize(),
  };
  try {
    localStorage.setItem('thane:panels', JSON.stringify(now));
  } catch {
    // The sizes hold for this visit
  }
});
