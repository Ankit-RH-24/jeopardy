/**
 * Shared header. "JEOPARDY!" is the dominant title; Rocket Health · Coffee Friday
 * sits above it as a small, understated wordmark. `tag` shows a corner role pill
 * ("Host Control" / "Audience"). `doubling` shows a "2× POINTS" banner (mirrored
 * on both tabs) while Double Points mode is live.
 */
export default function Header({ tag, doubling }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-rocket" aria-hidden="true">🚀</span>
        <span className="brand-name">Rocket Health</span>
        <span className="brand-dot" aria-hidden="true">·</span>
        <span className="brand-event">Coffee Friday</span>
      </div>
      <h1 className="jeopardy-title">JEOPARDY!</h1>
      {doubling ? <span className="dbl-banner" aria-live="polite">2× Points Live</span> : null}
      {tag ? <span className="role-tag">{tag}</span> : null}
    </header>
  )
}
