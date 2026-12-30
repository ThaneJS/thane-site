---
title: Call it to read it
description: Two signals are missing their brackets. See what the build makes of them.
learned: A signal is a function. Without its call you hold the function and not the value, and the build says so.
open: components/TeaCard.ts
startFails: THANE414
---

This is the slip to expect in your first week, so here it is on purpose. A new button should take the count back to one,
and two pairs of brackets are missing.

In the text, `${packets}` is the signal itself. The page would show the source code of a function. In `@click` it is
worse: the browser would call the signal with the click event, and the count would become that event.

The same code is reported twice, and the fixes differ. For the text it is the missing call. For the button, the fix
says that you give the signal a value, and only you know which: it has to be one.

When it builds, count up to four and go back.
