import type { Page } from '@playwright/test';
import { expect, testOf } from './app.js';

const test = testOf('advanced-store');
test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** Sets the panel at the top of the page: how long an answer takes, and how many in a hundred fail */
const network = async (page: Page, set: { latency?: number; failures?: number }): Promise<void> => {
  await page.getByRole('button', { name: 'Network' }).click();
  if (set.latency !== undefined) await page.getByLabel('Each answer takes').fill(String(set.latency));
  if (set.failures !== undefined) await page.getByLabel('Requests that fail').fill(String(set.failures));
  await page.keyboard.press('Escape');
};
const basketLink = (page: Page) => page.getByRole('link', { name: /^Basket/ });
const add = (page: Page, name: string) => page.getByRole('button', { name: `Add to basket: ${name}` });
const messages = (page: Page) => page.locator('p').filter({ hasText: /added|removed|Your basket is as it was/ });
const cards = (page: Page) => page.getByRole('main').getByRole('listitem');
/** The server says which pieces it was asked for last, in the order of the page */
const names = (page: Page) => cards(page).getByRole('heading').allInnerTexts();

test.describe('Loaded data', () => {
  test('shows that it loads, then the pieces, and says when none is found', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await network(page, { latency: 800 });
    await page.getByLabel('Search').fill('lamp');
    await expect(page.getByText('Looking…')).toBeVisible();
    await expect(page.getByText('No piece is like that.')).toBeVisible();
  });

  test('says that a load failed, and loads again', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await network(page, { failures: 100 });
    await page.getByLabel('Search').fill('bowl');
    await expect(page.getByRole('alert')).toContainText('The shop did not answer.');

    await network(page, { failures: 0 });
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(cards(page)).toHaveCount(2);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('cancels a request that a newer one has overtaken', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await network(page, { latency: 700 });
    await page.getByLabel('Search').fill('cup');
    await page.waitForTimeout(400);
    await page.getByLabel('Search').fill('mug');
    await expect(cards(page)).toHaveCount(1);
    expect(await names(page)).toEqual(['Breakfast mug']);

    await page.getByRole('button', { name: 'Network' }).click();
    await expect(page.getByText(/1 cancelled/)).toBeVisible();
  });
});

test.describe('Search and filters', () => {
  test('keeps the filters in the address, and finds them there', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Search').fill('bowl');
    await page.getByLabel('Sort by').selectOption('Price, highest first');
    await page.getByLabel('In stock').check();
    await expect(page).toHaveURL('/?q=bowl&sort=dearest&stock=');
    await expect(cards(page)).toHaveCount(2);

    await page.reload();
    await expect(page.getByLabel('Search')).toHaveValue('bowl');
    await expect(page.getByLabel('Sort by')).toHaveValue('dearest');
    await expect(cards(page)).toHaveCount(2);
    expect(await names(page)).toEqual(['Soup bowl', 'Tea bowl']);

    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page).toHaveURL('/');
    await expect(cards(page)).toHaveCount(12);
    await expect(page.getByLabel('Search')).toHaveValue('');
  });

  test('searches when the typing pauses, and not at each key', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await page.getByLabel('Search').pressSequentially('teapot', { delay: 40 });
    await expect(cards(page)).toHaveCount(1);
    await page.getByRole('button', { name: 'Network' }).click();
    // The products, the basket, and one search
    await expect(page.getByText('3 answered, 0 cancelled')).toBeVisible();
  });

  test('comes back to the list as it was left', async ({ page }) => {
    await page.goto('/?category=home');
    await cards(page).getByRole('link').last().click();
    await expect(page).toHaveURL(/\/products\//);
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page).toHaveURL('/?category=home');
    await expect(page.getByLabel('Show')).toHaveValue('home');
  });
});

test.describe('Saving', () => {
  test('shows a new number at once, and keeps it', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await network(page, { latency: 1000 });
    await add(page, 'Espresso cup').click();
    // The save takes a second: what is seen before that is the promise of it
    await expect(basketLink(page)).toContainText('1', { timeout: 500 });
    await expect(page.getByText('Espresso cup added. 1 piece in the basket').first()).toBeVisible();

    await page.reload();
    await expect(basketLink(page)).toContainText('1');
  });

  test('takes a change back when the save fails, and says so', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await network(page, { latency: 600, failures: 100 });
    await add(page, 'Salt jar').click();
    await expect(basketLink(page)).toContainText('1', { timeout: 400 });
    await expect(messages(page).filter({ hasText: 'Your basket is as it was' }).first()).toBeVisible();
    await expect(add(page, 'Salt jar')).toBeVisible();
    await expect(basketLink(page)).toHaveText('Basket');
  });

  test('undoes a removal', async ({ page }) => {
    await page.goto('/');
    await add(page, 'Milk jug').click();
    await expect(messages(page).first()).toBeVisible();
    await basketLink(page).click();
    await page.getByRole('button', { name: 'Remove Milk jug' }).click();
    await expect(page.getByText('It is empty.')).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('link', { name: 'Milk jug' })).toBeVisible();
  });
});

