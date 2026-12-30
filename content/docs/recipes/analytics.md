---
title: Count visits and events
heading: Analytics in a Thane app
description: Pages of the app change without a page load, so a script that counts loads counts one. An effect that reads the path counts them all.
group: App concerns
order: 2080
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`useLocation` in an effect, or `usePathname` in Next.js."
  vue: "`router.afterEach`."
  svelte: "`afterNavigate` from `$app/navigation`."
  solid: "`useLocation` in a `createEffect`."
  angular: "`router.events` filtered for `NavigationEnd`."
related: [/docs/reference/current-path, /docs/guide/effects, /docs/reference/untrack, /docs/guide/routing]
---

An analytics script counts a visit when it loads. In an app with routes it loads once, and the five pages that somebody then looks at are never counted.

<Example id="analytics" />

Follow the links, go back, and add a tea. The list shows what would have been sent.

## How it works {#how-it-works}

**`currentPath()` is state.** It is the path of the page on screen. The effect reads it, so it runs once for the first page and again for each other one, whether a link, `navigate()` or the back button brought it about.

**Sending is not followed.** `track()` reads the list of what was sent, as it adds to it. Read inside the effect, the list would become something the effect waits for, and each entry would lead to the next one. `untrack()` runs the function without that. A `track()` that only sends does not need it, and it does no harm.

**It starts in `main.ts`**, before `mount()`, and belongs to no component. So it lives as long as the page does.

An event of your own is a call in the handler of the click. A sentence about what somebody did, "add to basket", is worth more later than the id of a button.

## Variations {#variations}

### Send it {#send-it}

`sendBeacon()` hands the data to the browser, which delivers it also when the user leaves the page at that moment:

```ts title="src/app/stores/Analytics.ts" unchecked="it talks to the reader's own server"
export const track = (name: string, details: string) =>
  navigator.sendBeacon('/api/analytics', JSON.stringify({ name, details }));
```

### A service's script {#a-service}

Most services have a function for this, such as `gtag('event', 'page_view', …)` or `plausible('pageview')`. Call it where `track('visit', …)` stands, and turn off its own counting of the first page. Otherwise that one is counted twice.

### Ask first {#ask-first}

Where consent is needed, keep it in a signal, and read it first in the effect. The effect then runs when consent is given, and counts the page on screen from there on:

```ts unchecked="a part of a store, with the consent of another one"
effect(() => {
  if (!consent()) return;
  const path = currentPath();
  untrack(() => track('visit', path));
});
```

Load the service's script in the same moment, with `import()` or a `<script>` that you add, and not before.

## Pitfalls {#pitfalls}

- **The title is still the old one.** When the path changes, the head of the new page has not been written yet, and `document.title` names the page before. Send the path.
- **A path can hold personal data.** `/customers/ada-lovelace` says who was looked at. Cut off what identifies a person before you send it.
- **The query is not in the path.** `/teas?sort=price` and `/teas` are the same visit here, which is mostly what you want.
- **A prerendering build would count itself.** It opens each page in a browser. The request reaches nobody, as the build's browser is cut off from the network.
