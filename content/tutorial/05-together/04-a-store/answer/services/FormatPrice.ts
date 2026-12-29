/** Prices are whole pence: 850 is £8.50 */
export const formatPrice = (pence: number): string => `£${(pence / 100).toFixed(2)}`;
