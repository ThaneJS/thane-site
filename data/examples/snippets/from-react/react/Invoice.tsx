import { useState } from 'react';

type Line = { id: number; work: string; amount: number };

function InvoiceLine({ line, onRemove }: { line: Line; onRemove: () => void }) {
  return (
    <>
      {line.work}: £{line.amount.toFixed(2)}{' '}
      <button type="button" className="quiet" aria-label={`Remove ${line.work}`} onClick={onRemove}>
        Remove
      </button>
    </>
  );
}

export function Invoice() {
  const [lines, setLines] = useState<Line[]>([{ id: 1, work: 'Site survey', amount: 120 }]);
  const [work, setWork] = useState('');
  const [amount, setAmount] = useState('');
  const total = lines.reduce((sum, line) => sum + line.amount, 0);

  function add() {
    setLines([...lines, { id: Date.now(), work, amount: Number(amount) }]);
    setWork('');
    setAmount('');
  }

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <label htmlFor="work">Work</label>
        <input id="work" required value={work} onChange={(event) => setWork(event.target.value)} />
        <label htmlFor="amount">Amount in pounds</label>
        <input
          id="amount"
          type="number"
          min="1"
          required
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <button>Add the line</button>
      </form>
      <ul>
        {lines.length === 0 && <li>No lines yet</li>}
        {lines.map((line) => (
          <li key={line.id}>
            <InvoiceLine line={line} onRemove={() => setLines(lines.filter((other) => other.id !== line.id))} />
          </li>
        ))}
      </ul>
      <p>Total: £{total.toFixed(2)}</p>
    </>
  );
}
