import { useEffect, useRef, useState } from 'react'
import { DEFAULT_LIST, BLANK_SECTIONS } from './defaultList.js'
import { loadState, saveState, clearStorage, uid } from './storage.js'
import { parseList } from './parseList.js'
import { readShareHash, buildShareUrl, mergeSections, stripHash } from './shareLink.js'
import { AI_PROMPT } from './aiPrompt.js'
import EditableText from './EditableText.jsx'
import ItemForm from './ItemForm.jsx'
import ItemRow from './ItemRow.jsx'
import ShareBanner from './ShareBanner.jsx'

export default function App() {
  const [state, setState] = useState(loadState)
  const [editing, setEditing] = useState(null)     // item id currently being edited
  const [addingTo, setAddingTo] = useState(null)   // section id with an open "add" form
  const [paste, setPaste] = useState('')
  const [toast, setToast] = useState('')
  const [shared, setShared] = useState(null)       // pending list imported from the URL hash
  const toastTimer = useRef(null)

  // Persist on every change.
  useEffect(() => { saveState(state) }, [state])

  // On first load, offer any list carried in the URL hash. We keep the hash
  // until the user chooses, so a refresh re-offers it; the choice handlers
  // strip it afterward.
  useEffect(() => {
    setShared(readShareHash(window.location.hash))
  }, [])

  function showToast(msg) {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2400)
  }

  // --- item + section mutations (all immutable updates) ---
  const mapSections = (fn) => setState((s) => ({ ...s, sections: fn(s.sections) }))

  function toggleItem(itemId) {
    mapSections((secs) =>
      secs.map((sec) => ({
        ...sec,
        items: sec.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)),
      })),
    )
  }

  function saveItem(itemId, values) {
    mapSections((secs) =>
      secs.map((sec) => ({
        ...sec,
        items: sec.items.map((i) => (i.id === itemId ? { ...i, ...values } : i)),
      })),
    )
    setEditing(null)
  }

  function deleteItem(itemId) {
    mapSections((secs) => secs.map((sec) => ({ ...sec, items: sec.items.filter((i) => i.id !== itemId) })))
    setEditing(null)
  }

  function addItem(sectionId, values) {
    mapSections((secs) =>
      secs.map((sec) =>
        sec.id === sectionId ? { ...sec, items: [...sec.items, { id: uid(), done: false, ...values }] } : sec,
      ),
    )
    // keep the form open so several items can be added in a row
  }

  function renameSection(sectionId, name) {
    mapSections((secs) => secs.map((sec) => (sec.id === sectionId ? { ...sec, name: name || 'Section' } : sec)))
  }

  function addSection() {
    const name = window.prompt('Name of the new section')
    if (!name) return
    mapSections((secs) => [...secs, { id: uid(), name: name.trim(), items: [] }])
  }

  function uncheckAll() {
    mapSections((secs) => secs.map((sec) => ({ ...sec, items: sec.items.map((i) => ({ ...i, done: false })) })))
    showToast('Everything unchecked')
  }

  function clearList() {
    if (!window.confirm('Clear every item? The section headers stay so you can fill it again.')) return
    setState((s) => ({
      ...s,
      title: 'Grocery run',
      range: '',
      sections: BLANK_SECTIONS.map((n) => ({ id: uid(), name: n, items: [] })),
    }))
    showToast('List cleared')
  }

  function replaceFromPaste() {
    const secs = parseList(paste)
    if (!secs.length) { showToast('Nothing to read in that text'); return }
    setState((s) => ({ ...s, sections: secs }))
    setPaste('')
    showToast('New list loaded')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function appendFromPaste() {
    const secs = parseList(paste)
    if (!secs.length) { showToast('Nothing to read in that text'); return }
    setState((s) => ({ ...s, sections: mergeSections(s.sections, secs) }))
    setPaste('')
    showToast('Items added')
  }

  // --- share via URL ---
  function applySharedReplace() {
    if (!shared) return
    setState((s) => ({
      ...s,
      title: shared.title || s.title,
      range: shared.range || s.range,
      sections: shared.sections,
    }))
    dismissShared()
    showToast('Shared list loaded')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function applySharedAdd() {
    if (!shared) return
    setState((s) => ({ ...s, sections: mergeSections(s.sections, shared.sections) }))
    dismissShared()
    showToast('Shared items added')
  }

  function dismissShared() {
    setShared(null)
    stripHash()
  }

  async function copyShareLink() {
    const total = state.sections.reduce((n, s) => n + s.items.length, 0)
    if (!total) { showToast('Nothing to share yet'); return }
    const url = buildShareUrl(state)
    try {
      await navigator.clipboard.writeText(url)
      showToast('Share link copied')
    } catch {
      // Clipboard blocked (older browser / no permission) — show the link so
      // the user can copy it by hand.
      window.prompt('Copy this share link:', url)
    }
  }

  async function copyAiPrompt() {
    try {
      await navigator.clipboard.writeText(AI_PROMPT)
      showToast('Prompt copied — paste it into any AI')
    } catch {
      // Clipboard blocked — show the prompt so it can be copied by hand.
      window.prompt('Copy this prompt for your AI assistant:', AI_PROMPT)
    }
  }

  const allItems = state.sections.flatMap((s) => s.items)
  const doneCount = allItems.filter((i) => i.done).length
  const sharedItemCount = shared ? shared.sections.reduce((n, s) => n + s.items.length, 0) : 0

  return (
    <div className="wrap">
      {shared && (
        <ShareBanner
          itemCount={sharedItemCount}
          sectionCount={shared.sections.length}
          onReplace={applySharedReplace}
          onAdd={applySharedAdd}
          onDismiss={dismissShared}
        />
      )}

      <header className="mast">
        <div className="eyebrow">Weekly list</div>
        <h1>
          <EditableText
            value={state.title}
            ariaLabel="List title"
            onCommit={(v) => setState((s) => ({ ...s, title: v || 'Grocery run' }))}
          />
        </h1>
        <div className="range">
          for{' '}
          <EditableText
            value={state.range}
            ariaLabel="Date range"
            onCommit={(v) => setState((s) => ({ ...s, range: v }))}
          />
        </div>
      </header>

      <div className="tally"><b>{doneCount} of {allItems.length}</b> <span>in the cart</span></div>
      <div className="meter">
        <span style={{ width: allItems.length ? `${(doneCount / allItems.length) * 100}%` : '0%' }} />
      </div>

      <main>
        {state.sections.length === 0 ? (
          <p className="empty">Nothing here yet. Add a section below, or paste a list in.</p>
        ) : (
          state.sections.map((sec) => {
            const secDone = sec.items.filter((i) => i.done).length
            const complete = sec.items.length > 0 && secDone === sec.items.length
            return (
              <section key={sec.id}>
                <div className="sec-head">
                  <EditableText
                    className="sec-name"
                    value={sec.name}
                    ariaLabel="Section name"
                    onCommit={(v) => renameSection(sec.id, v)}
                  />
                  <span className={'chip' + (complete ? ' done' : '')}>{secDone}/{sec.items.length}</span>
                </div>
                <ul>
                  {sec.items.map((item) =>
                    editing === item.id ? (
                      <li key={item.id}>
                        <ItemForm
                          initial={item}
                          submitLabel="Save"
                          onSave={(v) => saveItem(item.id, v)}
                          onCancel={() => setEditing(null)}
                          onDelete={() => deleteItem(item.id)}
                        />
                      </li>
                    ) : (
                      <ItemRow
                        key={item.id}
                        item={item}
                        onToggle={() => toggleItem(item.id)}
                        onEdit={() => { setEditing(item.id); setAddingTo(null) }}
                      />
                    ),
                  )}
                  {addingTo === sec.id && (
                    <li>
                      <ItemForm
                        submitLabel="Add item"
                        onSave={(v) => addItem(sec.id, v)}
                        onCancel={() => setAddingTo(null)}
                      />
                    </li>
                  )}
                </ul>
                <button className="addline" onClick={() => { setAddingTo(sec.id); setEditing(null) }}>
                  + Add an item
                </button>
              </section>
            )
          })
        )}
      </main>

      <div className="tools">
        <button className="btn ghost" onClick={addSection}>Add a section</button>
        <button className="btn ghost" onClick={copyShareLink}>Copy share link</button>
        <button className="btn ghost" onClick={uncheckAll}>Uncheck all</button>
        <button className="btn danger" onClick={clearList}>Clear list</button>
      </div>

      <div className="ai-tip">
        <p>
          Not sure what to buy, or want help planning? Copy the prompt and paste it
          into Claude or ChatGPT — it&rsquo;ll ask what you need, help you build the
          list (organized by store section), and hand back a link you open here.
        </p>
        <button className="btn ghost" onClick={copyAiPrompt}>Copy prompt for AI</button>
        <span className="ai-tip-note">
          (Pasting the bare page URL often won&rsquo;t work — assistants won&rsquo;t open it.
          Details in <a href="llms.txt">llms.txt</a>.)
        </span>
      </div>

      <details className="load">
        <summary>Load a new list</summary>
        <p className="hint">
          Paste a list below and choose Replace list. One section header per line in CAPS or ending in a colon;
          items underneath, one per line. Use <code>|</code> to add a quantity and a note:{' '}
          <code>Broccoli | 2 heads | one for the quiche</code>
        </p>
        <textarea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          placeholder={'PRODUCE\nBroccoli | 2 heads | one for the quiche\nLemon | 1\n\nDAIRY & EGGS\nFeta | 5 oz'}
        />
        <div className="acts" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button className="btn" onClick={replaceFromPaste}>Replace list</button>
          <button className="btn ghost" onClick={appendFromPaste}>Add to list</button>
        </div>
      </details>

      <div className={'toast' + (toast ? ' up' : '')}>{toast}</div>
    </div>
  )
}

// Re-exported for potential tooling / tests.
export { DEFAULT_LIST, clearStorage }
