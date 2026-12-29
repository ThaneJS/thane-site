import range from '../teas.json';

export interface Tea {
  id: string;
  name: string;
  origin: string;
  /** Pence for a packet of 100 g */
  price: number;
  stock: number;
  about: string;
}

export const teas: Tea[] = range;
