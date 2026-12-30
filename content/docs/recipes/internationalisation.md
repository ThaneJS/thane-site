---
title: Translate the app
heading: Internationalisation in Thane
description: A signal for the language and a computed for its words. Templates read the words, and a click translates the page without a reload.
group: App concerns
order: 2020
status: pattern
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`useTranslation` from `react-i18next`, or `<FormattedMessage>` from `react-intl`."
  vue: "`useI18n` and `$t` from `vue-i18n`."
  svelte: "Message functions from Paraglide, or `$_` from `svelte-i18n`."
  solid: "`translator` from `@solid-primitives/i18n`."
  angular: "`$localize` and the `i18n` attribute, with one build for each language."
related: [/docs/recipes/dates-and-numbers, /docs/guide/shared-state, /docs/guide/computed, /docs/recipes/save-on-the-device]
---

Thane has no translation feature. An app in three languages needs an object of texts for each, and a way to say which one is in use. That is a page of code.

<Example id="internationalisation" />

Add books until the number passes one, and change the language. Everything follows, including the plural.

## How it works {#how-it-works}

**`language` is a signal, and `words` a computed of it.** A template that shows `words().title` follows the language like any other state. Nothing is rendered again as a whole. Each text is replaced in its place, and the number of books stays.

**The first language is the visitor's.** `navigator.languages` lists what the browser is set to. The first that the app has is taken, or English.

**English is the type of the others.** `const de: typeof en` makes a missing German text an error of the check, and a misspelt key as well. A translator who forgets one hears of it before a user does.

**A text with a number is a function.** English and German have two forms, French counts nought as one, and Polish has more forms than two. `Intl.PluralRules` knows which form a number takes in which language, and `plural()` picks the text for it.

**`lang` says which language it is.** The buttons each carry their own, as "Français" is French on an English page too.

## Variations {#variations}

### Tell the whole page {#the-whole-page}

In an app of your own, set the language on the `<html>` element. Browsers hyphenate and offer translations by it, and screen readers choose the voice:

```ts title="src/app/stores/Words.ts" unchecked="one line of a store, which would change the page you are reading"
effect(() => {
  document.documentElement.lang = language();
});
```

For Arabic or Hebrew set `dir="rtl"` as well, and write CSS with `margin-inline-start` in place of `margin-left`.

### Load a language when it is chosen {#load-when-chosen}

With many texts, each language can be a file that is fetched on demand:

<Example id="internationalisation-lazy" codeOnly />

The texts of the old language stay until the new ones are there, and then both signals change together. `asked` settles the case of two quick clicks.

### The language in the address {#in-the-address}

Search engines find a translation only at an address of its own. Give the routes a first part for it, `/de/books` beside `/books`, and tell search engines about both with `<link rel="alternate" hreflang="de">`. [Tags of your own](/docs/guide/head-and-seo#own-tags) shows how a route gets one.

### A library instead {#a-library}

Message formats with genders, nested plurals and an exchange with a translation office are what libraries are for. Any that gives you a function `t(key, values)` works. Let the function read a signal, such as `language()`, before it calls the library, and templates follow it.

## Pitfalls {#pitfalls}

- **Do not read a text in the setup.** `const title = words().title` is the text of the first language for ever, and the check reports it as `THANE417`. Read it in the template.
- **Do not build sentences from pieces.** `words().you + words().have + count` has the word order of English. One text for one sentence leaves the order to the translator.
- **Texts get longer.** A button that fits "Save" may not fit "Speichern". Look at each page in the longest language you have.
- **Dates and prices are not in the word list.** The browser writes them for each language: [dates, numbers and money](/docs/recipes/dates-and-numbers).

## Accessibility {#accessibility}

`aria-pressed` tells which language is chosen, as colour alone would not. Name the languages in themselves: somebody who reads only German looks for "Deutsch" and not for "German". A flag stands for a country.
