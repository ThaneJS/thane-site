---
title: Save state on the device
heading: Save state on the device in Thane
description: A signal that survives a reload. One helper reads localStorage, writes each change, checks what it finds, and follows the other tabs.
group: App concerns
order: 2040
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`useLocalStorage` from a hooks library, or the `persist` middleware of Zustand."
  vue: "`useLocalStorage` from VueUse, or `pinia-plugin-persistedstate`."
  svelte: "`PersistedState` from `runed`, or a `$state` with an `$effect` that writes."
  solid: "`makePersisted` from `@solid-primitives/storage`."
  angular: "A service whose `effect()` writes to `localStorage`."
related: [/docs/guide/shared-state, /docs/guide/effects, /docs/recipes/dark-theme, /docs/recipes/offline-use]
---

A packing list that is empty after a reload is no help. Pack an umbrella, reload this page, and it is still packed:

<Example id="save-on-the-device" />

## How it works {#how-it-works}

`savedSignal()` gives you an ordinary signal. Whoever reads or writes it does not know that it is kept. The packing store is three lines, and the component has nothing about storage in it.

1. **It starts from what is stored.** `read()` parses the text and hands it to `isValid`. Last year's version of your app may have written something else under that key, and so may the user. What does not fit is replaced by the start value.
2. **An `effect()` writes.** It runs again after each change, wherever the change came from.
3. **`storage` brings the other tabs.** The browser sends this event to every tab of the site but the one that wrote. Open the page twice, and both have the same list.

The two `try` blocks are not for show. Reading `localStorage` throws when a visitor has blocked storage for the site, and writing throws when it is full. A list that is forgotten is a pity, and a page that does not start is worse.

The helper makes its effect outside a component, at the top of a store, so both live as long as the page does.

## Variations {#variations}

### For this tab only {#for-this-tab}

`sessionStorage` has the same methods. It is emptied when the tab is closed, and two tabs do not share it. That suits a half-filled form. Leave the `storage` listener out then.

### Another shape in the next version {#versions}

Put a number in the key, `packing-list-2`, when the shape changes. Read the old key once if the data is worth taking along.

### Large or many things {#indexeddb}

`localStorage` holds about 5 MB for a site, as text, and the page waits for each write. For photos, or for a thousand notes, use IndexedDB. Its calls are asynchronous, so load from it in a `computed(async …)` and write to it in an `action()`, as you would with a server.

### Keep it on the server too {#on-the-server}

What is stored here is on one device, and gone when the user clears the browser's data. Data that would be missed belongs to an account.

## Pitfalls {#pitfalls}

- **Nothing secret.** Every script on the page reads this storage. Sessions belong in [a cookie that no script can read](/docs/recipes/authentication).
- **One key for one thing.** Two apps on one domain share the storage. A prefix such as `shop:` keeps them apart.
- **A write on each key of a text field is a lot of writes.** They are fast for small values. For a long text, [wait until the typing stops](/docs/recipes/debounce-an-input).
- **A prerendered page is made without it.** The build sees an empty storage, so the page first shows the start value.

## Accessibility {#accessibility}

Each button reads "Unpack" on the screen, and its `aria-label` adds what: "Unpack Umbrella". Without it, a screen reader's list of buttons is the same word many times.
