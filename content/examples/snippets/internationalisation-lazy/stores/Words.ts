import { batch, signal } from 'thane';
import { en } from '../words/En.js';

const load = {
  en: async () => en,
  de: () => import('../words/De.js').then((m) => m.de),
};
export type Language = keyof typeof load;

export const language = signal<Language>('en');
export const words = signal(en);

let asked: Language = 'en';
export const choose = async (next: Language) => {
  asked = next;
  const loaded = await load[next]();
  if (asked !== next) return; // another language was chosen meanwhile
  batch(() => {
    language(next);
    words(loaded);
  });
};