test('Large lists: 10,000 rows, of which a change touches its own', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('switch', { name: 'All 10,000' }).check();
  const rows = page.locator('main li');
  await expect(rows).toHaveCount(10_000);
  const touched = page.locator('main [role=status] b');

  await rows.nth(2).getByText('Add', { exact: true }).click();
  await expect(rows.nth(2)).toContainText('1 in basket');
  expect(Number(await touched.innerText())).toBeLessThan(5);

  await page.getByText('10% off every tenth').click();
  await expect(touched).toHaveText('1,000');
  await page.locator('#q').fill('teapot for two no. 4');
  await page.locator('#sort').selectOption('name');
  await expect(rows.first()).toContainText('Teapot for two no. 4');
});

test.describe('Routing', () => {
  test('keeps an empty basket out of the checkout, and lets a full one in', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page).toHaveURL('/basket');
    await page.goto('/products/tea-bowl');
    await add(page, 'Tea bowl').click();
    await expect(messages(page).first()).toBeVisible();
    await page.goto('/checkout');
    await expect(page).toHaveURL('/checkout');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Checkout');
  });

  test('sends an old address on, and has a page for one it does not know', async ({ page }) => {
    await page.goto('/cart');
    await expect(page).toHaveURL('/basket');
    for (const address of ['/nowhere', '/products/lamp', '/orders/M1']) {
      await page.goto(address);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('There is no page here');
      await expect(page.getByText(address)).toBeVisible();
    }
  });

  test('shows the error route when a page cannot load', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await network(page, { failures: 100 });
    await page.getByRole('link', { name: 'Milk jug' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page did not load');
    await expect(page.getByRole('alert')).toContainText('The shop did not answer');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Milk jug');
  });

  test('restores the scroll position on the way back', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await page.getByRole('link', { name: 'Herb planter' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Herb planter');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page).toHaveURL('/');
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
  });
});

test('Head data: each page has its own, and a product its structured data', async ({ page }) => {
  const content = (selector: string) => page.locator(`head ${selector}`).getAttribute('content');
  await page.goto('/');
  await expect(page).toHaveTitle('Marl, a small pottery shop');
  await page.getByRole('link', { name: 'Butter dish' }).click();
  await expect(page).toHaveTitle('Butter dish | Marl');
  expect(await content('meta[name=description]')).toContain('The lid keeps');
  expect(await content('meta[property="og:image"]')).toBe('https://marl.example/previews/butter-dish.png');
  expect(await content('meta[property="product:price:amount"]')).toBe('38.00');
  expect((await page.request.get('/previews/butter-dish.png')).headers()['content-type']).toBe('image/png');

  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '');
  expect(data).toMatchObject({ '@type': 'Product', 'name': 'Butter dish', 'offers': { price: '38.00' } });

  await page.goto('/basket');
  await expect(page).toHaveTitle('Basket | Marl');
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test.describe('Checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products/soup-bowl');
    await add(page, 'Soup bowl').click();
    await expect(messages(page).first()).toBeVisible();
    await page.goto('/checkout');
  });

  test('says what is wrong when a field is left, and when the form is sent', async ({ page }) => {
    const email = page.getByLabel('Email');
    await email.fill('ada@example');
    await expect(page.getByText('An email address looks like')).toHaveCount(0);
    await email.blur();
    await expect(page.getByText('An email address looks like')).toBeVisible();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await email.fill('ada@example.com');
    await expect(page.getByText('An email address looks like')).toHaveCount(0);

    await page.getByRole('button', { name: 'Place the order' }).click();
    await expect(page.getByText('Enter your name')).toBeVisible();
    await expect(page.getByLabel('Name')).toBeFocused();
    await expect(page).toHaveURL('/checkout');
  });

  test('places the order, empties the basket and remembers the details', async ({ page }) => {
    await page.getByLabel('Name').fill('Ada Byron');
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Address').fill('1 Shore');
    await page.getByLabel('Postcode').fill('eh6 7jw');
    await page.getByLabel('Express').check();
    await expect(page.getByRole('definition').last()).toHaveText('£33.50');
    await page.getByRole('button', { name: 'Place the order' }).click();
    await expect(page).toHaveURL('/orders/M1001');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Thank you, Ada Byron');
    await expect(basketLink(page)).toHaveText('Basket');

    await page.reload();
    await expect(page.getByText('1 × Soup bowl')).toBeVisible();
    await page.goto('/products/tea-bowl');
    await add(page, 'Tea bowl').click();
    await expect(messages(page).first()).toBeVisible();
    await page.goto('/checkout');
    await expect(page.getByLabel('Postcode')).toHaveValue('EH6 7JW');
  });

  test('keeps what was typed when the order fails', async ({ page }) => {
    await page.getByLabel('Name').fill('Ada Byron');
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Collect').check();
    await expect(page.getByLabel('Address')).toHaveCount(0);
    await network(page, { failures: 100 });
    await page.getByRole('button', { name: 'Place the order' }).click();
    await expect(page.getByRole('alert')).toContainText('Nothing was ordered: try again.');
    await expect(page.getByLabel('Name')).toHaveValue('Ada Byron');
  });
});

