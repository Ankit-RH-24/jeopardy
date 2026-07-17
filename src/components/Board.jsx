import ClueCell from './ClueCell'

/**
 * The 5×6 category grid. Renders category headers in the first grid row, then
 * one ClueCell per (category, row). `interactive` + `onPickClue` are host-only;
 * the board view passes neither, so its cells are inert.
 */
export default function Board({ categories, doublePoints, interactive = false, onPickClue }) {
  const rowCount = categories.reduce((max, cat) => Math.max(max, cat.clues.length), 0)
  const rows = Array.from({ length: rowCount }, (_, i) => i)

  return (
    <div
      className={`board${doublePoints ? ' doubled' : ''}`}
      style={{ '--cols': categories.length, '--rows': rowCount }}
    >
      {categories.map((cat, ci) => (
        <div className="category-head" key={`head-${ci}`}>
          <span>{cat.name}</span>
        </div>
      ))}

      {rows.map((ri) =>
        categories.map((cat, ci) => {
          const clue = cat.clues[ri]
          if (!clue) {
            return <div className="clue-cell used" key={`${ci}-${ri}`} aria-hidden="true" />
          }
          return (
            <ClueCell
              key={`${ci}-${ri}`}
              value={clue.value}
              used={clue.used}
              doublePoints={doublePoints}
              interactive={interactive}
              onClick={() => onPickClue && onPickClue(ci, ri)}
            />
          )
        })
      )}
    </div>
  )
}
