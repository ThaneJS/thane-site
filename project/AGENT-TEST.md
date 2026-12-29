# Can an agent build an app from the site alone?

The spec asks for this test (§15, test 3). A coding agent that has not seen this repository gets the site's addresses
and a brief. What it builds has to pass the browser tests of an app that we wrote ourselves.

Run it again when a guide, `llms.txt` or the version of Thane changes.

## How to run it

1. Build the site and start it: `bun run build`, then `bun run serve`. Stop any older server first. The first run was
   spoilt in part by a server that had been running since before `/AGENTS.md` had a rule of its own.
2. Make an empty folder outside this repository, with the brief below and a `products.json`, which holds the list in
   `content/examples/apps/basic-store/src/app/services/Products.ts`. The agent may not read this repository or the source of Thane.
3. Tell it that the documentation is at `http://localhost:4321/llms.txt`, and that `bun run check` and `bun run build`
   have to pass. Ask it to write down what it looked for and did not find.
4. Run the tests of the store against its app:

   ```
   APP=/path/to/its/app bun run test:apps basic-store
   ```

5. Record the result here, and fix the pages it names.

## The brief

> A small pottery shop, "Marl". An app in the browser, made with the UI framework Thane. It has no server: the products
> are in `products.json` (prices in pence), and the basket is kept on the visitor's device.
>
> **Pages**
>
> - `/`: the title of the document is "Marl, a small pottery shop". All products as a list. Each is one list item with
>   the name as a link to its page, the price and size, and a button whose accessible name is "Add to basket: \<name\>".
>   When some are in the basket, the item says "2 in basket".
> - `/products/<id>`: the name as the only h1, the text "£64.00, 700 ml", the description, and a button "Add to
>   basket". When some are in the basket it says "1 in your basket". For an id that does not exist: "We have no such
>   piece."
> - `/basket`: a list item for each piece. The quantity is a group named "Quantity of \<name\>" with the buttons "One
>   less" and "One more" and the number in an element with role status. A button "Remove \<name\>". The header of the
>   page says how many there are: "4 pieces" ("1 piece"). A description list has the sum of the pieces, the delivery and
>   the total, in that order. Delivery is £4.50, and "Free" from £60. One less than one removes the piece. Empty: "It is
>   empty."
> - Any other address: an h1 "There is no page here".
>
> **On every page**
>
> - A header with links to the shop and to the basket. The basket's link reads "Basket", and "Basket 3" with three in
>   it.
> - Moving between pages does not load the document again.
>
> **The basket**
>
> - It is saved in localStorage under the key `marl-basket`, and is there after a reload.
> - What was saved may be broken text: the basket is then empty. Where storage is switched off (reading
>   `window.localStorage` throws), the shop works for as long as the page is open.
>
> Simple styles that look tidy in a wide window and on a phone. Use the folders `src/app/models`, `services`, `ui` and
> `views`. `bun run check` and `bun run build` have to pass.

## Results

| Date       | Thane | Agent                   | First `thane check` | Tests of the store | Tokens  | Tool calls | Time  |
| ---------- | ----- | ----------------------- | ------------------- | ------------------ | ------- | ---------- | ----- |
| 2026-12-27 | 0.3.0 | A large model, one run  | Passed              | 7 of 7             | 183,775 | 33         | 235 s |

One run shows that the pages are enough. It says nothing about how often, or how this compares with another framework:
`/benchmarks` has those numbers, from many sessions.

What it did not find at once on 2026-12-27, and what was done:

| It looked for                                             | Now                                                               |
| --------------------------------------------------------- | ----------------------------------------------------------------- |
| The guide at `/AGENTS.md`: an old server gave another page | A browser test compares the two addresses                         |
| `/llms-small.txt` in `llms.txt`                           | Named beside `/AGENTS.md`                                         |
| How to import JSON, in the page about the project's folders | A passage there, with a link to the recipe                        |
| Whether a prop follows a call with an argument            | A passage in the guide about props                                |
| A page for something that does not exist, with its own text | A section in the guide about routing                              |
