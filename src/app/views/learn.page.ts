import { definePage, html } from 'thane';
import { loadPage, showHead } from '../services/content.service.js';
import { loadLesson } from '../tutorial/lesson.service.js';
import { LessonView } from '../tutorial/lesson-view.component.js';

/** A step of the tutorial: its text, and its code to change beside it */
export const LearnPage = definePage(
  '/learn/:chapter/:step',
  async ({ path }, signal) => {
    const [page, lesson] = await Promise.all([loadPage(path, signal), loadLesson(path, signal)]);
    return page && lesson ? { page: page.data, article: page.article, lesson } : null;
  },
  ({ data }) => {
    showHead(data.page);
    return html`${LessonView({ page: data.page, article: data.article, lesson: data.lesson })}`;
  },
);
