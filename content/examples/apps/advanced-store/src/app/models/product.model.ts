/** The drawing of a piece: paths on a square of 200 by 200 */
export interface Art {
  body: string;
  glaze: string;
  /** How far down the glaze comes */
  dip: number;
  /** The opening, for a piece that has one */
  rim?: { y: number; rx: number; ry: number };
  handle?: string;
  stem?: string;
}

export const CATEGORIES = { all: 'Everything', cups: 'Cups', table: 'Table', pouring: 'Pouring', home: 'Home' };
export type Category = keyof typeof CATEGORIES;

export interface Product {
  id: string;
  name: string;
  /** In pence, so that a total never has a rounding error */
  price: number;
  /** What it cost before the sale */
  was?: number;
  size: string;
  description: string;
  category: string;
  stock: number;
  art: Art;
}

/** The piece that a numbered one is made as: `tea-bowl` for `tea-bowl-27`. The shop's own pieces have no number */
export const pieceOf = (id: string): string => id.replace(/-\d+$/, '');

/** The list with every tenth numbered piece at ten per cent off, or at its own price again */
export const withSale = (products: Product[], on: boolean): Product[] =>
  products.map((product) => {
    if (!product.id.endsWith('0')) return product;
    const { was, ...piece } = product;
    const full = was ?? product.price;
    return on ? { ...piece, price: Math.round(full * 0.9), was: full } : { ...piece, price: full };
  });
