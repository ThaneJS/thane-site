---
title: Recursive components
heading: A component that contains itself in Thane
description: Threads, folders and menus nest to any depth. Mount the component in its own template, and write its type out so that TypeScript can follow.
group: Components
order: 140
status: built-in
since: 0.2.0
checked: 2026-12-27
keywords: [tree, tree view, nested comments, nested list, folders, recursion]
comingFrom:
  react: "The same: a component that returns itself in its JSX."
  vue: "A component refers to itself by its file name, or by the `name` option."
  svelte: "A component imports itself. `<svelte:self>` before Svelte 5."
  solid: "The same: a component that uses itself in its JSX."
  angular: "A component uses its own `selector` in its template, or an `ng-template` with `ngTemplateOutlet`."
related: [/docs/guide/components, /docs/guide/lists, /docs/recipes/dynamic-components, /docs/recipes/keyboard-patterns]
---

A comment has replies, and a reply is a comment. Data of that shape is shown by a component of that shape.

<Example id="recursive-components" />

Every comment that has replies gets its own button. Close one, and it remembers that for its own comment alone.

## How it works {#how-it-works}

### The call in its own template {#the-call}

Inside the `repeat()` over `props.comment.replies`, the row mounts `CommentView` with the reply. That reply has replies of its own, and so on, until a comment has none. The empty list is what ends it.

### The type, written out {#the-type}

`export const CommentView: Component<{ comment: Comment }> = …` looks like saying it twice. TypeScript works out the type of a constant from its value, and here the value names the constant. Without the annotation it gives up:

<Example id="recursive-components-untyped" />

`Component` is exported by `thane` as a type, and takes the type of the props.

### Each level has its own state {#state}

`open` is made in the setup, and the setup runs once for each comment. No list of open ids is needed, and no level knows about another.

## Variations {#variations}

### Closed until somebody asks {#closed}

Start with `signal(false)`, and the replies of a closed comment are not on the page at all. `when()` creates them on the first click. For a tree of thousands of folders this is the difference between a page that opens at once and one that does not.

### Without a line of state {#details}

`<details>` and `<summary>` open and close by themselves, with the keyboard too. Then the browser keeps the state, and everything inside is mounted from the start.

### Open or close them all {#all}

A button for the whole tree needs a state above it. Keep a `Set` of the open ids in the parent or in a store, and let each comment read `opened().has(props.comment.id)`. [Passing state deep](/docs/recipes/pass-state-deep) shows how to get it down there.

## Pitfalls {#pitfalls}

**Data that contains itself never ends.** A folder with a link to its own parent mounts folders until the script runs out of stack. Check the data where it arrives. Keep the ids on the way down, and stop at one that you have seen.

**Closing forgets.** The replies are destroyed when their comment closes. Any that were folded away inside are open again when they return, because their `open` starts anew.

**Give the rows keys.** `{ key: 'id' }` keeps each comment with its own state when a new reply arrives above it. Without a key, a row belongs to a position and not to a comment.

## Accessibility {#accessibility}

The nested `<ul>` tells a screen reader how deep it is and how many items there are. The button says with `aria-expanded` whether the replies show, so its text can stay the same. The arrow is for the eye and hidden from a screen reader. A real tree, with `role="tree"` and one tab stop, also promises the arrow keys. [Keyboard patterns](/docs/recipes/keyboard-patterns) has what that takes, and most threads are better off with lists and buttons.
