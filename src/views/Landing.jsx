import Header from '../components/Header'

/**
 * Simple entry page explaining the two-tab workflow, with links into each view.
 * The board opens in a new tab (that's the one you screen-share).
 */
export default function Landing() {
  return (
    <div className="app landing-mode">
      <Header />
      <main className="landing">
        <p className="landing-lead">
          A two-tab party game for Coffee Friday — one browser, no backend, no buzzers.
        </p>

        <div className="landing-cards">
          <a className="landing-card host" href="/host">
            <span className="landing-card-title">Host Control</span>
            <span className="landing-card-sub">
              Pick clues, judge answers, keep score, edit questions, flip Double Points. Keep this tab private.
            </span>
            <span className="landing-card-go">Open Host →</span>
          </a>

          <a className="landing-card board" href="/board" target="_blank" rel="noopener noreferrer">
            <span className="landing-card-title">Audience Board</span>
            <span className="landing-card-sub">
              The big, read-only board and scoreboard. Screen-share only this tab in Meet.
            </span>
            <span className="landing-card-go">Open Board ↗</span>
          </a>
        </div>

        <p className="landing-hint">
          Tip: open <strong>Host Control</strong> here, then open the <strong>Audience Board</strong> in a
          second tab and share just that one. Everything you do on the host reflects on the board instantly —
          and a refresh of either tab restores the game.
        </p>
      </main>
    </div>
  )
}
