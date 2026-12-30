---
title: A page for every build error
description: Thane's docs have a page per error code, with a program that really fails and its fix. How they are made, and what making them found.
kind: post
layout: article
date: 2026-12-26
author: The Thane project
related: [/errors, /docs/agents/the-check-loop, /blog/a-guide-of-3000-words]
---

Thane's build prints {build-checks/codes} different codes. Each has a page on this site now, at an address you can guess: [`/errors/thane417`](/errors/thane417) is about THANE417.

A page has a small program that fails with that code, the message the build prints, and the same program with the fix. This one is from the most common mistake of all:

<Example id="home-total" />

## The message is not typed {#not-typed}

The program is a folder in this site's repository, with a `before` and an `after`. When the site is built, the real `thane check` runs over both. What it prints for the first is what the page shows, and the second has to build without a warning.

So a page cannot promise an error that the build no longer prints. If the wording changes, the page changes with it. If the build stops refusing the program, the site does not build.

## What it found {#what-it-found}

Writing a realistic program for each code tests the compiler from an unusual side. A few of these programs print two errors where one was meant, because a mistake has a consequence. A few showed a fix that is right and not the one a person would look for first. These are on the list for the next releases.

## For the search {#for-the-search}

Paste a whole error message into the search of this site, with the names of your own variables in it, and it finds the page. An agent can read the same as [one JSON file](/errors.json).
