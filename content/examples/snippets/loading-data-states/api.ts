export type Loan = { id: number; title: string; due: string };
export type Mode = 'quick' | 'slow' | 'empty' | 'fails';

const loans: Loan[] = [
  { id: 1, title: 'The Sea, The Sea', due: '4 January' },
  { id: 2, title: 'A Field Guide to Getting Lost', due: '11 January' },
];

/** A library's server that behaves as it is told to */
export const loadLoans = (mode: Mode, signal: AbortSignal): Promise<Loan[]> =>
  new Promise((resolve, reject) => {
    const answer = () => {
      if (mode === 'fails') reject(new Error('The library did not answer (503)'));
      else resolve(mode === 'empty' ? [] : loans);
    };
    const timer = setTimeout(answer, mode === 'slow' ? 4000 : 500);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
