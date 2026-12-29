import { definePage, html, repeat } from 'thane';
import { href, setMeta } from 'thane/router';

const recipes = [
  { slug: 'leek-tart', name: 'Leek tart', summary: 'A tart for a Tuesday, in 40 minutes.' },
  { slug: 'red-lentils', name: 'Red lentils', summary: 'One pan, and lemon at the end.' },
];

export const RecipesPage = definePage(
  '/',
  () => html`
    <ul>
      ${repeat(recipes, (one) => html`<li><a href=${href('/recipes/:slug', { slug: one.slug })}>${one.name}</a></li>`, {
        key: 'slug',
      })}
    </ul>
  `,
);

export const RecipePage = definePage(
  '/recipes/:slug',
  async ({ params }) => recipes.find((one) => one.slug === params.slug),
  ({ data }) => {
    setMeta({ title: data.name, description: data.summary });
    return html`
      <h1>${data.name}</h1>
      <p>${data.summary} <a href="/">Back to all recipes</a></p>
    `;
  },
);
