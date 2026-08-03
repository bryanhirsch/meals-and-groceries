// Non-destructive banner shown when the page is opened with a shared list in
// the URL. Nothing touches the saved list until the user picks Replace or Add.
export default function ShareBanner({ itemCount, sectionCount, onReplace, onAdd, onDismiss }) {
  return (
    <div className="share-banner" role="region" aria-label="Shared list">
      <div className="share-banner-msg">
        <strong>Shared list ready</strong>
        <span>
          {itemCount} item{itemCount === 1 ? '' : 's'} across {sectionCount} section
          {sectionCount === 1 ? '' : 's'}
        </span>
      </div>
      <div className="share-banner-acts">
        <button className="btn" onClick={onReplace}>Replace list</button>
        <button className="btn ghost" onClick={onAdd}>Add to list</button>
        <button className="btn ghost share-dismiss" onClick={onDismiss} aria-label="Dismiss shared list">
          Dismiss
        </button>
      </div>
    </div>
  )
}
