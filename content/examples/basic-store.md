---
title: The basic store
heading: The basic store, file by file
description: A small shop in Thane, explained in reading order. Three pages, a basket that survives a reload, and a test for it.
layout: article
kind: example
capabilities:
  - defining-a-component
  - stores
  - lists-and-keys
  - conditionals
  - defining-routes
  - parameters-and-search-values
  - storage-on-the-device
  - scoped-and-global-styles
  - unit-tests-for-state
checked: 2026-12-27
related: [/examples/advanced-store, /examples/counter, /docs/guide/shared-state, /docs/guide/routing, /learn]
---

<ExampleApp id="basic-store" />

Marl sells twelve pieces of stoneware. You can look at them, put some in a basket, and find the basket as you left it tomorrow. The code is what you could write after the [tutorial](/learn): signals, components, a list with keys, a condition and a router. Read it in the order below, which is the order in which the app is built up.

## The start {#start}

The body of `index.html` is empty. `src/main.ts` fills it:

```ts title="src/main.ts" unchecked="part of the example app, which is built and tested as a whole"
registerGlobalStyles(styles);
markActiveLinks();
mount(Shell, { routes });
```

`registerGlobalStyles()` adds the one stylesheet that is for the whole document: colours, buttons, headings. `markActiveLinks()` gives the link to the current page `aria-current="page"`, which the shell's stylesheet underlines. `mount()` puts the shell on the page and starts the router.

The routes are a table from an address to a component:

```ts title="src/app/routes.ts" unchecked="part of the example app, which is built and tested as a whole"
export default defineRoutes({
  '/': { component: ProductsPage, meta: { title: 'Marl, a small pottery shop' } },
  '/products/:id': { component: ProductPage, meta: { title: 'A piece from Marl' } },
  '/basket': { component: BasketPage, meta: { title: 'Your basket at Marl' } },
  'notFound': { component: NotFoundPage, meta: { title: 'Not found' } },
});
```

The build reads this table. A page that asks for a parameter its address does not have is a type error from then on.

## The products {#products}

`src/app/products.json` holds the shop's data, and TypeScript checks it against the `Product` type where it is imported. Prices are in pence. A sum of whole numbers is exact, where `0.1 + 0.2` is not.

The pictures are data too. Each piece has an outline, a glaze and the height the glaze comes down to, and `ProductArt` draws them as an SVG. There is no image to load, and none to be missing.

## The basket {#basket}

This file is the heart of the app. All state is one signal, a record of how many there are of each product:

```ts title="src/app/stores/Basket.ts" unchecked="part of the example app, which is built and tested as a whole"
const quantities = signal(load());

export const lines = computed(() =>
  products
    .map((product) => ({ id: product.id, product, quantity: quantities()[product.id] ?? 0 }))
    .filter((line) => line.quantity > 0),
);
export const count = computed(() => lines().reduce((sum, line) => sum + line.quantity, 0));
export const subtotal = computed(() => lines().reduce((sum, line) => sum + line.quantity * line.product.price, 0));
export const delivery = computed(() => (subtotal() >= FREE_DELIVERY ? 0 : DELIVERY));
export const total = computed(() => subtotal() + delivery());
```

The lines, the count and the three amounts are not stored. Each `computed()` works its value out from the one before, so no amount can disagree with the lines. When you write a store of your own, look for the smallest thing that has to be remembered, and derive the rest.

`quantities` itself is not exported. Other files change it through two functions, and each writes a new object:

```ts title="src/app/stores/Basket.ts" unchecked="part of the example app, which is built and tested as a whole"
export const setQuantity = (id: string, quantity: number) => {
  quantities({ ...quantities(), [id]: Math.max(0, quantity) });
};
export const add = (id: string) => setQuantity(id, quantityOf(id) + 1);
```

An `effect()` saves the basket. It reads the signal, so it runs again after every change, wherever the change came from:

```ts title="src/app/stores/Basket.ts" unchecked="part of the example app, which is built and tested as a whole"
effect(() => {
  const text = JSON.stringify(quantities());
  try {
    localStorage.setItem(KEY, text);
  } catch {
    // The basket lasts as long as the page
  }
});
```

The `try` is needed. A browser with storage switched off throws when it is touched, and a full one throws when it is written. `load()`, which reads the saved basket at the start, has the same guard, since what it finds may be anything.

## The shell {#shell}

`src/app/components/Shell.ts` is what stays on screen while the pages change: the name, the links, the footer, and a `<router-outlet>` that the router puts each page into. The number beside "Basket" is there only when there is something to count:

