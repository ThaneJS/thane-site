/** Stands in for an app of another framework, which draws and removes the element as it likes */
document.body.innerHTML = `
  <h1>Border spade</h1>
  <p><button id="toggle">Show or hide the delivery cost</button></p>
  <div id="slot"><shop-delivery-cost kilos="3"></shop-delivery-cost></div>
`;

const slot = document.querySelector('#slot')!;

document.querySelector('#toggle')!.addEventListener('click', () => {
  slot.innerHTML = slot.childElementCount ? '' : '<shop-delivery-cost kilos="3"></shop-delivery-cost>';
});
