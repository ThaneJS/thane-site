import { expect, test } from 'bun:test';
import { sourceLine } from '../../src/app/playground/services/Lines.js';

const SOURCE = `import { signal } from 'thane';

const count = signal(JSON.parse('nothing') as number);
const other = signal(1);
export const next = () => count(count() + 1);`;

test('the line of the source that a compiled line comes from', () => {
  const compiled = `import { signal } from "thane";
const count = __hotSignal(signal(JSON.parse("nothing")), "count");
const other = signal(1);
export const next = () => count(count() + 1);`;
  expect(sourceLine(SOURCE, compiled, 2)).toBe(3);
  expect(sourceLine(SOURCE, compiled, 3)).toBe(4);
  expect(sourceLine(SOURCE, compiled, 4)).toBe(5);
});

test('no line is better than a wrong one', () => {
  expect(sourceLine(SOURCE, '}\nsomething(else);', 1)).toBeUndefined();
  expect(sourceLine(SOURCE, '}\nsomething(else);', 2)).toBeUndefined();
});
