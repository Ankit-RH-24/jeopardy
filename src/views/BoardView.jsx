import { useGameSync } from '../state/useGameSync'
import { useConfettiOnPing } from '../state/confetti'
import Header from '../components/Header'
import Board from '../components/Board'
import Scoreboard from '../components/Scoreboard'
import ClueOverlay from '../components/ClueOverlay'

/**
 * /board — the audience view. Read-only: it renders whatever the host broadcasts
 * and never mutates game state. This is the tab you screen-share in Meet.
 */
export default function BoardView() {
  const { state } = useGameSync('board')
  useConfettiOnPing(state.confettiPing)

  return (
    <div className={`app board-mode${state.doublePoints ? ' doubled' : ''}`}>
      <Header tag="Audience" doubling={state.doublePoints} />

      <div className="layout board-layout">
        <Board categories={state.categories} doublePoints={state.doublePoints} interactive={false} />
        <Scoreboard players={state.players} doublePoints={state.doublePoints} />
      </div>

      <ClueOverlay
        open={state.openClue}
        categories={state.categories}
        doublePoints={state.doublePoints}
        showAnswer={state.answerRevealed}
        answerLabel="Answer"
      />
    </div>
  )
}
