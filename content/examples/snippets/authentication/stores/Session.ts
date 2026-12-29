import { action, computed } from 'thane';
import * as api from '../services/Auth.js';

/** Who is signed in, as the server says: `user` is null for a visitor */
export const session = computed(async (signal) => api.loadSession(signal));

/** Loads the session again, and is done when the new one is there */
const renewed = () => {
  session.reload();
  return session.load();
};

export const signIn = action(async (email: string, password: string) => {
  await api.signIn(email, password);
  await renewed();
});

export const signOut = action(async () => {
  await api.signOut();
  await renewed();
});
