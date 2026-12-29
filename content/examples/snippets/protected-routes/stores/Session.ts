import { computed, signal } from 'thane';

// In an app this is loaded from the server, and signing in posts a form
const name = signal('');
export const session = computed(async () => {
  const user = name();
  await new Promise((resolve) => setTimeout(resolve, 200));
  return { user };
});
export const signInAs = (next: string) => name(next);
