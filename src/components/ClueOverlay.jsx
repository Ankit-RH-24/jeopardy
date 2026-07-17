/**
 * Full-screen open-clue view, shared by both tabs.
 * - Board passes `showAnswer={answerRevealed}` so the audience only sees the
 *   response after the host reveals it.
 * - Host passes `showAnswer` (always true) plus a `footer` (the judge panel).
 * When Double Points is on, the big value shows 2× on both tabs (and the host
 * judges with that doubled value via the footer buttons).
 */
export default function ClueOverlay({
  open,
  categories,
  doublePoints,
  showAnswer,
  answerLabel = 'Answer',
  footer,
}) {
  if (!open) return null
  const cat = categories[open.catIdx]
  const clue = cat?.clues[open.clueIdx]
  if (!clue) return null

  const valueDisplay = clue.value * (doublePoints ? 2 : 1)

  return (
    <div className={`clue-overlay${doublePoints ? ' doubled' : ''}`} role="dialog" aria-modal="true">
      <div className="clue-overlay-inner">
        <div className="clue-overlay-top">
          <span className="clue-overlay-cat">{cat.name}</span>
          <span className="clue-overlay-value">{valueDisplay}</span>
          {doublePoints && <span className="clue-overlay-dbl">2×</span>}
        </div>

        <div className="clue-overlay-clue">{clue.clue}</div>

        {showAnswer && (
          <div className="clue-overlay-answer">
            <span className="answer-label">{answerLabel}</span>
            <span className="answer-text">{clue.answer}</span>
          </div>
        )}

        {footer ? <div className="clue-overlay-footer">{footer}</div> : null}
      </div>
    </div>
  )
}
