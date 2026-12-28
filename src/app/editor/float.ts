import type { Box } from './code-geometry.js';

/** Puts what floats beside a place in the code: on the side that is asked for, or on the other when only that has room */
export const putBeside = (element: HTMLElement, { left, top, bottom }: Box, side: 'above' | 'below'): void => {
  const { width, height } = element.getBoundingClientRect();
  const room = window.visualViewport?.height ?? window.innerHeight;
  const [above, below] = [top - height > 4, bottom + height < room - 4];
  const isAbove = side === 'above' ? above || !below : above && !below;
  element.style.left = `${Math.max(4, Math.min(left, window.innerWidth - width - 4))}px`;
  element.style.top = `${isAbove ? top - height : bottom}px`;
};
