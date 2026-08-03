import { uid } from './storage.js'

// Parse pasted text into sections. A line is treated as a section header when
// it ends in a colon, is a short all-caps line, or matches a known aisle name.
// Item lines use `|` to separate name, quantity, and note:
//   Broccoli | 2 heads | one for the quiche
export function parseList(text) {
  const sections = []
  let cur = null

  text.split('\n').forEach((raw) => {
    const line = raw.trim().replace(/^[-*•]\s*/, '')
    if (!line) return

    const isHeader =
      /:$/.test(line) ||
      (!line.includes('|') && line.length < 34 && line === line.toUpperCase() && /[A-Z]/.test(line)) ||
      /^(produce|meat|seafood|deli|dairy|dairy & eggs|bakery|frozen|bakery & frozen|pantry|household|beverages|spices)$/i.test(line)

    if (isHeader) {
      const name = line
        .replace(/:$/, '')
        .replace(/\s+/g, ' ')
        .replace(/^(\w)(.*)$/, (m, a, b) => a.toUpperCase() + (b === b.toUpperCase() ? b.toLowerCase() : b))
      cur = { id: uid(), name, items: [] }
      sections.push(cur)
      return
    }

    if (!cur) {
      cur = { id: uid(), name: 'Items', items: [] }
      sections.push(cur)
    }
    const parts = line.split('|').map((s) => s.trim())
    cur.items.push({ id: uid(), n: parts[0], q: parts[1] || '', note: parts[2] || '', done: false })
  })

  return sections.filter((s) => s.items.length)
}
