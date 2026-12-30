/**
 * Puts each line of a block of code into an element of its own, `<span class="line">`, for its number, a mark, and a
 * link to it. What goes over more than one line, as a comment does, is one piece in each of them.
 */
export const intoLines = (code: Element): HTMLElement[] => {
  const lines: HTMLElement[] = [];
  const next = (): HTMLElement => {
    const line = document.createElement('span');
    line.className = 'line';
    lines.push(line);
    return line;
  };
  /** Adds what a node holds to the last line, within copies of the elements around it */
  const add = (node: Node, around: readonly Element[]): void => {
    if (!(node instanceof Text)) {
      for (const child of [...node.childNodes]) add(child, [...around, node as Element]);
      return;
    }
    node.data.split('\n').forEach((text, at) => {
      const line = at > 0 ? next() : (lines.at(-1) ?? next());
      if (!text) return;
      line.append(
        around.reduceRight<Node>((inside, element) => {
          const copy = element.cloneNode() as Element;
          copy.append(inside);
          return copy;
        }, new Text(text)),
      );
    });
  };
  for (const node of [...code.childNodes]) add(node, []);
  // A block ends with a line break, and no line comes after it
  if (lines.at(-1)?.childNodes.length === 0) lines.pop();
  // The text stays what it was, with a line break after each line, for a copy or a search in it
  code.replaceChildren(...lines.flatMap((line, at) => (at > 0 ? ['\n', line] : [line])));
  return lines;
};
