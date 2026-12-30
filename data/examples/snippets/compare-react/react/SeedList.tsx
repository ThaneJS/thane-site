import { Suspense, use, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { fetchSeeds, type Seed } from './api';

// `use` needs the same promise at every render, so it is kept outside the components
let seedsPromise: Promise<Seed[]> | undefined;
const loadSeeds = () => (seedsPromise ??= fetchSeeds());

export function SeedList() {
  const [query, setQuery] = useState('');

  return (
    <>
      <label htmlFor="seed-search">Find a seed</label>
      <input id="seed-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      <ErrorBoundary fallback={<p role="alert">The seeds did not load.</p>}>
        <Suspense fallback={<p>Loading the seeds</p>}>
          <Results query={query} />
        </Suspense>
      </ErrorBoundary>
    </>
  );
}

function Results({ query }: { query: string }) {
  const seeds = use(loadSeeds());
  const shown = seeds.filter((seed) => seed.name.toLowerCase().includes(query.toLowerCase()));
  const total = shown.reduce((sum, seed) => sum + seed.price, 0);

  return (
    <>
      <ul>
        {shown.map((seed) => (
          <li key={seed.id}>
            {seed.name}: £{seed.price.toFixed(2)}
          </li>
        ))}
      </ul>
      <p>
        {shown.length} packets, £{total.toFixed(2)} in all
      </p>
    </>
  );
}
