# Architecture & key decisions

This document records **why** the app is built the way it is — especially the
choices that intentionally diverge from patterns used in other repos. Read this
before "fixing" something to match a house style; several of these are
deliberate for reasons specific to this app.

## What this app is

A single-page grocery list. **No backend.** React + Vite, compiled to static
files and served by GitHub Pages. All state lives in the browser's
`localStorage`. There is no server, no database, no auth, and no API.

That one fact — *there is no server* — drives most of the decisions below.

```
index.html ──> src/main.jsx ──> src/App.jsx
                                   ├─ state + persistence      (storage.js)
                                   ├─ paste-in parser          (parseList.js)
                                   ├─ share via URL            (shareLink.js, ShareBanner.jsx)
                                   ├─ item row / forms         (ItemRow.jsx, ItemForm.jsx)
                                   └─ inline editable text     (EditableText.jsx)
```

## Sharing a list via URL

You can share a list, or have Claude generate one, as a link. Two decisions
here diverge from common defaults and are load-bearing.

### Decision 1 — the list rides in the URL **hash (`#`)**, not a query string (`?`)

Link shape: `…/#list=<url-encoded text>&title=<t>&range=<r>&mode=append`

In many web apps the reflex is to put shareable parameters in the query string.
Here the hash is deliberately correct:

- **There is no server to read a query string.** On GitHub Pages the page is
  static; parameters are only ever read by our own JavaScript from
  `window.location`. So the "query params are for servers" convention does not
  apply — neither channel is processed server-side.
- **A hash fragment is never sent to the server; a query string is.** The
  fragment stays in the browser and is not included in the HTTP request, server
  access logs, or the `Referer` header. A query string *is* transmitted to
  GitHub's servers on every page load and leaks via `Referer` to any resource
  the page requests. A grocery list is mildly personal; keeping it out of logs
  and referrers is the safer default at zero cost.
- **No server URL-length limits.** Query strings are subject to server/proxy
  length caps (commonly ~8 KB). The fragment is client-only, so a long list has
  more headroom.
- **Cleanup:** after the user acts on an incoming link we strip the hash with
  `history.replaceState`, so a refresh doesn't re-import and the long URL tidies
  itself.

> Divergence note: other repos may standardize on query params because they have
> a server that reads them. This app has no server, so that rationale is absent
> and the privacy/length advantages of the hash win. Do not "normalize" this to
> `?` — it would leak the list into logs/referrers and gain nothing.

### Decision 2 — the list is encoded as **human/Claude-readable text**, not JSON/base64

The `list` value is the *same* pipe/newline text format the in-app paste box
uses:

```
Produce:
Broccoli | 2 heads | one for the quiche
Lemon | 1

Dairy & Eggs:
Feta | 5 oz
```

(URL-encoded in the link.) We deliberately did **not** base64-encode a JSON blob.

- **Single source of truth.** Import reuses `parseList()` — the exact function
  that already powers paste-in. There is one parser, one format, one set of edge
  cases to reason about. A JSON path would be a second, parallel format to keep
  in sync.
- **Claude can generate links reliably.** A primary use case is "have Claude
  populate my list." Claude can emit readable `Section:` / `name | qty | note`
  text accurately; hand-assembling valid base64 of a precise JSON shape is
  error-prone and unverifiable.
- **Human-auditable and editable.** A recipient can read the decoded link, see
  exactly what it contains, and even tweak it by hand. An opaque base64 payload
  can't be sanity-checked before loading.
- **The data is small.** Compactness (base64's main draw) doesn't matter for a
  grocery list; readability and reuse do.

Example usage — this link (readable at a glance) opens the app and offers to
load a 6-item "Taco night" list:

```
https://bryanhirsch.github.io/meals-and-groceries/#list=Produce%3A%0AAvocado+%7C+3%0ALime+%7C+2+%7C+for+the+crema%0ACilantro+%7C+1+bunch%0A%0AMeat%3A%0AGround+beef+%7C+1+lb%0A%0APantry%3A%0ATaco+shells+%7C+1+box%0ABlack+beans+%7C+1+can&title=Taco+night&range=Fri
```

which is just this text, URL-encoded in the hash:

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

Add `&mode=append` to pre-express "add to my list" instead of replacing. More
runnable examples are in the [README](README.md#try-it--example-links), and the
full assistant-facing spec is in [`public/llms.txt`](public/llms.txt).

Trade-offs we accepted on purpose:
- The format is **not lossless for arbitrary structure** — it carries section
  names + `name | qty | note`, nothing more.
- It **does not carry checked/`done` state.** A shared list should arrive
  fresh; the recipient checks their own items. This is intended, not a gap.
- Headers are emitted with a trailing colon (`Produce:`) on export so
  `parseList()` detects them unambiguously without relying on its ALL-CAPS
  heuristic — making the round-trip stable.

> Divergence note: other repos may prefer a compact base64/JSON state payload.
> Here, reuse of the existing parser + Claude-friendliness + human auditability
> outweigh compactness. If you ever need to carry full lossless state (e.g.
> checked items), add a *separate* opt-in parameter rather than replacing the
> readable format.

### Import UX

Opening a link with a list does **not** silently overwrite saved data. A
non-destructive banner (`ShareBanner.jsx`) offers **Replace list**,
**Add to list**, or **Dismiss**. `localStorage` is only touched on an explicit
choice; the hash is stripped afterward. `mode=append` in the link pre-expresses
intent but the banner always shows both actions.

### Security

Everything decoded from the URL is rendered by React as text (auto-escaped) or
assigned via `textContent`; there is no `dangerouslySetInnerHTML` anywhere. A
malicious `#list=` value cannot execute script — worst case it's junk text the
user dismisses.

## Persistence

`localStorage` under key `grocery:list`. `DEFAULT_LIST.listId` in
`src/defaultList.js` acts as a version stamp: when the built-in list's `listId`
differs from the saved one, the app loads the new list fresh and drops old
checkmarks. Bump `listId` whenever you change the default list.

## Deployment

Static build (`vite build` → `dist/`) published by
`.github/workflows/deploy-pages.yml` on push to `main`. `vite.config.js` sets
`base: '/meals-and-groceries/'` so asset URLs resolve under the project
sub-path (override with `BASE_PATH=/` for a custom domain).

**One-time setup:** GitHub Pages must be enabled with **Settings → Pages →
Source → GitHub Actions**. The default Actions `GITHUB_TOKEN` cannot create the
Pages site programmatically (the API returns "Resource not accessible by
integration"), so this first enablement is a manual step; afterward every
push to `main` redeploys automatically.
