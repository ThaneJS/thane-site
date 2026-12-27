import type { Product } from '../models/product.model.js';
import data from '../products.json';

export const products: Product[] = data;

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
export const formatPrice = (pence: number) => pounds.format(pence / 100);
