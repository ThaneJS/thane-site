export type Book = { title: string; author: string; shelf: string };

const books: Record<string, Book> = {
  middlemarch: { title: 'Middlemarch', author: 'George Eliot', shelf: 'E4' },
};

/** Answers like a server would, after a moment: `null` for a book it does not have, and an error when it fails */
export const loadBook = async (id: string): Promise<Book | null> => {
  await new Promise((answered) => setTimeout(answered, 300));
  if (id === 'atlas') throw new Error('The catalogue did not answer (503)');
  return books[id] ?? null;
};
