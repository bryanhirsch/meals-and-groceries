import { parseList } from './parseList.js'

// Share/import a grocery list through the URL.
//
// The shared list lives in the URL HASH fragment (never the query string) and
// is encoded as the same human-readable pipe/newline text the paste box uses,
// not JSON/base64. See ARCHITECTURE.md for the reasoning behind both choices.
//
// Hash shape:  #list=<url-encoded text>&title=<t>&range=<r>&mode=append
// Only `list` is required. `mode` defaults to "replace".

// Serialize a list's sections into the text format parseList() understands.
// Headers are emitted with a trailing colon so parseList detects them
// unambiguously (no reliance on the ALL-CAPS heuristic). Checkmarks are not
// shared — a shared list should arrive fresh.
export function serializeList(sections) {
  return sections
    .map((sec) => {
      const lines = sec.items.map((it) => {
        // "name | qty | note", dropping trailing empty fields but keeping
        // placeholders when a later field is still present.
        const fields = [it.n, it.q || '', it.note || '']
        while (fields.length > 1 && fields[fields.length - 1] === '') fields.pop()
        return fields.join(' | ')
      })
      return [`${sec.name}:`, ...lines].join('\n')
    })
    .join('\n\n')
}

// Build a shareable URL for the given state. `loc` is injectable for testing.
export function buildShareUrl(state, loc = (typeof window !== 'undefined' ? window.location : {})) {
  const params = new URLSearchParams()
  params.set('list', serializeList(state.sections))
  if (state.title && state.title !== 'Grocery run') params.set('title', state.title)
  if (state.range) params.set('range', state.range)
  const origin = loc.origin || ''
  const pathname = loc.pathname || '/'
  return `${origin}${pathname}#${params.toString()}`
}

// Parse an incoming shared list from a location hash string (e.g. "#list=...").
// Returns { sections, title, range, mode } or null when the hash carries no list.
export function readShareHash(hash) {
  if (!hash) return null
  const raw = hash.replace(/^#/, '')
  if (!raw) return null
  let params
  try {
    params = new URLSearchParams(raw)
  } catch {
    return null
  }
  const listText = params.get('list')
  if (!listText) return null
  const sections = parseList(listText)
  if (!sections.length) return null
  return {
    sections,
    title: params.get('title') || '',
    range: params.get('range') || '',
    mode: params.get('mode') === 'append' ? 'append' : 'replace',
  }
}

// Merge incoming sections into existing ones by (case-insensitive) name,
// appending items to a matching section or adding the section outright.
// Returns a new sections array; inputs are not mutated.
export function mergeSections(existing, incoming) {
  const sections = existing.map((sec) => ({ ...sec, items: [...sec.items] }))
  incoming.forEach((ns) => {
    const match = sections.find((sec) => sec.name.toLowerCase() === ns.name.toLowerCase())
    if (match) match.items.push(...ns.items)
    else sections.push(ns)
  })
  return sections
}

// Remove the hash from the address bar without reloading or adding history,
// so a refresh doesn't re-trigger an import and the long URL cleans up.
export function stripHash(loc = window.location, history = window.history) {
  if (loc.hash) history.replaceState(null, '', loc.pathname + loc.search)
}
