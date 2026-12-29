---
title: Links that lead somewhere
description: Two links go to addresses the shop does not have. Find them without clicking.
learned: "A link is an `<a href>`, and the build compares its path with the routes: one that no route has stops it."
open: components/Shell.ts
startFails: THANE437
---

The header shows how much is in the basket now, and an empty basket has a link to the teas. Both links are dead:
somebody guessed the addresses.

On most sites a visitor finds that out. Here the build knows the routes and reads the links, so both are listed with the
line they stand on. One is in the shell, and the other on the basket page, which you would only have seen with nothing in
the basket.

Mend them, then add three packets and watch the header count. It reads `count()` from the store, like any other
component.
