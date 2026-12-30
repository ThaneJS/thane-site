import { mount } from 'thane';
import { AddToBasket } from './components/AddToBasket.js';
import './old-shop.js';

const place = document.querySelector<HTMLElement>('#add-to-basket')!;
mount(AddToBasket, { target: place, props: { product: place.dataset['product'] ?? '' } });
