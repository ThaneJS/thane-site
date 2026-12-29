export type Book = { id: string; title: string; by: string; year: number };

const books: Record<string, Book> = {
  cities: { id: 'cities', title: 'Invisible Cities', by: 'Italo Calvino', year: 1972 },
  left: { id: 'left', title: 'The Left Hand of Darkness', by: 'Ursula K. Le Guin', year: 1969 },
  sea: { id: 'sea', title: 'The Sea, the Sea', by: 'Iris Murdoch', year: 1978 },
};

/** Answers like a server would, after a moment */
export const loadBook = (id: string): Promise<Book> =>
  new Promise((resolve, reject) => {
    console.log(`Asked the server for ${id}`);
    setTimeout(() => (books[id] ? resolve(books[id]) : reject(new Error('No such book'))), 700);
  });
