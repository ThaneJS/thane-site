import { mount } from 'thane';
import { AddToBasket, BasketCount } from './components/Basket.js';
import { place } from './old-page.js';

mount(BasketCount, { target: place('basket') });
mount(AddToBasket, { target: place('offer'), props: { product: 'Enamel jug' } });
