import { mount } from 'thane';
import { Newsletter } from './app/components/Newsletter.js';

const target = document.getElementById('newsletter');
if (target) mount(Newsletter, { target, props: { shop: target.dataset['shop'] ?? 'the shop' } });
