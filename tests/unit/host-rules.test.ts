import { expect, test } from 'bun:test';
import { applyHeaders, readHostRules } from '../../scripts/after-build/host-rules.js';

const RULES = readHostRules(
  `/*
  Content-Security-Policy: default-src 'self'
  X-Content-Type-Options: nosniff

# A comment
/embed
  ! Content-Security-Policy
  Content-Security-Policy: frame-ancestors *
`,
  '/tutorial /learn 301\n/AGENTS.md /agents-guide.md 200\n',
);
const headersOf = (path: string): Headers => {
  const headers = new Headers();
  applyHeaders(headers, path, RULES.headers);
  return headers;
};

test('an address has the headers of each rule that it is under', () => {
  expect(headersOf('/docs').get('Content-Security-Policy')).toBe("default-src 'self'");
  expect(headersOf('/embed').get('X-Content-Type-Options')).toBe('nosniff');
});

test('a rule can take a header of an earlier one away', () => {
  expect(headersOf('/embed').get('Content-Security-Policy')).toBe('frame-ancestors *');
});

test('an old address leads to the new one, and one address answers with another file', () => {
  expect(RULES.redirects).toEqual({
    '/tutorial': { to: '/learn', status: 301 },
    '/AGENTS.md': { to: '/agents-guide.md', status: 200 },
  });
});
