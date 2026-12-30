import { signal } from 'thane';

/** What the browser says about the network. True means that there is one, and not that your server answers. */
export const online = signal(navigator.onLine);

addEventListener('online', () => online(true));
addEventListener('offline', () => online(false));