```ts title="src/app/components/Shell.ts" unchecked="part of the example app, which is built and tested as a whole"
<a href="/basket">Basket ${when(count() > 0, html`<b class="count">${count()}</b>`)}</a>
```

The links are ordinary links. The router handles a click on one that leads to a route, and the page is changed without a load.

## The list of products {#list}

The first page is a heading and a list:

```ts title="src/app/pages/Products.ts" unchecked="part of the example app, which is built and tested as a whole"
<ul>
  ${repeat(products, (product) => html`<li>${ProductCard({ product })}</li>`, { key: 'id' })}
</ul>
```

Each card is a component with one prop. It reads the basket for itself, so the page above it neither knows nor passes on how many are in there:

```ts title="src/app/components/ProductCard.ts" unchecked="part of the example app, which is built and tested as a whole"
<button aria-label="Add to basket: ${props.product.name}" @click=${add(props.product.id)}>Add to basket</button>
${when(quantityOf(props.product.id) > 0, html`<span class="held">${quantityOf(props.product.id)} in basket</span>`)}
```

A page with twelve buttons that all say "Add to basket" is no help to somebody who hears it, so each has a label with the product's name. The label begins with the words on the button, which is what a person who speaks to their computer will say.

## A page with a parameter {#product}

`definePage()` names the address the page is for, and that is where the type of `route.params.id` comes from:

```ts title="src/app/pages/Product.ts" unchecked="part of the example app, which is built and tested as a whole"
export const ProductPage = definePage('/products/:id', ({ route }) => {
  const product = products.find((one) => one.id === route.params.id);
```

Anybody can type an address, so `product` may be missing. In the template, `when(product, (piece) => …)` shows the first template with `piece` known to be there, and the second one, "We have no such piece", otherwise.

## The basket page {#basket-page}

The longest template of the app is one condition with a list in it. Each line has its buttons, and its handlers call the store:

```ts title="src/app/pages/Basket.ts" unchecked="part of the example app, which is built and tested as a whole"
<button aria-label="One less" @click=${setQuantity(line.id, line.quantity - 1)}>−</button>
<output>${line.quantity}</output>
<button aria-label="One more" @click=${setQuantity(line.id, line.quantity + 1)}>+</button>
```

At nought a line fails the store's filter, so its row goes. When the last one has gone, the condition shows "It is empty" instead. No code on the page handles either case.

## The styles {#styles}

A component's stylesheet is a file beside it, or a `css` template in it when it is short. Either way its rules apply inside that component, so `h2` in the card's stylesheet leaves the headings of the basket page alone. They do reach the components it holds: a rule for `svg` in the card would apply to `ProductArt` as well.

Colours are CSS variables in `src/styles.css`, each with a light and a dark value from `light-dark()`, and no component knows which theme is on.

## The test {#test}

State in a plain file is tested as one, without a browser and without the compiler:

```ts title="tests/Basket.test.ts" unchecked="part of the example app, which is built and tested as a whole"
test('delivery is free from £60', () => {
  add('espresso-cup');
  expect([subtotal(), delivery(), total()]).toEqual([1400, 450, 1850]);
  setQuantity('espresso-cup', 5);
  expect([subtotal(), delivery(), total()]).toEqual([7000, 0, 7000]);
});
```

`bun test` runs it. What a visitor does with the pages is tested in a real browser, by [`basic-store.spec.ts`](https://github.com/ThaneJS/thane-site/blob/master/tests/apps/basic-store.spec.ts).

## The same shop in React {#react}

[`basic-store-react`](https://github.com/ThaneJS/thane-site/tree/master/data/examples/apps/basic-store-react) has the same features, markup, styles and data in React 19, with Vite and React Router. Open two files of the same name side by side. The largest difference is the basket: there it is a context, with a provider around the app and a hook to read it.

## What to change first {#next}

- Add a "Remove everything" button to the basket page, with a function in the store that empties it.
- Sort the list by price, with a signal for the order and a `computed()` for the sorted products.
- Read the [advanced store](/examples/advanced-store), which is this shop with loading, saving, filters and a checkout.

<CopyPrompt what="Build a small shop like Marl" details="Use the structure of the basic store: src/app/models for types, src/app/stores for state in plain files, src/app/components for components and src/app/pages for pages. Keep one signal for the basket and derive the lines and the totals from it. Save it on the device, and keep working when storage is switched off. Ask me what the shop sells before you start." />
