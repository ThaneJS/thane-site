/** The `process` that Thane's compiler reads, for a worker that has none. Imported first, before any of its modules. */
const quiet = { isTTY: false, write: () => true };
(globalThis as { process?: unknown }).process ??= {
  platform: 'linux',
  versions: {},
  execPath: '/usr/bin/thane',
  env: {},
  argv: [],
  cwd: () => '/app',
  on: () => undefined,
  off: () => undefined,
  stdout: quiet,
  stderr: quiet,
  stdin: quiet,
};
