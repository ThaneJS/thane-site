import { css, defineComponent, definePage, html, repeat } from 'thane';
import { href, navigateBack } from 'thane/router';

const stops = ['Bellville', 'Simon’s Town', 'Stellenbosch', 'Wellington'];
const trains = Array.from({ length: 48 }, (_, index) => ({
  id: 700 + index,
  time: `${String(5 + Math.floor(index / 3)).padStart(2, '0')}:${String((index % 3) * 20).padStart(2, '0')}`,
  to: stops[index % stops.length]!,
}));

export const TrainsPage = defineComponent(
  () => html`
    <h1>Today’s trains</h1>
    <ul>
      ${repeat(
        trains,
        (train) => html`<li><a href=${href('/trains/:id', { id: train.id })}>${train.time} to ${train.to}</a></li>`,
        { key: 'id' },
      )}
    </ul>
  `,
);

export const TrainPage = definePage('/trains/:id', ({ route }) => {
  const train = trains.find(({ id }) => String(id) === route.params.id);
  return {
    template: html`
      <button class="quiet" @click=${navigateBack}>Back to the list</button>
      <h1>Train ${route.params.id}</h1>
      <p>${train?.time} to ${train?.to}, from platform ${(Number(route.params.id) % 4) + 1}.</p>
    `,
    styles: css`
      h1 {
        margin-top: 16px;
      }
    `,
  };
});

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
