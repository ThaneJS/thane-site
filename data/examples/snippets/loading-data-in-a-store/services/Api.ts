let requests = 0;

export const loadShop = (signal: AbortSignal): Promise<{ name: string; open: string; requests: number }> =>
  new Promise((resolve, reject) => {
    requests++;
    const timer = setTimeout(() => resolve({ name: 'Leaf & Stone', open: '9:00 to 18:00', requests }), 600);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
