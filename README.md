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
npm run test:e2e # build, then run the Playwright end-to-end tests
```

Requires Node 22+.

## Features

- **Check off items** by tapping a row (keyboard: focus a row, press Space/Enter).
- **Progress meter** and per-section counts.
- **Edit inline** — name, quantity, and note via the pencil icon; add or delete items.
- **Add / rename sections**; edit the title and date range in place.
- **Load a new list** by pasting text — Replace or Add to the current list.
- **Share via link** — **Copy share link** puts the current list in a URL; opening
  that link offers to Replace or Add it. Great for handing a list to someone else
  or having Claude generate one.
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

### For AI assistants

An assistant can build a **share link** that loads a list for you — nothing
changes until you open the link and pick Replace or Add.

**Best way: hand it the prompt, don't ask it to visit the site.** Pasting the
bare app URL usually fails — many assistants won't open a `github.io` link (they
assume it needs GitHub access) and never read the site's notes. Instead paste
this self-contained prompt (it's also one click from the **"Copy prompt for AI"**
button in the app). You don't need a list ready — it will ask what you need, help
you plan, and offer to organize by store section, then hand back a link:

```text
You're my grocery-list helper. Your goal is to end with a share LINK I click to load a list into a grocery web app — but first, help me build a good list. You can't open or control the app yourself; you only make the link.

How to work with me:
- Don't assume I already have a list. If I haven't told you what I need, ask — briefly. Start with just a question or two (e.g. what meals or occasions this is for, how many people, anything I'm running low on), then build on my answers. Be efficient: ask a little, suggest, and keep moving — don't send a long questionnaire.
- If I'm not sure what to buy, help me figure it out: suggest a few meals and the ingredients they need, remind me of easy-to-forget staples (milk, eggs, bread, coffee, produce, etc.), and flag anything I might be missing.
- Unless I ask for a specific layout, offer to organize the list by grocery-store section — e.g. Produce, Meat & Seafood, Dairy & Eggs, Bakery, Frozen, Pantry, Beverages, Household — and group items under those headings.

When the list is ready, build the share link:
1. Start with: https://bryanhirsch.github.io/meals-and-groceries/#list=
2. Write the list as plain text:
   • Section header = a line ending in a colon, e.g. "Produce:"
   • Item = its own line: Name | quantity | note  (quantity and note optional — "Eggs" or "Eggs | 1 dozen" both work)
   • Blank line between sections
3. URL-encode that whole list text and put it right after #list= (space → %20, line break → %0A, | → %7C, : → %3A)
4. Optional: add &title=...&range=... (URL-encoded) for a heading + dates

Then give me the finished link on its own line as one clickable URL, plus a short readable summary of the list so I can confirm or tweak it.

To start: if I haven't already said what I want, ask me what this grocery run is for.
```

If your assistant *does* have web browsing on, this also works:
_"Fetch `https://bryanhirsch.github.io/meals-and-groceries/llms.txt` and follow
it to build me a grocery share link for &lt;…&gt;."_ The same spec lives at
[`public/llms.txt`](public/llms.txt) and is embedded in the page's HTML
(`<meta>` + `<noscript>`) for assistants that read it. The link format is
detailed below.

### Sharing / importing via URL

A shared list travels in the URL **hash** as readable text — e.g.
`…/#list=Produce%3A%0ABroccoli%20%7C%202%20heads&title=Camping%20trip`. Opening
such a link shows a banner to Replace or Add it; nothing is overwritten until you
choose. Claude can generate one of these links directly from a chat. The choice
of the `#` fragment (over `?`) and readable text (over base64/JSON) is
deliberate — see [ARCHITECTURE.md](ARCHITECTURE.md).

#### Try it — example links

Open these against the live site (they show the Replace/Add banner; nothing
changes until you choose):

- **Replace with a "Taco night" list** (3 sections, 6 items, with a title and date):
  [open](https://bryanhirsch.github.io/meals-and-groceries/#list=Produce%3A%0AAvocado+%7C+3%0ALime+%7C+2+%7C+for+the+crema%0ACilantro+%7C+1+bunch%0A%0AMeat%3A%0AGround+beef+%7C+1+lb%0A%0APantry%3A%0ATaco+shells+%7C+1+box%0ABlack+beans+%7C+1+can&title=Taco+night&range=Fri)

  <details><summary>the link</summary>

  ```
  https://bryanhirsch.github.io/meals-and-groceries/#list=Produce%3A%0AAvocado+%7C+3%0ALime+%7C+2+%7C+for+the+crema%0ACilantro+%7C+1+bunch%0A%0AMeat%3A%0AGround+beef+%7C+1+lb%0A%0APantry%3A%0ATaco+shells+%7C+1+box%0ABlack+beans+%7C+1+can&title=Taco+night&range=Fri
  ```

  decodes to:

  ```
  Produce:
  Avocado | 3
  Lime | 2 | for the crema
  Cilantro | 1 bunch

  Meat:
  Ground beef | 1 lb

  Pantry:
  Taco shells | 1 box
  Black beans | 1 can
  ```

  </details>

- **Add a few items to the current list** (`mode=append`):
  [open](https://bryanhirsch.github.io/meals-and-groceries/#list=Produce%3A%0ABananas+%7C+1+bunch%0ASpinach+%7C+1+bag%0A%0ASnacks%3A%0ADark+chocolate+%7C+1+bar&mode=append)

  <details><summary>the link</summary>

  ```
  https://bryanhirsch.github.io/meals-and-groceries/#list=Produce%3A%0ABananas+%7C+1+bunch%0ASpinach+%7C+1+bag%0A%0ASnacks%3A%0ADark+chocolate+%7C+1+bar&mode=append
  ```

  </details>

## Changing the default list

Edit `DEFAULT_LIST` in [`src/defaultList.js`](src/defaultList.js). Bump its
`listId` whenever you change the items so returning visitors load the new list
fresh (dropping old checkmarks) instead of keeping stale saved state.

## Tests

End-to-end tests (Playwright) live in [`tests/`](tests/) and cover the core app
plus URL import/export. Run them with `npm run test:e2e`. They also run in CI on
every pull request (`.github/workflows/test.yml`).

## Deployment

`.github/workflows/deploy-pages.yml` builds the app and publishes `dist/` to
GitHub Pages on every push to `main`.

**One-time setup (required):** enable Pages via **Settings → Pages → Build and
deployment → Source → GitHub Actions**. The workflow also sets
`configure-pages` with `enablement: true` to try to create the site
automatically, but the default Actions `GITHUB_TOKEN` cannot create a Pages
site in this repo (the API returns *"Resource not accessible by integration"*),
so the manual toggle above is needed for the first deploy. After that, every
push to `main` redeploys automatically.

The Vite `base` path (`/meals-and-groceries/`) is set in
[`vite.config.js`](vite.config.js). If you rename the repo or use a custom
domain, update it there (or build with `BASE_PATH=/`).

## Project structure

```
index.html            # Vite entry
vite.config.js        # base path + React plugin
playwright.config.js  # e2e test config
ARCHITECTURE.md       # key decisions (hash vs query, readable vs JSON, …)
src/
  main.jsx            # React root
  App.jsx             # app state, persistence, layout
  ItemRow.jsx         # a single item row
  ItemForm.jsx        # add / edit form
  EditableText.jsx    # inline-editable title, range, section names
  ShareBanner.jsx     # "shared list ready" import banner
  parseList.js        # paste-in text parser
  shareLink.js        # encode / decode a list in the URL hash
  storage.js          # localStorage load / save / clear
  defaultList.js      # the starting list
  styles.css          # all styles
tests/                # Playwright e2e specs
```
