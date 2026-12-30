import { loadBook, type Book } from '../services/Api.js';

const FRESH_FOR = 60_000;
const kept = new Map<string, { at: number; book: Promise<Book> }>();

/** The answer of the last minute when there is one, and a new request otherwise */
export const getBook = (id: string): Promise<Book> => {
  const found = kept.get(id);
  if (found && Date.now() - found.at < FRESH_FOR) return found.book;

  const book = loadBook(id);
  kept.set(id, { at: Date.now(), book });
  // A failure is not an answer to keep
  book.catch(() => {
    if (kept.get(id)?.book === book) kept.delete(id);
  });
  return book;
};

export const forgetBook = (id: string): void => {
  kept.delete(id);
};
