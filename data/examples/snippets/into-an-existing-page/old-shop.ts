/** The page as it was: its HTML, and the script that has kept the header up to date for years */
document.body.innerHTML = `
  <header>
    <p>Basket: <strong id="count">0</strong> <button class="quiet" id="empty">Empty</button></p>
  </header>
  <h1>Border spade</h1>
  <div id="add-to-basket" data-product="spade"></div>
`;

document.addEventListener('basket:changed', (event) => {
  document.querySelector('#count')!.textContent = String((event as CustomEvent<{ count: number }>).detail.count);
});

document.querySelector('#empty')!.addEventListener('click', () => {
  document.dispatchEvent(new CustomEvent('basket:emptied'));
});
