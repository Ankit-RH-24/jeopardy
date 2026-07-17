/**
 * Live scoreboard, shared by both tabs. The current leader (top score, once
 * anyone is above 0) gets a crown + glow. On the host, pass `onRemovePlayer`
 * to show an inline ✕ for removing a player.
 */
export default function Scoreboard({ players, doublePoints, onRemovePlayer }) {
  const maxScore = players.reduce((max, p) => Math.max(max, p.score), 0)
  const hasLeader = maxScore > 0

  return (
    <section className={`scoreboard${doublePoints ? ' doubled' : ''}`} aria-label="Scoreboard">
      {players.length === 0 ? (
        <p className="scoreboard-empty">No players yet.</p>
      ) : (
        <ul className="scoreboard-list">
          {players.map((p) => {
            const isLeader = hasLeader && p.score === maxScore
            const classes = ['score-item']
            if (isLeader) classes.push('leader')
            if (p.score < 0) classes.push('negative')
            return (
              <li key={p.id} className={classes.join(' ')}>
                {isLeader && <span className="crown" aria-hidden="true">👑</span>}
                <span className="score-name">{p.name}</span>
                <span className="score-value">{p.score}</span>
                {onRemovePlayer && (
                  <button
                    type="button"
                    className="score-remove"
                    onClick={() => onRemovePlayer(p.id)}
                    aria-label={`Remove ${p.name}`}
                    title={`Remove ${p.name}`}
                  >
                    ×
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
