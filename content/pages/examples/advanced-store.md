---
title: The advanced store
heading: The advanced store, part by part
description: The same shop with loading, optimistic saves, filters in the address, 10,000 rows, a checkout, guards, themes and tests.
layout: article
kind: example
capabilities:
  - fetching
  - cancelling-and-racing-requests
  - optimistic-updates-and-rollback
  - filters-in-the-url
  - large-lists
  - guards-and-redirects
  - not-found-and-error-pages
  - transitions
  - structured-data
  - validation-as-you-type-and-on-submit
  - modals
  - toasts
  - dropdowns
  - focus-management
  - announcements
  - css-variables-and-theming
  - prerendering
checked: 2026-12-26
related: [/examples/basic-store, /docs/recipes/optimistic-updates, /docs/recipes/filters-in-the-url, /docs/recipes/large-lists, /docs/guide/testing]
---

::app advanced-store

Try to break it. Open **Network** at the top of the shop, let every request fail, and add something to the basket. The number goes up at once, and a moment later it goes back down and a message says why.

This page explains the parts that took some thought, in the order in which they build on each other. The table above has a line in the code for every capability. If you have not read the [basic store](/examples/basic-store), start there: what it explains is not repeated.

## A server that is not there {#server}

The shop asks for its data as any shop does, with a path, a method, a body and an abort signal, and gets a `Response`. What answers is a file in the page:

| File | What it does |
| --- | --- |
| `backend/request.ts` | Has the shape of `fetch()`. Waits as long as the panel says, fails as often, and stops when it is aborted |
| `backend/server.ts` | Answers from `products.json`, and keeps the basket and the orders in the device's storage |

In a shop of your own, `request.ts` is `fetch()` and `server.ts` is your back end. One more line would change: the basket hears of another tab from the device's storage, and a real server has another way to tell.

`request.ts` also shows what `untrack()` is for. The products are loaded by an async computed, which follows every signal that is read while it runs, in the functions it calls too:

```ts file=src/app/backend/request.ts unchecked="part of the example app, which is built and tested as a whole"
const { delay, fails } = untrack(() => ({
  delay: Number(latency()),
  fails: Math.random() * 100 < Number(failureRate()),
}));
```

Without `untrack()`, moving a slider of the panel would load the products again.

## Loading the products {#loading}

Every filter is a signal, and `filters()` is the object of them that an address would have. The products follow:

```ts file=src/app/services/products.store.ts unchecked="part of the example app, which is built and tested as a whole"
export const products = computed(async (signal) =>
  api<Product[]>(`/products${href('/', filters()).slice(1)}`, { signal }),
);
```

There is no code for "search again", as a changed filter is reason enough. There is none for a slow answer to an old search either. When a newer run starts, the older one is aborted and its answer is dropped. The tests search for "cup" and then for "mug" over a slow connection, and the panel's counter shows one request cancelled.

On the page, `when()` is given the computed itself and shows the state it is in. While the first products load, twelve grey tiles as high as a card hold the place, so nothing moves when they come.

A failure has two forms, and the page shows both. A search that fails has nothing to show, and that is what the `failed` template is for. When the same products are read again and that fails, those on the page are still the latest known, and stay. `products.error()` is set in both cases, so the message and its "Try again" button stand outside:

```ts file=src/app/views/products.page.ts unchecked="part of the example app, which is built and tested as a whole"
(error) => html`
  <p class="failed" role="alert">
    ${error.message}. <button class="quiet" @click=${products.reload()}>Try again</button>
  </p>
`,
```

## Filters that live in the address {#filters}

A filtered list should survive a reload, and a link to it should show the same list. The route says what its address may hold, and of which type:

```ts file=src/app/routes.ts unchecked="part of the example app, which is built and tested as a whole"
search: {
  q: searchString(),
  category: searchOneOf(Object.keys(CATEGORIES)),
  sort: searchOneOf(Object.keys(SORTS)),
  max: searchNumber(),
  stock: searchFlag(),
  numbered: searchFlag(),
},
```

The page then needs two lines. The first takes the filters from the address as the page opens, and the second writes them back whenever one changes:

```ts file=src/app/views/products.page.ts unchecked="part of the example app, which is built and tested as a whole"
applyFilters(route.search);
effect(() => history.replaceState(history.state, '', href('/', filters())));
```

`applyFilters()` writes six signals. `batch()` makes one change of them, so the products are asked for once.

Thane has no debounce of its own. The search field holds its text in a `linked()` signal, `typed`, that starts from the search. An effect with a timer passes it on when the typing pauses:

```ts file=src/app/ui/filter-bar.component.ts unchecked="part of the example app, which is built and tested as a whole"
effect(() => {
  const text = typed();
  const timer = setTimeout(() => query(text), 250);
  onCleanup(() => clearTimeout(timer));
});
```

Each key runs the effect again, and `onCleanup()` clears the timer of the key before. When the "Clear" button empties the search, `typed` follows, because the search is where it starts from. That is why it is not a plain signal.

## Saves that show at once {#saving}

A change to the basket is these two lines, in an `action()`:

```ts file=src/app/services/basket.store.ts unchecked="part of the example app, which is built and tested as a whole"
basket.optimistic((shown) => withQuantity(shown, product, quantity), { key: product.id });
await send('PUT', `/basket/${product.id}`, { quantity });
```

`optimistic()` lays the new quantity over the basket that was loaded. The number in the header, the stepper on the card and the totals all read `basket`, so they show it without waiting. Then the request goes out. If it fails, the action ends with an error, and what was laid over is taken off again. The app keeps no copy of the old basket, so there is none to put back.

