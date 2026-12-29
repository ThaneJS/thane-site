import { definePage, html } from 'thane';
import { setMeta, type RouteImage } from 'thane/router';

type Dish = { name: string; photo: string; shows: string };
const dishes: Record<string, Dish> = {
  chowder: { name: 'Smoked haddock chowder', photo: 'chowder.jpg', shows: 'A white bowl on a blue cloth' },
};

const photoOf = (dish: Dish): RouteImage => ({
  url: `/photos/${dish.photo}`,
  alt: dish.shows,
  width: 1200,
  height: 630,
  type: 'image/jpeg',
});

export const DishPage = definePage(
  '/dishes/:id',
  ({ params }) => dishes[params.id],
  ({ data }) => {
    setMeta({ title: data.name, image: photoOf(data) });
    return html`<h1>${data.name}</h1><p>For four, in half an hour.</p>`;
  },
);
