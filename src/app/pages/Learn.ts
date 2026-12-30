import { definePage, html } from 'thane';
import { loadArticle } from 'thane/content';
import { loadSiteData } from '../services/SiteData.js';
import { loadLesson } from '../tutorial/services/Lesson.js';
import { LessonView } from '../tutorial/components/LessonView.js';

/** A step of the tutorial: its text, and its code to change beside it */
export const LearnPage = definePage(
  '/learn/:chapter/:step',
  async (route, signal) => {
    const [page, about, lesson] = await Promise.all([
      loadArticle(route),
      loadSiteData(),
      loadLesson(route.path, signal),
    ]);
    return page && lesson && { page, about, lesson };
  },
  ({ data }) => html`${LessonView({ page: data.page, about: data.about, lesson: data.lesson })}`,
);
