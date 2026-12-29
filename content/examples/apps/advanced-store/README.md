# Advanced store

The [basic store](../basic-store) again, with everything a real shop asks of a framework: loading and failed states,
saves that show at once and roll back, filters in the address, a list of 10,000 rows, a checkout with validation,
guards, structured data, two themes, prerendered pages and tests.

```sh
bun install
bun run dev      # http://localhost:4200
bun run check    # type errors and Thane's own rules
bun run test     # the state, without a browser
bun run build    # dist/, ready for any static host, with a page's content in its HTML where it can be
bun run sizes    # what the build weighs
```

There is no server. `src/app/backend/Server.ts` answers the requests from a JSON file, in the page, and keeps the basket
and the orders in the device's storage. The **Network** button at the top of the page makes it slow, or makes it fail.
In a shop of your own, `src/app/backend/Request.ts` is `fetch()`, and the basket needs another way to hear of a second tab
than the device's storage.

## Reading order

| Folder                             | What is in it                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| `src/main.ts`, `src/app/routes.ts` | The start, the addresses, and what the head of each page says                             |
| `src/app/models/`                  | The types, and the rules that need no framework: prices, deliveries, lines                |
| `src/app/stores/`                  | The state: the products, the basket, the orders, the checkout form, preferences, messages |
| `src/app/services/`                | What the state uses: prices as text, keys, and the device's storage                       |
| `src/app/components/`              | The parts: modal, dropdown, toasts, field, stepper, cards, the 10,000 rows                |
| `src/app/pages/`                   | The pages                                                                                 |
| `src/app/backend/`                 | The mock server                                                                           |
| `tests/`                           | Unit tests of the state, for `bun test`                                                   |

A comment that begins with `// covers:` marks the line that shows a capability, and `coverage.json` lists them all.
Where Thane has no feature for something, the code uses the documented pattern and says so: a debounce is a timer in an
effect, a saved signal is an effect that writes to storage, a form is a signal for each field, and a long list relies on
`content-visibility`.

## Size

What a browser loads, from `bun run build` with Thane 0.4.0, on 27 December 2026. The styles are in the scripts.
The preview pictures and the fallback page `200.html` are not counted.

<!-- sizes -->

| What                                               | Files | As it is |    gzip |  brotli |
| -------------------------------------------------- | ----: | -------: | ------: | ------: |
| The list, with its products in the HTML            |     1 |  24.7 KB |  5.9 KB |  4.9 KB |
| The scripts of that first page, with their styles  |     6 |  68.1 KB | 29.0 KB | 25.3 KB |
| More for `basket.page`, when it is first opened    |     2 |   6.7 KB |  2.9 KB |  2.5 KB |
| More for `checkout.page`, when it is first opened  |     2 |   8.3 KB |  3.6 KB |  3.1 KB |
| More for `error.page`, when it is first opened     |     1 |   0.6 KB |  0.4 KB |  0.3 KB |
| More for `not-found.page`, when it is first opened |     1 |   0.4 KB |  0.3 KB |  0.3 KB |
| More for `order.page`, when it is first opened     |     2 |   2.8 KB |  1.5 KB |  1.3 KB |
| More for `product.page`, when it is first opened   |     1 |   2.4 KB |  1.3 KB |  1.1 KB |

<!-- /sizes -->
