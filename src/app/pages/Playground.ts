import { definePage, html } from 'thane';
import { PlaygroundShell } from '../playground/components/PlaygroundShell.js';
import { loadProject } from '../playground/services/Project.js';

export const PlaygroundPage = definePage(
  '/playground',
  ({ search, hash }, signal) => loadProject({ ...search, hash }, signal),
  ({ data }) => html`${PlaygroundShell({ project: data })}`,
);
