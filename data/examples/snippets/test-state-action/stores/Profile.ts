import { action, signal } from 'thane';
import { putName } from '../services/Profile.js';

export const savedName = signal('');

export const save = action(async (name: string) => {
  if (!name) throw new Error('A name is needed');
  savedName(await putName(name));
});
