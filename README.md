# Grocery run

A weekly grocery list web app — check items off as you shop, edit inline, and
load a new list by pasting text. Built with **React + Vite** and deployed to
**GitHub Pages** on every merge to `main`.

Your list and checkmarks live in the browser's `localStorage`; nothing is sent
anywhere, and there's no login.

**Live site:** https://bryanhirsch.github.io/meals-and-groceries/

## Quick start

```sh
npm install      # install dependencies
npm run dev      # start the dev server (http://localhost:5173/meals-and-groceries/)
npm run build    # production build → dist/
npm run preview  # serve the production build locally
```

Requires Node 20+.

## Features

- **Check off items** by tapping a row (keyboard: focus a row, press Space/Enter).
- **Progress meter** and per-section counts.
- **Edit inline** — name, quantity, and note via the pencil icon; add or delete items.
- **Add / rename sections**; edit the title and date range in place.
- **Load a new list** by pasting text — Replace or Add to the current list.
- **Uncheck all** and **Clear list**.
- **Persists** across reloads via `localStorage`; **Clear list** wipes the saved list.

### Pasting a list

One section header per line (in CAPS or ending with `:`), items underneath.
Use `|` to add a quantity and a note:

```
PRODUCE
Broccoli | 2 heads | one for the quiche
Lemon | 1

DAIRY & EGGS
Feta | 5 oz
```

## Changing the default list

Edit `DEFAULT_LIST` in [`src/defaultList.js`](src/defaultList.js). Bump its
`listId` whenever you change the items so returning visitors load the new list
fresh (dropping old checkmarks) instead of keeping stale saved state.

## Deployment

`.github/workflows/deploy-pages.yml` builds the app and publishes `dist/` to
GitHub Pages on every push to `main`. The workflow self-enables Pages
(`configure-pages` with `enablement: true`), so no manual setup is needed —
the first successful run on `main` creates the site.

If your account or org blocks programmatic enablement, enable it once by hand:
**Settings → Pages → Build and deployment → Source → GitHub Actions**, then
re-run the workflow.

The Vite `base` path (`/meals-and-groceries/`) is set in
[`vite.config.js`](vite.config.js). If you rename the repo or use a custom
domain, update it there (or build with `BASE_PATH=/`).

## Project structure

```
index.html            # Vite entry
vite.config.js        # base path + React plugin
src/
  main.jsx            # React root
  App.jsx             # app state, persistence, layout
  ItemRow.jsx         # a single item row
  ItemForm.jsx        # add / edit form
  EditableText.jsx    # inline-editable title, range, section names
  parseList.js        # paste-in text parser
  storage.js          # localStorage load / save / clear
  defaultList.js      # the starting list
  styles.css          # all styles
```
