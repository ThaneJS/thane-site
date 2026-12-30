---
title: How the compiler works
description: What the build does between your component and the browser, shown on a real component, and what that costs.
order: 10
checked: 2026-12-27
keywords: [compiler, build pipeline, bundler, compiled output, static template, tree shaking, type check]
related:
  - /docs/concepts/reactivity-model
  - /docs/concepts/what-ships
  - /docs/concepts/design-decisions
  - /docs/reference/cli
---

What is left of an `html` template when it reaches the browser? No template language, no parser for one, and no code that compares an old page with a new one. The build reads each template once, works out which parts of it can change, and writes the DOM code for those parts and no others.

Here is a component beside its compiled form:

<Compiled id="counter" />

## Where each part goes {#where-each-part-goes}

<figure class="picture">
<svg viewBox="0 0 436 212" width="520" role="img" aria-label="Four parts of a component and what the compiler makes of each. The setup runs once for each instance, as you wrote it. The HTML of the template becomes one template element that is cloned. Each expression becomes a write to one node when its signal changes. The styles become CSS under the component's own class." font-family="var(--font)" font-size="14" fill="currentColor">
<g fill="none" stroke="var(--border-strong)"><rect x="1" y="1" width="164" height="42" rx="6"/><rect x="1" y="57" width="164" height="42" rx="6"/><rect x="1" y="113" width="164" height="42" rx="6"/><rect x="1" y="169" width="164" height="42" rx="6"/></g>
<g fill="none" stroke="var(--brand-text)"><rect x="199" y="1" width="236" height="42" rx="6"/><rect x="199" y="57" width="236" height="42" rx="6"/><rect x="199" y="113" width="236" height="42" rx="6"/><rect x="199" y="169" width="236" height="42" rx="6"/><path d="M169 22h26m-6-5 6 5-6 5M169 78h26m-6-5 6 5-6 5M169 134h26m-6-5 6 5-6 5M169 190h26m-6-5 6 5-6 5"/></g>
<text x="13" y="27">The setup</text><text x="211" y="27">Runs once, as you wrote it.</text>
<text x="13" y="83">HTML of the template</text><text x="211" y="83">One template, cloned each time.</text>
<text x="13" y="139">Each expression in it</text><text x="211" y="139">A write to one node, on change.</text>
<text x="13" y="195">The styles</text><text x="211" y="195">CSS under its own class.</text>
</svg>
<figcaption>The four parts of a component, and what each becomes.</figcaption>
</figure>

**The HTML** is a constant. The browser parses it once, and every instance is a clone. A first value that the compiler can read from the code, such as the `0` of `signal(0)`, is in it already.

**Each `${…}`** becomes a line that finds its node and a subscription that writes it. The path to the node is worked out during the build, so the page is never searched and gets no generated ids. A click on the button above writes two texts, and the fifth click also puts a paragraph in the page. Nothing else is looked at, however large the component around it is.

**A `when()`** keeps its markup beside its condition, and puts it in the page when the condition turns true. A `repeat()` is the one place where Thane compares two versions of something: the keys of the old list with those of the new one.

**The styles** get the component's class in front of each selector, which is `._counter` here. That is what scopes them.

## The steps of a build {#the-steps-of-a-build}

`thane build` runs these in order, and `thane check` runs the first three and stops there:

1. **Types.** The route types are generated, and TypeScript checks the project. Every `${…}` is typed by where it stands, so an object in a text or a wrong handler on an event is an error in your editor's terms.
2. **Rules.** The [lint rules](/errors) look for code that compiles and goes wrong, such as a signal that is read once.
3. **Compilation.** Templates, `css` texts and async computeds become the code above.
4. **Bundling.** Bun joins the modules, leaves out what is not used, splits the lazy pages off and minifies the rest.
5. **Files.** The assets are copied, `index.html` gets its script, and with `--prerender` each page gets its content.

The compiler asks TypeScript what a name is. That is how it knows that `price()` from another file is a signal to follow, while `title.trim()` is not. It is also why a type error stops the build. More on that is in [the reactivity model](/docs/concepts/reactivity-model#how-a-read-is-followed).

## What it leaves out {#what-it-leaves-out}

Parts of Thane are added to a bundle when the app uses them: the router, list code, async computeds, actions, scoped styles. The build looks closer than whole modules. When no list uses the row's index, the code that keeps an index up to date is left out. An app without guards has no guard step in its router. What that comes to in kilobytes is in [what ships](/docs/concepts/what-ships).

## What it does not touch {#what-it-does-not-touch}

The output of the bundler is never edited afterwards, and packages in `node_modules` are bundled and not compiled. A component library is therefore published compiled. Your own code outside templates is left as it is: a function in a store reads in the debugger as you wrote it, once [source maps](/docs/recipes/debugging) are on.

## The cost {#the-cost}

- **There is no Thane without the build.** You cannot load it from a script tag and write templates in the page. The [playground](/playground) can do without an install because it carries the compiler with it.
- **A template has to stand where the compiler can read it**: in a component, a `const`, another template, `when()` or `repeat()`. A function that puts a template together at run time is refused.
- **The compiler and the runtime belong together.** Compiled code is made for one version, so a library has to be built again for the next one.
- **You debug what you did not write**, when the fault is in a binding. The output is meant to be read, and the panel above shows what to expect, but it is a second thing to know.
