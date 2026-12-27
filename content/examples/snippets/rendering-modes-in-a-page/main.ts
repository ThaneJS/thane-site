import { mount } from 'thane';
import { StockCheck } from './stock-check.component.js';

// The markup of the page. On a real site the server sends it, and this file starts at `mount()`
document.body.innerHTML = `
  <h1>Enamel kettle, 1.2 litres</h1>
  <p>Made in Poland. This heading and this paragraph are plain HTML.</p>
  <div id="stock"></div>
`;

mount(StockCheck, { target: document.getElementById('stock')!, props: { sku: 'KET-12', left: 3 } });
