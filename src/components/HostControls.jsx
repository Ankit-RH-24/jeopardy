import { useState } from 'react'

/**
 * Host-only side panel: add players, edit questions, toggle Double Points, reset.
 * (Player scores/removal live in the Scoreboard; judging lives in JudgePanel.)
 */
export default function HostControls({
  onAddPlayer,
  doublePoints,
  onToggleDouble,
  onEditQuestions,
  onReset,
}) {
  const [name, setName] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onAddPlayer(trimmed)
    setName('')
  }

  return (
    <div className="host-controls">
      <form className="add-player" onSubmit={submit}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a player…"
          aria-label="New player name"
          maxLength={24}
        />
        <button type="submit">Add</button>
      </form>

      <button type="button" className="edit-questions-btn" onClick={onEditQuestions}>
        ✎ Edit questions
      </button>

      <button
        type="button"
        className={`dbl-toggle${doublePoints ? ' on' : ''}`}
        onClick={onToggleDouble}
        aria-pressed={doublePoints}
      >
        <span className="dbl-toggle-track" aria-hidden="true">
          <span className="dbl-toggle-thumb" />
        </span>
        <span className="dbl-toggle-label">Double Points · 2× · {doublePoints ? 'ON' : 'OFF'}</span>
      </button>

      <button type="button" className="reset-btn" onClick={onReset}>
        Reset game
      </button>
    </div>
  )
}
