import { mount } from 'thane';
import { AddToBasket, BasketCount } from './basket.component.js';
import { place } from './old-page.js';

mount(BasketCount, { target: place('basket') });
mount(AddToBasket, { target: place('offer'), props: { product: 'Enamel jug' } });
