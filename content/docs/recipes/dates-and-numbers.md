---
title: Dates, numbers and money
heading: Format dates, numbers and money in Thane
description: Store the plain value, and let Intl of the browser write it for the reader's language. One computed holds the formatters.
group: App concerns
order: 2030
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`useFormatter` from `next-intl`, `date-fns`, or `Intl` itself."
  vue: "`$d` and `$n` from `vue-i18n`, or `Intl` itself."
  svelte: "`Intl` itself, or `$date` and `$number` from `svelte-i18n`."
  solid: "`Intl` itself, with `createMemo` for the formatter."
  angular: "The pipes `date`, `currency` and `number`, with `LOCALE_ID`."
related: [/docs/recipes/internationalisation, /docs/guide/computed, /docs/guide/templates, /docs/recipes/default-prop-values]
---

An invoice of £12,345.50, due on 15 January 2027. In Germany the same sum is written with the comma and the point the other way round, and in Egypt with other digits. Every browser knows these rules. Nothing has to be downloaded for them.

<Example id="dates-and-numbers" />

## How it works {#how-it-works}

**The data stays plain.** The date is an ISO text, and the total is a number of pence. Nothing in the app's state is "15 January 2027". What a reader sees is made in the last step, in the template.

**A computed holds the formatters.** `Intl.NumberFormat` and `Intl.DateTimeFormat` are objects that take a while to make and none to use. The computed makes them when the locale changes, and each place in the template calls `format()`. In a list of a thousand rows this is the difference between three formatters and thousands.

**Money is counted in pence.** `0.1 + 0.2` is not `0.3` in JavaScript. Whole numbers add up, and the division by 100 comes last.

**The time zone is named.** Without `timeZone` a date is written for the place where the reader is. That is right for a meeting, and wrong for the day an invoice is due: in Los Angeles, a moment at midnight in London is still the day before.

## Variations {#variations}

### How long ago {#how-long-ago}

"3 minutes ago" changes while nothing happens. The present time is therefore a signal too, and an interval writes it:

<Example id="dates-and-numbers-relative" />

One timer is enough for a page. Put `now` in a store when several places need it.

### A day without a time {#a-day}

A birthday has no hour and no zone. Keep it as `'2027-01-15'`, and format it with `timeZone: 'UTC'`, since `new Date('2027-01-15')` is midnight there.

### Names, lists and ranges {#other-formats}

| For | Use |
| --- | --- |
| "Assam, Sencha and Darjeeling" | `new Intl.ListFormat(locale, { type: 'conjunction' })` |
| "Germany" for `DE` | `new Intl.DisplayNames(locale, { type: 'region' })` |
| "12K" on a small screen | `Intl.NumberFormat` with `notation: 'compact'` |
| The days from 15 to 18 January | `formatRange()` of `Intl.DateTimeFormat` |

### Reading what somebody typed {#reading-input}

`Intl` writes and does not read. Use `<input type="date">` and `type="number">`, which show the reader's own form and give your code a plain value.

## Pitfalls {#pitfalls}

- **`toLocaleString()` in a list makes a formatter each time.** It is fine for one number on a page.
- **Do not test for an exact text.** Browsers get new rules for languages with their updates, and a space may become a narrow one. Test the value, or compare with what `Intl` gives.
- **The currency belongs to the amount, and not to the language.** £12 shown to a German is still pounds.
- **A prerendered page has the build's present.** "12 seconds ago" is written into the file with the time of the build, and put right when the app starts.

## Accessibility {#accessibility}

`<time datetime="2027-01-15T09:00:00Z">` carries the date in a form that programs understand, beside the one for people. The line that counts the seconds has no `role="status"`. It would be read out each second.
