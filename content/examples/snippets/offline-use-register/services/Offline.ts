/** Keeps the app on the device, in the build that is deployed. While you work, it would only be in the way. */
export const keepForOffline = () => {
  if (import.meta.env.THANE_OFFLINE === 'on' && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.register('/sw.js');
  }
};