The `key` matters when somebody clicks twice. Two changes of one line are the same promise, so the later replaces the earlier, whichever save ends first.

What went wrong is told by the shell, as the visitor may be on another page by then. An `effect()` there reads `change.error()` and adds a message to the corner.

## Ten thousand rows {#large-list}

Switch on **All 10,000**. Thane has no virtual list, so every row is in the document, and `content-visibility: auto` in the stylesheet lets the browser skip those off the screen. A shop with a million rows would need pages instead.

What the rows cost is the first render. A change afterwards costs what it touches, and a counter above the list shows how many elements that was: a `MutationObserver` counts them, and not the app. Add one piece, and it says two. Take ten per cent off every tenth, and it says a thousand.

That took a decision. The server answers with new objects each time, so a list that was given them directly would write every row again. Here each row is a signal of its own, and is written only when the row has something else to show:

```ts file=src/app/ui/numbered-list.component.ts unchecked="part of the example app, which is built and tested as a whole"
const shown = untrack(() => row());
if (shown.inBasket !== inBasket || shown.product.price !== product.price) row({ product, inBasket });
return row;
```

For a list of twelve this would be effort for nothing, and the cards of the shop do without it.

## Pages, guards and what can go wrong {#routes}

Each page is loaded when it is first visited, by an `import()` in the route. Around that, the routes answer four questions:

- **May I be here?** The checkout has a guard. `canEnter` waits for the basket, and sends a visitor with an empty one to `/basket`.
- **Is there such a thing?** The product page loads its product before it shows. When that gives `null`, the not-found page shows at the same address.
- **Did it work?** When the load throws, or the guard, or the script of the page does not arrive, the error route shows what was thrown. Its "Try again" is a reload, as the address is the failed page's already.
- **Where was I?** The router restores the scroll position on the way back, and the filters are in the address, so the list is as you left it.

```ts file=src/app/routes.ts unchecked="part of the example app, which is built and tested as a whole"
canEnter: async () => (await basket.load()).length > 0 || '/basket',
```

The step from a card to its page is a view transition, which `mount()` is given as an option. The picture has the same `view-transition-name` in both places, and the browser moves it from one to the other.

A product's page also sets its own head: title, description, preview picture, price, and structured data for search engines. `setMeta()` takes them all. The price and the colour of the browser's bar are fields of the shop's own, which the routes declare in `customMeta`.

## The checkout {#checkout}

Thane has no form library, and the form is a file without a page: `services/checkout.form.ts`. Each field is a signal, and what is wrong with them is one computed. The rest is a question of manners: when to say it.

```ts file=src/app/services/checkout.form.ts unchecked="part of the example app, which is built and tested as a whole"
shown: (field: Field): string | undefined => (left().includes(field) ? errors()[field] : undefined),
```

Nobody wants to be told that their email is wrong after its first letter. An error shows once a field has been left, and goes at the key that puts it right. Sending the form counts as leaving every field, and moves the focus to the first one that needs attention.

The fields start from what you filled in last time, saved on the device. They are linked signals, since a computed could not be written, and a plain signal would not follow the saved details.

## Parts that are used again {#parts}

`Modal`, `Dropdown` and the toasts are components of the app and not of Thane. Content goes into them as fragments, by props named `body`, `actions` and `panel`.

The browser's `<dialog>` does most of a modal: it keeps the focus inside, closes on Escape and covers the page. The component adds a click beside it, and returns the focus to the button that opened it.

`confirm()` turns the modal into a question a handler can wait for:

```ts file=src/app/views/basket.page.ts unchecked="part of the example app, which is built and tested as a whole"
const yes = await confirm({
  title: 'Empty the basket?',
  text: `This takes out everything in it, for ${formatPrice(subtotal())}.`,
  yes: 'Empty it',
});
if (yes) await emptyBasket();
```

It mounts the dialog with `mount()`, waits for an answer, and takes it away with `unmount()`.

## For those who do not see it, or do not use a mouse {#accessibility}

- A live region in the shell says each change of the basket. What appears in the corner is read out from there, and not twice.
- After a change of page, the focus is on the new page's heading.
- "Add to basket" turns into a stepper when it is pressed. The button that had the focus is gone then, so the focus moves to the one that took its place.
- The one-key shortcuts can be switched off, for people whose software types for them.
- For visitors who asked their device for less motion, one page takes the place of another without an animation.

## What it weighs {#size}

The build prerenders the pages it can, so the list arrives with its products in the HTML, and each page's script is a file of its own. The [README](https://github.com/ThaneJS/thane-site/blob/master/content/examples/apps/advanced-store/README.md#size) has the size of each, and `bun run sizes` works it out again after a change.

## The tests {#tests}

The state is tested by `bun test`, without a browser: the form, the messages, the storage, and the mock server with its delays and failures. Playwright does what a visitor would, in Chrome: it searches, fails, undoes, checks out, and opens a second tab to see that the basket follows. Both are in [the repository](https://github.com/ThaneJS/thane-site/tree/master/content/examples/apps).

::prompt what="Add a wish list to a shop built like Marl's advanced store" details="A heart on each product card puts a piece on the list and takes it off. Save it through the API with an action and optimistic(), so that it shows at once and rolls back when the save fails. Give it a page of its own at /wishes, a count in the header and a message in the live region. Follow the way services/basket.store.ts does it, and add a unit test and an end-to-end test."
