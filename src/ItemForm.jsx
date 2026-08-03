import { useEffect, useRef, useState } from 'react'

// Shared add/edit form for a single item. `initial` seeds the fields when
// editing; `onSave` receives { n, q, note }. `onDelete` is only passed when
// editing an existing item.
export default function ItemForm({ initial, submitLabel, onSave, onCancel, onDelete }) {
  const [n, setN] = useState(initial?.n ?? '')
  const [note, setNote] = useState(initial?.note ?? '')
  const [q, setQ] = useState(initial?.q ?? '')
  const nameRef = useRef(null)

  useEffect(() => {
    nameRef.current?.focus()
  }, [])

  const submit = () => {
    const name = n.trim()
    if (!name) return
    onSave({ n: name, q: q.trim(), note: note.trim() })
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onCancel()
    }
  }

  return (
    <div className="form">
      <input
        ref={nameRef}
        type="text"
        value={n}
        onChange={(e) => setN(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Item"
        aria-label="Item name"
      />
      <div className="duo">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Note (optional)"
          aria-label="Note"
        />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Qty"
          aria-label="Quantity"
        />
      </div>
      <div className="acts">
        <button className="btn" onClick={submit}>{submitLabel}</button>
        <button className="btn ghost" onClick={onCancel}>Cancel</button>
        {onDelete && (
          <button className="btn danger" onClick={onDelete}>Delete</button>
        )}
      </div>
    </div>
  )
}
