---
title: File input and upload
heading: Upload files with previews in Thane
description: Read the files in a change handler, show a preview from an object URL, and send them in a FormData. With a drop zone, a size check and the clean-up.
group: Forms
order: 720
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [upload, input type file, drag and drop, preview, FormData, createObjectURL, dropzone]
comingFrom:
  react: "An uncontrolled `<input type=\"file\">` with `onChange`, or `react-dropzone`."
  vue: "`@change` with `event.target.files`, or `useFileDialog` and `useDropZone` of VueUse."
  svelte: "`bind:files` on the input."
  solid: "`onChange` with `event.currentTarget.files`, or `createDropzone` from Solid Primitives."
  angular: "`(change)` with `event.target.files`, and a `FormData` sent with `HttpClient`."
related: [/docs/guide/forms, /docs/guide/saving-data, /docs/guide/lifecycle, /docs/recipes/form-validation]
---

A parcel arrived damaged. Choose a few pictures, or drag them onto the box. They stay on your device: the example only pretends to send them.

<Example id="file-input" />

## How it works {#how-it-works}

### Read the files when they change {#change}

A file input belongs to the browser. A page can read its files and cannot set them, so there is no `bind:` for it. `@change` calls `choose()`, which reads `event.currentTarget.files` and adds them to a signal.

It then sets the input's `value` to an empty text. Without that, choosing the same picture again after removing it changes nothing, and no event comes.

### Check before you show {#check}

`accept="image/*"` is a filter in the dialog, and people can switch it off. Dropped files never see it. `add()` looks at the type and the size of each file, keeps the good ones, and says how many it left out and why.

### A preview is an address {#preview}

`URL.createObjectURL(file)` gives an address for a file on the device, and an `<img>` can show it without an upload. The browser keeps the file in memory for as long as the address exists. `remove()` gives it back with `revokeObjectURL()`, and `onCleanup()` does that for all of them when the component goes.

### Dropping is two events {#drop}

A drop only happens where `dragover` was prevented, so `@dragover.prevent` is there even though it does nothing but colour the border. `@drop.prevent` keeps the browser from opening the picture in place of your page. Both ways in end in the same `add()`.

### Send them together {#send}

A `FormData` takes several files under one name. Give it to `fetch` as the `body` and set no `Content-Type`: the browser writes that header, with the boundary between the parts in it. The [action](/docs/guide/saving-data) has the waiting and the failure, and after a failure the pictures are still in the list.

## Variations {#variations}

### Show how far it is {#progress}

A `fetch` does not tell how much of a request has been sent. An `XMLHttpRequest` does, with `progress` events on its `upload` property. Wrap one in a promise for the action, and write the share into a signal on each event.

### One picture {#single}

Leave `multiple` out, and replace the signal's value in place of adding to it. Revoke the address of the picture before.

### Paste {#paste}

Screenshots are in the clipboard. `@paste` on the box, with `event.clipboardData?.files`, goes to `add()` as well. The box needs the focus for it, or the listener goes on the window.

### Straight to the storage {#direct}

Large files need not pass through your server. It can hand out an address that is good for one upload, and the action sends the file there with `PUT`.

## Pitfalls {#pitfalls}

**Check on the server again.** `file.type` comes from the name of the file, and a script can be called `cat.png`. The server has to look at the content.

**`bind:value` on a file input throws.** It builds, and the browser refuses the write as soon as a file is chosen. Use `@change`.

**Do not keep files in a history or in storage.** A `File` cannot be written to `localStorage`. Store what the server gave you for it.

## Accessibility {#accessibility}

The drop zone is an extra for the mouse. The input with its label does the same from the keyboard, so keep it visible. If you hide it behind a button of your own, hide it with styles that leave it focusable. Each "Remove" has the name of its file in the `aria-label`. The previews have an empty `alt`, because the name stands beside them.
