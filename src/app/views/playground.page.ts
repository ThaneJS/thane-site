import { definePage, html } from 'thane';
import { PlaygroundShell } from '../playground/playground-shell.component.js';
import { loadProject } from '../playground/project.service.js';

export const PlaygroundPage = definePage(
  '/playground',
  ({ search, hash }, signal) => loadProject({ ...search, hash }, signal),
  ({ data }) => html`${PlaygroundShell({ project: data })}`,
);