test.describe('Keyboard and focus', () => {
  test('goes to the pages by their keys, and not from inside a field', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(12);
    await page.keyboard.press('/');
    await expect(page.getByLabel('Search')).toBeFocused();
    await page.keyboard.type('b');
    await expect(page.getByLabel('Search')).toHaveValue('b');
    await page.getByLabel('Search').blur();
    await page.keyboard.press('b');
    await expect(page).toHaveURL('/basket');
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  });

  test('keeps the focus in a dialog, and gives it back', async ({ page }) => {
    await page.goto('/');
    const opener = page.getByRole('button', { name: 'Keyboard shortcuts' });
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test('puts the focus on the button that takes the place of another', async ({ page }) => {
    await page.goto('/');
    await add(page, 'Dinner plate').press('Enter');
    const plate = page.getByRole('group', { name: 'Quantity of Dinner plate' });
    await expect(plate.getByRole('button', { name: 'One more' })).toBeFocused();
    await plate.getByRole('button', { name: 'One less' }).press('Enter');
    await expect(add(page, 'Dinner plate')).toBeFocused();
  });

  test('asks before it empties the basket', async ({ page }) => {
    await page.goto('/products/teapot');
    await add(page, 'Teapot for two').click();
    await expect(messages(page).first()).toBeVisible();
    await page.goto('/basket');
    const empty = page.getByRole('button', { name: 'Empty the basket' });
    await empty.click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(empty).toBeFocused();
    await empty.click();
    await page.getByRole('button', { name: 'Empty it' }).click();
    await expect(page.getByText('It is empty.')).toBeVisible();
  });

  test('closes a dropdown on Escape and on a click beside it', async ({ page }) => {
    await page.goto('/');
    const theme = page.getByRole('button', { name: 'Theme' });
    await theme.click();
    await page.getByLabel('Dark').check();
    await page.keyboard.press('Escape');
    await expect(theme).toHaveAttribute('aria-expanded', 'false');
    await expect(theme).toBeFocused();
    await theme.click();
    await page.getByRole('heading', { level: 1 }).click();
    await expect(theme).toHaveAttribute('aria-expanded', 'false');
  });
});

test('Theming: a chosen theme stays, whatever the device has', async ({ page }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  await page.goto('/');
  const light = await background();
  await page.getByRole('button', { name: 'Theme' }).click();
  await page.getByLabel('Dark').check();
  await expect.poll(background).not.toBe(light);
  const dark = await background();
  await page.reload();
  await expect.poll(background).toBe(dark);
});

test('Persistence: two tabs have one basket', async ({ page, context }) => {
  await page.goto('/');
  await expect(cards(page)).toHaveCount(12);
  const other = await context.newPage();
  await other.goto('/products/bud-vase');
  await add(other, 'Bud vase').click();
  await expect(basketLink(page)).toContainText('1');
});

test('Accessibility: a change of the basket is announced', async ({ page }) => {
  await page.goto('/');
  await add(page, 'Tea bowl').click();
  await expect(page.locator('p.unseen[role=status]')).toHaveText('Tea bowl added. 1 piece in the basket');
  await page.getByRole('button', { name: 'One more' }).click();
  await expect(page.locator('p.unseen[role=status]')).toHaveText('Tea bowl: 2. 2 pieces in the basket');
  await expect(basketLink(page)).toHaveText(/2$/);
});

test('works where storage is switched off', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('Storage is switched off');
      },
    });
  });
  await page.goto('/');
  await add(page, 'Tea bowl').click();
  await expect(messages(page).first()).toBeVisible();
  await basketLink(page).click();
  await expect(page.getByRole('link', { name: 'Tea bowl' })).toBeVisible();
});

test('Delivery: the shop is in the page before any script runs', async ({ page }) => {
  const html = await (await page.request.get('/')).text();
  expect(html).toContain('Teapot for two');
  expect(html).toContain('<title>Marl, a small pottery shop</title>');
});
