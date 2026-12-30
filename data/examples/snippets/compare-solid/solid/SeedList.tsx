import { createMemo, createSignal, Errored, For, Loading } from 'solid-js';
import { fetchSeeds } from './api';

export function SeedList() {
  const [query, setQuery] = createSignal('');
  const seeds = createMemo(() => fetchSeeds());
  const shown = createMemo(() => seeds().filter((seed) => seed.name.toLowerCase().includes(query().toLowerCase())));
  const total = () => shown().reduce((sum, seed) => sum + seed.price, 0);

  return (
    <>
      <label for="seed-search">Find a seed</label>
      <input id="seed-search" type="search" value={query()} onInput={(event) => setQuery(event.currentTarget.value)} />
      <Errored fallback={<p role="alert">The seeds did not load.</p>}>
        <Loading fallback={<p>Loading the seeds</p>}>
          <ul>
            <For each={shown()}>
              {(seed) => (
                <li>
                  {seed.name}: £{seed.price.toFixed(2)}
                </li>
              )}
            </For>
          </ul>
          <p>
            {shown().length} packets, £{total().toFixed(2)} in all
          </p>
        </Loading>
      </Errored>
    </>
  );
}
