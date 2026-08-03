// Persistence for the grocery list — plain browser localStorage.
import { DEFAULT_LIST } from './defaultList.js'

const KEY = 'grocery:list'

let uidCounter = 0
export const uid = () =>
  Date.now().toString(36) + (uidCounter++).toString(36) + Math.random().toString(36).slice(2, 6)

// Turn the plain DEFAULT_LIST into working state: give every section and item
// a stable id and every item a `done` flag.
export function hydrate(src) {
  return {
    listId: src.listId,
    title: src.title,
    range: src.range,
    sections: src.sections.map((s) => ({
      id: uid(),
      name: s.name,
      items: s.items.map((i) => ({ id: uid(), n: i.n, q: i.q || '', note: i.note || '', done: false })),
    })),
  }
}

// Load saved state if it matches the current listId, otherwise start fresh
// from DEFAULT_LIST (this is how a new week drops last week's checkmarks).
export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const stored = JSON.parse(raw)
      if (stored && stored.listId === DEFAULT_LIST.listId) return stored
    }
  } catch {
    // corrupt or unavailable storage — fall through to a fresh list
  }
  return hydrate(DEFAULT_LIST)
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

// Wipe the saved list entirely from localStorage.
export function clearStorage() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore — nothing else to do if storage is unavailable
  }
}
