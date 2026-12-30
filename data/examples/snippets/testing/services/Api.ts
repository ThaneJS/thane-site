/** Answers like the payment server would, after a moment */
export const sendPayment = async (hours: number, cents: number): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  if (cents > 1000) throw new Error('This machine takes 10 euros at most.');
  return `${String(9 + hours).padStart(2, '0')}:00`;
};
