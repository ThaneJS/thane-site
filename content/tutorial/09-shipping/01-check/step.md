---
title: Check before you ship
description: Three people changed the shop today. Find out from the check what each of them broke.
learned: "`thane check` reads the whole project and lists every mistake at once, with its place and what to write."
open: components/Shell.ts
startFails: THANE417
---

At home there is a command for what you have seen in this place all along:

```pm
run check
```

It reads every file, builds nothing, and prints what a build would refuse. Its last line is `Check passed.` or the number
of errors, so a script can tell the two apart as well.

The shop has three errors in three files. Two of them are old friends of yours, `THANE414` and `THANE417`. The third
starts with `TS`: it is TypeScript's own, and has no `fix:` line. Read it from the back: a price should be a number, and
what it got is a row.

Go through them one by one and leave the rest of the files alone. In the running shop, each of these would have shown a
wrong number or a wrong word to a customer. None of them would have shown an error.
