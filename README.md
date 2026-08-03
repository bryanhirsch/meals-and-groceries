# Grocery run

A single-file, password-gated weekly grocery list, hosted on GitHub Pages.

Open the site, unlock it, and check off items as you shop. The list, your
checkmarks, and the "stay unlocked" flag are all stored locally in your
browser — nothing is sent anywhere.

## Live site

Once GitHub Pages is enabled (see below), the app is served at:

```
https://<your-username>.github.io/meals-and-groceries/
```

## Features

- **Check off items** by tapping a row (keyboard: focus a row, press Space/Enter).
- **Progress meter** and per-section counts update as you go.
- **Edit inline** — item name, quantity, and note via the pencil icon.
- **Add / delete items**, add sections, rename the title, date range, and sections in place.
- **Load a new list** by pasting text: one section header per line (in CAPS or
  ending with `:`), items underneath. Use `|` for quantity and note, e.g.
  `Broccoli | 2 heads | one for the quiche`. Replace or append.
- **Uncheck all**, **Clear list**, and **Lock** tools.
- **Password gate** with an optional "stay unlocked on this device" toggle.
- State persists across reloads via `localStorage`.

## How it works

The whole app is `index.html` — HTML, CSS, and JavaScript in one file, no build
step and no dependencies (the only external requests are Google Fonts, which
degrade gracefully to system fonts if blocked).

The original was built as a Claude artifact that used the Claude app's async
`window.storage` API. For the browser, `index.html` includes a small shim that
backs `window.storage` with `localStorage` using the same async shape, so every
feature behaves identically outside the Claude app.

### Password

The gate compares a SHA-256 hash of the entered password against `PW_HASH` in
`index.html`. To change the password, replace `PW_HASH` with the hash of your
new password (lowercased):

```js
// in the browser console:
crypto.subtle.digest("SHA-256", new TextEncoder().encode("yourpassword"))
  .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2,"0")).join("")));
```

Note: this is a light convenience gate, not real security — anyone can read the
page source. Don't put anything sensitive behind it.

### Changing the weekly list

Edit the `DEFAULT_LIST` object in `index.html`. Bump its `listId` whenever the
list changes so returning visitors load the new week fresh (dropping the old
checkmarks) instead of keeping stale saved state.

## Enabling GitHub Pages

This repo ships a workflow at `.github/workflows/deploy-pages.yml` that
publishes the site on every push to `main`. To turn it on:

1. In the repository, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or re-run the workflow) — the deploy job publishes the site
   and prints the URL.

## Running locally

Just open `index.html` in Chrome, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/
```
