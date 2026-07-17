import { useState } from 'react'

/**
 * Host judging controls, rendered inside the clue overlay footer.
 * Flow: (optionally) Reveal the answer → pick who answered → Correct / Wrong /
 * Close. `value` is the score at stake (already doubled when Double Points is
 * on), so Correct adds it and Wrong deducts it. "Cancel" backs out of a
 * misclick without burning the cell.
 */
export default function JudgePanel({
  players,
  value,
  answerRevealed,
  onReveal,
  onJudge,
  onClose,
  onCancel,
}) {
  const [selected, setSelected] = useState(null)
  const hasPlayers = players.length > 0

  return (
    <div className="judge-panel">
      <button type="button" className="reveal-btn" onClick={onReveal} disabled={answerRevealed}>
        {answerRevealed ? '✓ Answer shown to audience' : '👁  Reveal answer to audience'}
      </button>

      <div className="judge-who">
        <span className="judge-who-label">Who answered?</span>
        {hasPlayers ? (
          <div className="judge-players">
            {players.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`judge-player${selected === p.id ? ' selected' : ''}`}
                onClick={() => setSelected(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        ) : (
          <em className="judge-noplayers">Add players first to score this clue.</em>
        )}
      </div>

      <div className="judge-actions">
        <button
          type="button"
          className="judge-correct"
          disabled={!selected}
          onClick={() => onJudge(selected, 'correct')}
        >
          Correct <span className="judge-delta">+{value}</span>
        </button>
        <button
          type="button"
          className="judge-wrong"
          disabled={!selected}
          onClick={() => onJudge(selected, 'wrong')}
        >
          Wrong <span className="judge-delta">−{value}</span>
        </button>
        <button type="button" className="judge-close" onClick={onClose}>
          Close · no score
        </button>
      </div>

      <button type="button" className="judge-cancel" onClick={onCancel}>
        ✕ Cancel (misclick — keep this clue for later)
      </button>
    </div>
  )
}
