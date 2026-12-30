export type User = { name: string; email: string };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Stands in for the server's own cookie. The real one is HttpOnly, so no script of the page can read it. */
let cookie: User | null = null;

/** GET /api/session */
export const loadSession = async (_signal: AbortSignal): Promise<{ user: User | null }> => {
  await wait(300);
  return { user: cookie };
};

/** POST /api/session: the password is "assam" */
export const signIn = async (email: string, password: string): Promise<void> => {
  await wait(600);
  if (password !== 'assam') throw new Error('The email or the password is wrong. Try "assam".');
  cookie = { name: 'Ada', email };
};

/** DELETE /api/session */
export const signOut = async (): Promise<void> => {
  await wait(200);
  cookie = null;
};
