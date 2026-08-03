export const BASE = 'http://localhost:4173/meals-and-groceries/'

// Build a shared-list URL (hash-based) the way the app expects to read it.
export function hashUrl(params) {
  return BASE + '#' + new URLSearchParams(params).toString()
}
