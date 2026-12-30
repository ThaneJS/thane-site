import { bindValue, track, trackAsync } from 'ripple';
import { fetchSeeds } from './api';

export function SeedList() @{
  const query = track('');

  <>
    <label for="seed-search">Find a seed</label>
    <input id="seed-search" type="search" ref={bindValue(query)} />
    @try {
      const seeds = trackAsync(() => fetchSeeds());
      const shown = track(() =>
        seeds.value.filter((seed) => seed.name.toLowerCase().includes(query.value.toLowerCase())),
      );
      const total = track(() => shown.value.reduce((sum, seed) => sum + seed.price, 0));
      <>
        <ul>
          @for (const seed of shown.value; key seed.id) {
            <li>{seed.name}: £{seed.price.toFixed(2)}</li>
          }
        </ul>
        <p>{shown.value.length} packets, £{total.value.toFixed(2)} in all</p>
      </>
    } @pending {
      <p>Loading the seeds</p>
    } @catch (error, reset) {
      <p role="alert">The seeds did not load.</p>
    }
  </>
}
