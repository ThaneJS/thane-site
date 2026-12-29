import { computed } from 'thane';
import { fetchTeas } from '../services/Api.js';

export interface Tea {
  id: string;
  name: string;
  origin: string;
  /** Pence for a packet of 100 g */
  price: number;
  stock: number;
  about: string;
}

export const teas = computed(async (signal) => fetchTeas(signal));
