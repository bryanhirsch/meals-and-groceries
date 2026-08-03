import { Check, Pencil } from './icons.jsx'

// A single grocery item. The whole row is a checkbox; the pencil opens the
// edit form and must not also toggle the item.
export default function ItemRow({ item, onToggle, onEdit }) {
  return (
    <li
      className={'row' + (item.done ? ' checked' : '')}
      tabIndex={0}
      role="checkbox"
      aria-checked={item.done ? 'true' : 'false'}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onToggle()
        }
      }}
    >
      <span className="box"><Check /></span>
      <span className="body">
        <span className="name">{item.n}</span>
        {item.note && <span className="note">{item.note}</span>}
      </span>
      {item.q && <span className="qty">{item.q}</span>}
      <button
        className="pencil"
        aria-label={`Edit ${item.n}`}
        onClick={(e) => {
          e.stopPropagation()
          onEdit()
        }}
      >
        <Pencil />
      </button>
    </li>
  )
}
