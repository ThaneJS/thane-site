import { expect, testOf } from './app.js';

const test = testOf('basic-store');

test('lists the products, each with a link to its page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Marl, a small pottery shop');
  await expect(page.getByRole('listitem')).toHaveCount(12);

  await page.getByRole('link', { name: 'Teapot for two' }).click();
  await expect(page).toHaveURL('/products/teapot');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Teapot for two');
  await expect(page.getByText('£64.00, 700 ml')).toBeVisible();
});

test('counts what is added, on the card and in the header', async ({ page }) => {
  await page.goto('/');
  const basket = page.getByRole('link', { name: /^Basket/ });
  await expect(basket).toHaveText('Basket');

  const add = page.getByRole('button', { name: 'Add to basket: Espresso cup' });
  await add.click();
  await add.click();
  await expect(basket).toHaveText('Basket 2');
  await expect(page.getByRole('listitem').filter({ hasText: 'Espresso cup' })).toContainText('2 in basket');

  await page.goto('/products/milk-jug');
  await page.getByRole('button', { name: 'Add to basket' }).click();
  await expect(basket).toHaveText('Basket 3');
  await expect(page.getByText('1 in your basket')).toBeVisible();
});

test('changes quantities, removes a piece and works out the totals', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add to basket: Espresso cup' }).click();
  await page.getByRole('button', { name: 'Add to basket: Soup bowl' }).click();
  await page.getByRole('link', { name: /^Basket/ }).click();

  const total = page.getByRole('definition').last();
  await expect(total).toHaveText('£42.50');

  const cups = page.getByRole('group', { name: 'Quantity of Espresso cup' });
  await cups.getByRole('button', { name: 'One more' }).click();
  await cups.getByRole('button', { name: 'One more' }).click();
  await expect(cups.getByRole('status')).toHaveText('3');
  await expect(page.getByText('4 pieces')).toBeVisible();
  // £42 of cups and £24 of bowls: delivery is free
  await expect(page.getByRole('definition').nth(1)).toHaveText('Free');
  await expect(total).toHaveText('£66.00');

  await page.getByRole('button', { name: 'Remove Soup bowl' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(total).toHaveText('£46.50');

  for (const quantity of ['2', '1']) {
    await cups.getByRole('button', { name: 'One less' }).click();
    await expect(cups.getByRole('status')).toHaveText(quantity);
  }
  await cups.getByRole('button', { name: 'One less' }).click();
  await expect(page.getByText('It is empty.')).toBeVisible();
});

test('keeps the basket through a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add to basket: Bud vase' }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: /^Basket/ })).toHaveText('Basket 1');
});

test('starts with an empty basket when what was saved cannot be read', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('marl-basket', '{'));
  await page.goto('/basket');
  await expect(page.getByText('It is empty.')).toBeVisible();
});

test('works where storage is switched off', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('Access is denied', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Add to basket: Tea bowl' }).click();
  await expect(page.getByRole('link', { name: /^Basket/ })).toHaveText('Basket 1');
});

test('says so for an address without a page, and for a piece it does not have', async ({ page }) => {
  await page.goto('/pots');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('There is no page here');
  await page.goto('/products/gravy-boat');
  await expect(page.getByText('We have no such piece.')).toBeVisible();
});
