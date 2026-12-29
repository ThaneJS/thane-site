export type Book = { id: number; title: string; year: number };

const shelf = {
  1815: 'Emma',
  1871: 'Middlemarch',
  1897: 'Dracula',
  1901: 'Kim',
  1904: 'Nostromo',
  1910: 'Howards End',
  1914: 'Dubliners',
  1928: 'Orlando',
  1931: 'The Waves',
  1938: 'Rebecca',
  1951: 'Molloy',
  1981: 'Lanark',
  1987: 'Beloved',
  1990: 'Possession',
  2001: 'Atonement',
  2009: 'Wolf Hall',
  2014: 'Outline',
};
const books = Object.entries(shelf).map(([year, title], id): Book => ({ id, title, year: Number(year) }));
const SIZE = 5;

/** Answers like a server would, after a moment: one page, and how many there are */
export const loadBooks = (page: number, signal: AbortSignal): Promise<{ rows: Book[]; pages: number }> =>
  new Promise((resolve, reject) => {
    const answer = { rows: books.slice((page - 1) * SIZE, page * SIZE), pages: Math.ceil(books.length / SIZE) };
    const timer = setTimeout(() => resolve(answer), 500);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
