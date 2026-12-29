/**
 * The line of a source that a line of its compiled code comes from. The compiler rewrites templates and leaves the rest
 * as it was, so the line is found by its text: where that is in the source once, it is the line.
 */
export const sourceLine = (source: string, compiled: string, line: number): number | undefined => {
  // A development build wraps a signal to keep its value: `__hotSignal(signal(0), 'count')`
  const plain = (text: string) =>
    text
      .replace(/__hotSignal\((.*?\)), "[^"]+"(?:, "[^"]+")?\)/, '$1')
      .replace(/\s+/g, '')
      .replaceAll('"', "'")
      .replace(/;$/, '');
  const wanted = plain(compiled.split('\n')[line - 1] ?? '');
  if (wanted.length < 4) return undefined;
  const lines = source.split('\n').map(plain);
  const exact = lines.flatMap((text, at) => (text === wanted ? [at + 1] : []));
  if (exact.length === 1) return exact[0];
  const near = lines.flatMap((text, at) =>
    text.length > 5 && (wanted.includes(text) || text.includes(wanted)) ? [at + 1] : [],
  );
  if (near.length === 1) return near[0];
  // A line that lost a type, as in `total as number`, is the source up to there
  const shared = lines.map((text) => {
    let at = 0;
    while (at < wanted.length && text[at] === wanted[at]) at++;
    return at;
  });
  const most = Math.max(...shared);
  const best = shared.flatMap((length, at) => (length === most ? [at + 1] : []));
  return most >= 12 && best.length === 1 ? best[0] : undefined;
};
