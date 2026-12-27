---
title: Ask for a tea
description: Make a small form work, with a thank-you and an empty field after it.
learned: "A form's work is on its `submit` event, so a press of Enter counts too, and `.prevent` keeps the page where it is."
challenge: true
open: ask-for-tea.component.ts
---

Customers may ask for a tea the shop does not have. The form is there, and it does nothing good yet: send it, and the
browser loads the page again.

What it should do:

- Sending it, by the button or by Enter, shows "Thank you. Our buyer will look for Gyokuro." with whatever was typed.
- The field is empty afterwards.
- The button is off while the field is empty.

The paragraph with `role="status"` is where the answer goes. Leave it in the page when there is nothing to say, with no
text in it: a screen reader then announces the text when it comes.
