import { definePage, html } from 'thane';
import { setMeta } from 'thane/router';

const recipes: Record<string, { name: string; summary: string }> = {
  parkin: { name: 'Parkin', summary: 'Oatmeal and treacle. It is better on the third day.' },
  bannock: { name: 'Bannock', summary: 'A round loaf with a crust of beremeal.' },
};

export const RecipePage = definePage(
  '/recipes/:id',
  ({ params }) => recipes[params.id],
  ({ data, route }) => {
    setMeta({ title: data.name, description: data.summary });

    return html`
      <h1>${data.name}</h1>
      <p>${data.summary} <a href="/recipes/${route.params.id === 'parkin' ? 'bannock' : 'parkin'}">Another one</a></p>
    `;
  },
);
