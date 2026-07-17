import { useState } from 'react'
import { buildInitialState } from '../state/initialState'

function download(filename, text) {
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const cloneCats = (cats) =>
  cats.map((c) => ({ name: c.name, clues: c.clues.map((cl) => ({ ...cl })) }))

// A blank clue whose value continues the ladder of the ones already in a column.
const newClue = (clues) => {
  const last = clues.length ? clues[clues.length - 1].value : 0
  return { value: last ? last + 100 : 100, clue: '', answer: '', used: false }
}

/**
 * Host-only question editor ("Edit mode"). Edits a local draft — nothing reaches
 * the board until "Save & apply". The host can rename category headers, edit
 * point values, edit clues/answers, and add or remove both questions and whole
 * categories. Existing clues keep their `used` flag so editing mid-game doesn't
 * wipe board progress.
 */
export default function QuestionEditor({ categories, onSave, onClose }) {
  const [draft, setDraft] = useState(() => cloneCats(categories))

  const setCatName = (ci, name) => setDraft((d) => d.map((c, i) => (i === ci ? { ...c, name } : c)))

  const setClueField = (ci, cli, field, value) =>
    setDraft((d) =>
      d.map((c, i) =>
        i !== ci
          ? c
          : { ...c, clues: c.clues.map((cl, j) => (j !== cli ? cl : { ...cl, [field]: value })) }
      )
    )

  const setClueValue = (ci, cli, raw) => {
    const n = parseInt(raw, 10)
    setClueField(ci, cli, 'value', Number.isNaN(n) ? 0 : Math.max(0, n))
  }

  const addClue = (ci) =>
    setDraft((d) => d.map((c, i) => (i === ci ? { ...c, clues: [...c.clues, newClue(c.clues)] } : c)))

  const removeClue = (ci, cli) =>
    setDraft((d) =>
      d.map((c, i) => (i === ci ? { ...c, clues: c.clues.filter((_, j) => j !== cli) } : c))
    )

  const addCategory = () =>
    setDraft((d) => [...d, { name: '', clues: [newClue([])] }])

  const removeCategory = (ci) => {
    if (draft.length <= 1) {
      window.alert('Keep at least one category.')
      return
    }
    if (!window.confirm(`Remove the "${draft[ci].name || 'untitled'}" category and all its questions?`)) return
    setDraft((d) => d.filter((_, i) => i !== ci))
  }

  const resetToSample = () => {
    if (!window.confirm('Replace every question with the built-in sample set? This clears your edits in this editor.')) return
    setDraft(cloneCats(buildInitialState().categories))
  }

  const exportJson = () => {
    const data = {
      categories: draft.map((c) => ({
        name: c.name,
        clues: c.clues.map((cl) => ({ value: cl.value, clue: cl.clue, answer: cl.answer, used: false })),
      })),
      players: [],
    }
    download('questions.json', JSON.stringify(data, null, 2))
  }

  const save = () => {
    // Carry each clue's existing `used` flag (kept in the draft) so applying
    // edits mid-game doesn't reset which clues have already been played.
    onSave(cloneCats(draft))
  }

  return (
    <div className="editor-overlay" role="dialog" aria-modal="true">
      <div className="editor">
        <header className="editor-head">
          <div>
            <h2>Edit questions</h2>
            <p className="editor-sub">
              Rename headers, set point values, edit clues &amp; answers, and add or remove questions and
              categories. Changes appear on the board only when you <strong>Save &amp; apply</strong>. Use{' '}
              <strong>Export</strong> to save your set as <code>questions.json</code> for next time.
            </p>
          </div>
          <button type="button" className="editor-x" onClick={onClose} aria-label="Close editor">✕</button>
        </header>

        <div className="editor-body">
          {draft.map((cat, ci) => (
            <section className="editor-cat" key={ci}>
              <div className="editor-cat-top">
                <input
                  className="editor-cat-name"
                  value={cat.name}
                  onChange={(e) => setCatName(ci, e.target.value)}
                  placeholder={`Category ${ci + 1} header`}
                  aria-label={`Category ${ci + 1} header`}
                />
                <button
                  type="button"
                  className="editor-remove-cat"
                  onClick={() => removeCategory(ci)}
                  title="Remove this category"
                >
                  Remove category
                </button>
              </div>

              {cat.clues.map((cl, cli) => (
                <div className="editor-clue" key={cli}>
                  <input
                    className="editor-value"
                    type="number"
                    min="0"
                    step="1"
                    value={cl.value}
                    onChange={(e) => setClueValue(ci, cli, e.target.value)}
                    aria-label={`Point value for ${cat.name || `category ${ci + 1}`} question ${cli + 1}`}
                  />
                  <div className="editor-fields">
                    <textarea
                      className="editor-clue-text"
                      value={cl.clue}
                      onChange={(e) => setClueField(ci, cli, 'clue', e.target.value)}
                      placeholder="Clue (the prompt shown to players)"
                      rows={2}
                      aria-label={`Clue text for ${cat.name || `category ${ci + 1}`} question ${cli + 1}`}
                    />
                    <input
                      className="editor-answer-text"
                      value={cl.answer}
                      onChange={(e) => setClueField(ci, cli, 'answer', e.target.value)}
                      placeholder="Answer (e.g. What is …?)"
                      aria-label={`Answer for ${cat.name || `category ${ci + 1}`} question ${cli + 1}`}
                    />
                  </div>
                  <button
                    type="button"
                    className="editor-remove-clue"
                    onClick={() => removeClue(ci, cli)}
                    aria-label="Remove this question"
                    title="Remove this question"
                  >
                    ✕
                  </button>
                </div>
              ))}

              <button type="button" className="editor-add-clue" onClick={() => addClue(ci)}>
                + Add question
              </button>
            </section>
          ))}

          <button type="button" className="editor-add-cat" onClick={addCategory}>
            + Add category
          </button>
        </div>

        <footer className="editor-foot">
          <div className="editor-foot-left">
            <button type="button" className="editor-secondary" onClick={exportJson}>⬇ Export questions.json</button>
            <button type="button" className="editor-secondary" onClick={resetToSample}>Reset to sample</button>
          </div>
          <div className="editor-foot-right">
            <button type="button" className="editor-cancel-btn" onClick={onClose}>Cancel</button>
            <button type="button" className="editor-save-btn" onClick={save}>Save &amp; apply</button>
          </div>
        </footer>
      </div>
    </div>
  )
}
