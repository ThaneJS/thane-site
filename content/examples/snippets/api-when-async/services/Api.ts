export type Book = { title: string; author: string };

const shelf: Record<number, Book> = {
  1: { title: 'The Summer Book', author: 'Tove Jansson' },
  2: { title: 'Independent People', author: 'Halldór Laxness' },
};

/** Answers like a server would, after a moment */
export const loadBook = (id: number, signal: AbortSignal): Promise<Book> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const book = shelf[id];
      if (book) resolve(book);
      else reject(new Error(`Book ${id} is not on the shelf`));
    }, 600);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
