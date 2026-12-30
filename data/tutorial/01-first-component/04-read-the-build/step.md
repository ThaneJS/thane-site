---
title: Read what the build says
description: Someone wrote a component as a tag. Find the mistake from the message, and mend it.
learned: A message of the build names the file and the line, says what is wrong, and gives the code to write instead.
startFails: THANE009
---

The shop has a footer now, and nothing on the page: the project does not build. Someone who writes React wrote this
line, and it is not wrong there:

```ts unchecked="the mistake of this step"
<ShopFooter />
```

Read `THANE009` before you mend anything. It has three parts: the place, with its line and column; what is wrong; and
after `fix:`, what to write instead. The fix shows a call with props, and the footer has none, so its brackets stay
empty.

The other message goes with it. TypeScript sees an import that nothing uses, because to it a tag is text. One call mends
both, and the footer is there.
