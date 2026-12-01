---
title: Sample tray web starter
description: A neutral Next.js and Tailwind starter with local fonts, synthetic data and a review filter.
---

# Sample tray web starter

**TL;DR:** Two fictional items let you test filtering, empty results and recovery without a backend, account, API key or external font.

Copy this folder into your private build workspace without `node_modules` or `.next`. Use Node 22 or newer:

```sh
npm ci --no-audit --no-fund
npm run dev -- --hostname 127.0.0.1
```

Open <http://127.0.0.1:3000>. Choose **Needs review** to see only the blank tile. Choose **Released** for
the empty state, then **Show all items** to restore both rows.

Before handing off, run `npm run lint` and `npm run build`. The public workbench includes a browser
check as well; see its setup guide. The starter can also run on its own.

## Adapt it

Edit [the local fixture](src/app/sample-items.json), [theme](src/app/globals.css),
[page](src/app/page.tsx), [icon](src/app/icon.svg) and [metadata](src/app/layout.tsx).
Keep example records synthetic in any distributable copy. The starter does not send records,
load map tiles, publish anything or imply that a user study took place.
