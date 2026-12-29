import { definePage, html } from 'thane';
import { loadPage, showHead } from '../services/Content.js';
import { loadLesson } from '../tutorial/services/Lesson.js';
import { LessonView } from '../tutorial/components/LessonView.js';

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
