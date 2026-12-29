import { computed, signal } from 'thane';

/** The plural form a language uses for a number: `one` and `other` in these three, and more in others */
const plural = (language: string, forms: { one: string; other: string }) => {
  const rules = new Intl.PluralRules(language);
  return (count: number) => `${count} ${rules.select(count) === 'one' ? forms.one : forms.other}`;
};

const en = {
  itself: 'English',
  title: 'Your reading list',
  add: 'Add a book',
  waiting: plural('en', { one: 'book is waiting', other: 'books are waiting' }),
};

/** English is the measure: a language that leaves out one of its texts is a type error */
const de: typeof en = {
  itself: 'Deutsch',
  title: 'Deine Leseliste',
  add: 'Buch hinzufügen',
  waiting: plural('de', { one: 'Buch wartet', other: 'Bücher warten' }),
};

const fr: typeof en = {
  itself: 'Français',
  title: 'Ta liste de lecture',
  add: 'Ajouter un livre',
  waiting: plural('fr', { one: 'livre attend', other: 'livres attendent' }),
};

export const languages = { en, de, fr };
export type Language = keyof typeof languages;

const wanted = navigator.languages.map((tag) => tag.slice(0, 2)).find((tag) => tag in languages);
export const language = signal<Language>((wanted as Language | undefined) ?? 'en');
export const words = computed(() => languages[language()]);
