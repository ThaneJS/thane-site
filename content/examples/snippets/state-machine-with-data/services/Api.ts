let attempts = 0;

/** Answers like a payment service would, after a moment. The first card is declined */
export const charge = (cents: number): Promise<string> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (++attempts % 2 === 1) reject(new Error('The card was declined'));
      else resolve(`R-${cents}-${attempts}`);
    }, 900);
  });
