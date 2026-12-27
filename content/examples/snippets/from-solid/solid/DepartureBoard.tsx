import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';

const trains = [
  { id: 'exeter', to: 'Exeter', leavesIn: 6 },
  { id: 'truro', to: 'Truro', leavesIn: 14 },
  { id: 'penzance', to: 'Penzance', leavesIn: 25 },
];

export function DepartureBoard() {
  const [minute, setMinute] = createSignal(0);
  const waiting = createMemo(() => trains.filter((train) => train.leavesIn > minute()));

  onSettled(() => {
    const timer = setInterval(() => setMinute(minute() + 1), 1000);
    return () => clearInterval(timer);
  });

  return (
    <>
      <p>
        Minute {minute()}.{' '}
        <button class="quiet" onClick={() => setMinute(0)}>
          Start again
        </button>
      </p>
      <ul>
        <For each={waiting()}>
          {(train) => (
            <li>
              {train.to} in {train.leavesIn - minute()} minutes
            </li>
          )}
        </For>
      </ul>
      <Show when={waiting().length === 0}>
        <p role="status">The last train has left.</p>
      </Show>
    </>
  );
}
