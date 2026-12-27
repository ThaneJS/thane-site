import { defineRoutes, type CustomMetaField } from 'thane/router';
import { LemonPage, NotFound, SloePage } from './pages/ices.page.js';

const barColour = (({ light, dark }: { light: string; dark: string }) => [
  { meta: { name: 'theme-color', media: '(prefers-color-scheme: light)', content: light } },
  { meta: { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: dark } },
]) satisfies CustomMetaField;

export default defineRoutes(
  {
    '/': { component: LemonPage, meta: { title: 'Lemon', barColour: { light: '#fff3b0', dark: '#4a4000' } } },
    '/sloe': { component: SloePage, meta: { title: 'Sloe', barColour: { light: '#d9ccf2', dark: '#2b1c4d' } } },
    'notFound': { component: NotFound },
  },
  { customMeta: { barColour } },
);
