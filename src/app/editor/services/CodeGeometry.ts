/** Where a character of the shown lines is on the screen, and which one is at a point */

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The text node a column of a row is in, with the place in it. The code is the last element of a row */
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
const boxesIn = (row: Element, from: number, to = from): Box[] => {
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

interface Sheet {
  /** Holds an element for each row that is on the page */
  list: () => HTMLElement;
  /** Which row the first of them is */
  first: () => number;
  /** What all rows show */
  text: () => string;
}

export const createGeometry = ({ list, first, text }: Sheet) => {
  const lineHeight = (): number => parseFloat(getComputedStyle(list()).lineHeight);
  const elementOf = (row: number): Element | undefined => list().children[row - first()];
  const rowOf = (position: number): [row: number, column: number] => {
    const start = position === 0 ? 0 : text().lastIndexOf('\n', position - 1) + 1;
    let row = 0;
    for (let at = text().indexOf('\n'); at !== -1 && at < start; at = text().indexOf('\n', at + 1)) row++;
    return [row, position - start];
  };
  const startOf = (row: number): number => {
    let start = 0;
    for (let line = 0; line < row; line++) start = text().indexOf('\n', start) + 1;
    return start;
  };
  const lengthFrom = (start: number): number => {
    const end = text().indexOf('\n', start);
    return (end === -1 ? text().length : end) - start;
  };
  /** The row at a height, or the nearest one */
  const rowAt = (y: number): number => {
    const { children } = list();
    let [low, high] = [0, children.length - 1];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (children[middle]!.getBoundingClientRect().bottom <= y) low = middle + 1;
      else high = middle;
    }
    return first() + low;
  };
  return {
    lineHeight,
    rowAt,
    startOf,
    /** The row that an element is in */
    rowWith: (element: Element): number => first() + [...list().children].findIndex((row) => row.contains(element)),
    topOf: (row: number): number => elementOf(row)!.getBoundingClientRect().top,
    /** Where the cursor is that stands at a place. Of a row that is not on the page, only the height is known */
    boxAt: (position: number): Box => {
      const [row, column] = rowOf(position);
      const element = elementOf(row);
      if (element) return boxesIn(element, column).at(-1)!;
      const { left, top } = list().getBoundingClientRect();
      const y = top + row * lineHeight();
      return { left, right: left, top: y, bottom: y + lineHeight() };
    },
    /** What a selection covers on the page, a box for each line on the screen */
    boxesOf: (from: number, to: number): Box[] => {
      const boxes: Box[] = [];
      let [row, column] = rowOf(from);
      for (let start = from - column; start <= to; row++) {
        const length = lengthFrom(start);
        const element = elementOf(row);
        if (element) boxes.push(...boxesIn(element, Math.max(0, from - start), Math.min(length, to - start)));
        start += length + 1;
        if (start > text().length) break;
      }
      return boxes;
    },
    /** The place at a point: `between` gives the nearest gap between two characters, else the character that is there */
    positionAt: (x: number, y: number, between = true): number | undefined => {
      const row = rowAt(y);
      const element = elementOf(row);
      if (!element) return undefined;
      const start = startOf(row);
      const length = lengthFrom(start);
      let last = 0;
      for (let column = 0; column < length; column++) {
        const box = boxesIn(element, column, column + 1).at(-1)!;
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
