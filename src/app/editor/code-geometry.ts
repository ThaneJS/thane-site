/** Where a character of the shown lines is on the screen, and which one is at a point. Each row ends with its code */

/** The text node a column of a row is in, with the place in it */
const placeIn = (row: Element, column: number): [node: Node, offset: number] => {
  const code = row.lastElementChild!;
  const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  let left = column;
  let last: Node | undefined;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const { length } = node as Text;
    if (left <= length && length > 0) return [node, left];
    left -= length;
    last = node;
  }
  return last ? [last, (last as Text).length] : [code, 0];
};

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const boxOf = (row: Element, from: number, to = from): Box[] => {
  const range = document.createRange();
  range.setStart(...placeIn(row, from));
  range.setEnd(...placeIn(row, to));
  const boxes = Array.from(range.getClientRects(), ({ left, right, top, bottom }) => ({ left, right, top, bottom }));
  if (boxes.length > 0) return boxes;
  // An empty line has no text to measure
  const code = row.lastElementChild!;
  const { left, top, bottom } = code.getBoundingClientRect();
  const start = left + parseFloat(getComputedStyle(code).paddingLeft);
  return [{ left: start, right: start, top, bottom }];
};

/** `list` holds an element for each row, and `text` is what they show */
export const createGeometry = (list: () => HTMLElement, text: () => string) => {
  const rowOf = (position: number): [row: Element, column: number] => {
    const before = text().slice(0, position);
    const index = before.split('\n').length - 1;
    return [list().children[Math.min(index, list().children.length - 1)]!, position - before.lastIndexOf('\n') - 1];
  };
  const rowAt = (y: number): number => {
    let [low, high] = [0, list().children.length - 1];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (list().children[middle]!.getBoundingClientRect().bottom <= y) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  const startOf = (index: number): number => {
    let start = 0;
    for (let line = 0; line < index; line++) start = text().indexOf('\n', start) + 1;
    return start;
  };
  return {
    rowAt,
    /** The start of a row, as a place in the text */
    startOf,
    /** Where the cursor is that stands at a place */
    boxAt: (position: number): Box => boxOf(...rowOf(position)).at(-1)!,
    /** What a selection covers, a box for each line on the screen */
    boxesOf: (from: number, to: number): Box[] => {
      const boxes: Box[] = [];
      const [first, column] = rowOf(from);
      let start = from - column;
      for (let row: Element | null = first; row && start <= to; row = row.nextElementSibling) {
        const end = text().indexOf('\n', start);
        const length = (end === -1 ? text().length : end) - start;
        boxes.push(...boxOf(row, Math.max(0, from - start), Math.min(length, to - start)));
        start += length + 1;
      }
      return boxes;
    },
    /** The place at a point: `between` gives the nearest gap between two characters, else the character that is there */
    positionAt: (x: number, y: number, between = true): number | undefined => {
      const index = rowAt(y);
      const row = list().children[index];
      if (!row) return undefined;
      const start = startOf(index);
      const end = text().indexOf('\n', start);
      const length = (end === -1 ? text().length : end) - start;
      let last = 0;
      for (let column = 0; column < length; column++) {
        const box = boxOf(row, column, column + 1).at(-1)!;
        if (box.bottom <= y) continue;
        if (box.top > y) break;
        if (x < (between ? (box.left + box.right) / 2 : box.right))
          return x < box.left && !between ? undefined : start + column;
        last = column + 1;
      }
      return between ? start + last : undefined;
    },
  };
};
export type Geometry = ReturnType<typeof createGeometry>;
