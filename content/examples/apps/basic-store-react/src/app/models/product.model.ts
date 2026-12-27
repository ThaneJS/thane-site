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

export interface Product {
  id: string;
  name: string;
  /** In pence, so that a total never has a rounding error */
  price: number;
  size: string;
  description: string;
  art: Art;
}
