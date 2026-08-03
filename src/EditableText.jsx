import { useEffect, useRef } from 'react'

// A contentEditable span that commits its text on blur. We only push the
// `value` prop into the DOM when it actually differs from what's shown, so
// typing never resets the caret to the start.
export default function EditableText({ value, onCommit, className, ariaLabel }) {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (node && node.textContent !== value) node.textContent = value
  }, [value])

  return (
    <span
      ref={ref}
      className={className}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      role="textbox"
      aria-label={ariaLabel}
      onBlur={(e) => onCommit(e.currentTarget.textContent.trim())}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
    />
  )
}
