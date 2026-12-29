import { mount, signal, unmount } from 'thane';
import { StarRating } from './components/StarRating.js';

export type RatingOptions = { label: string; stars: number; onPick: (stars: number) => void };

/** Plain values go in and a plain object comes out, so whoever uses this needs no Thane */
export const startRating = (target: HTMLElement, options: RatingOptions) => {
  const stars = signal(options.stars);
  const handle = mount(StarRating, { target, props: { label: options.label, stars, onPick: options.onPick } });
  return { setStars: (next: number) => void stars(next), stop: () => unmount(handle) };
};
