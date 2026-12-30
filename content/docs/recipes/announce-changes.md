---
title: Announce changes to screen readers
heading: Announce changes to a screen reader in Thane
description: One region with the role status, a store that fills it, and a way to say the same sentence twice.
group: Accessibility
order: 1410
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [aria-live, live region, status message, announcer, screen reader]
comingFrom:
  react: "`announce` of `@react-aria/live-announcer`, or a `<div aria-live>` fed by state."
  vue: "`useAnnouncer` of `@vue-a11y/announcer`, or a `<div aria-live>` bound to a `ref`."
  svelte: "A `<div aria-live>` bound to `$state`; SvelteKit has one for navigation."
  solid: "A `<div aria-live>` bound to a signal."
  angular: "`LiveAnnouncer` of the CDK."
related: [/docs/recipes/toast, /docs/recipes/manage-focus, /docs/guide/shared-state, /docs/guide/accessibility]
---

Move a tea down, and everyone who looks at the list sees what happened. Everyone who listens to it hears nothing, because the focus stayed on the button. A sentence in a `role="status"` region is read aloud without moving anybody.

<Example id="announce-changes" />

In an app you would hide that line from view. Here it stays, so that you can read what is being said.

## How it works {#how-it-works}

**There is one region, in the shell.** `Announcer` is mounted with the app and is empty until there is something to say. `announce()` can be called from any file that imports it.

**The same sentence twice is still news.** Press "down" on the last tea two times, and the sentence does not change. A signal that is given its own value again tells nobody, and the page stays as it is. So `announce` empties the region first, and writes the sentence 50 ms later.

**Say the result.** "Assam is number 2 of 3" answers the question a listener has. "Moved" does not.

There is one more line in `move`, and it is about the keyboard. The rows are keyed, so the tea keeps its element when it changes places. An element that is moved in the document loses the focus, and `.focus()` on the pressed button brings it back.

## Variations {#variations}

### Text that is on the page anyway {#text-on-the-page}

A count of results is useful to everybody. Give the element that shows it the role, and there is no second text to keep in step:

<Example id="announce-changes-status" />

It is read after a pause in the typing, as `status` is polite. Seven lines of results are not read with it, because they are outside the region.

### What cannot wait {#what-cannot-wait}

`role="alert"` interrupts. It suits a payment that failed or a session that is about to end. Unlike `status`, it also works for an element that is added together with its text, so `when()` around a `<p role="alert">` is fine.

### Read it, and do not show it {#hide-it}

`display: none` hides a region from screen readers as well. This rule only hides it from view:

```css title="src/global.css"
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

## Pitfalls {#pitfalls}

**A region that arrives with its text.** A screen reader watches the regions it knows. Render the element first and fill it later, and never put `when()` around a `role="status"`.

**Everything at once.** Three sentences in the same moment become one, or none. If a change has several results, make one sentence of them.

**A whole list as a region.** With `role="status"` on the `<ol>`, every move would read the complete list. Keep regions as small as one sentence.

## Accessibility {#accessibility}

This is what criterion [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) of WCAG 2.2 asks for: a message about a result can be found by assistive technology without getting the focus. Try it with a real one. NVDA on Windows is free, and macOS has VoiceOver built in.
