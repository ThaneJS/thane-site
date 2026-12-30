import { onCleanup } from 'thane';

/**
 * Calls `start` once the element is near what the reader sees, so that a page with ten examples does not load ten of
 * them at once. While the build has the page open, that is now: the page's file shows everything. For an `onMount`.
 */
export const nearWindow = (element: Element, start: () => void, margin = '300px'): void => {
  if (document.prerendering) {
    start();
    return;
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      start();
    },
    { rootMargin: margin },
  );
  observer.observe(element);
  onCleanup(() => observer.disconnect());
};
