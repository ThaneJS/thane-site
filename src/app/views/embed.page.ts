import { definePage, html, onCleanup, ref } from 'thane';
import { loadPage } from '../services/content.service.js';
import { startIslands } from '../services/islands.service.js';
import styles from './embed.page.css';

/** One example without the site around it, for a frame on another site: `/embed?example=counter` */
export const EmbedPage = definePage(
  '/embed',
  async ({ search }, signal) => {
    const page = await loadPage(`/examples/snippets/${search.example || 'counter'}`, signal);
    const example = page?.article.querySelector<HTMLElement>('[data-island="code"]');
    return example ? { example, title: page!.data.title } : null;
  },
  ({ data }) => {
    const place = ref<HTMLElement>();
    return {
      template: html`<main id="main" ${place}><h1 class="visually-hidden">${data.title}</h1></main>`,
      styles,
      onMount: () => {
        const holder = document.createElement('div');
        holder.append(data.example);
        place.el.append(holder);
        onCleanup(startIslands(holder));
      },
    };
  },
);
