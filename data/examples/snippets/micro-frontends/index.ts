import { mount, unmount } from 'thane';
import { OrderList } from './components/OrderList.js';

/** What the host page calls: an element to fill, and what the server knows. It gets back how to end it. */
export const start = (target: HTMLElement, props: { customer: string }): (() => void) => {
  const handle = mount(OrderList, { target, props });
  return () => unmount(handle);
};
