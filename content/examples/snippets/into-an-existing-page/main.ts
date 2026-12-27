import { mount } from 'thane';
import { AddToBasket } from './add-to-basket.component.js';
import './old-shop.js';

const place = document.querySelector<HTMLElement>('#add-to-basket')!;
mount(AddToBasket, { target: place, props: { product: place.dataset['product'] ?? '' } });
