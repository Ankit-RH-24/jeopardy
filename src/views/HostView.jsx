import { useCallback, useState } from 'react'
import { useGameSync } from '../state/useGameSync'
import { useConfettiOnPing } from '../state/confetti'
import { buildInitialState, makeId } from '../state/initialState'
import Header from '../components/Header'
import Board from '../components/Board'
import Scoreboard from '../components/Scoreboard'
import ClueOverlay from '../components/ClueOverlay'
import HostControls from '../components/HostControls'
import JudgePanel from '../components/JudgePanel'
import QuestionEditor from '../components/QuestionEditor'

/** Mark the open clue used and close the overlay. */
function markUsedAndClose(s) {
  if (!s.openClue) return { ...s, openClue: null, answerRevealed: false }
  const { catIdx, clueIdx } = s.openClue
  const categories = s.categories.map((cat, ci) =>
    ci !== catIdx
      ? cat
      : {
          ...cat,
          clues: cat.clues.map((cl, cli) => (cli !== clueIdx ? cl : { ...cl, used: true })),
        }
  )
  return { ...s, categories, openClue: null, answerRevealed: false }
}

/**
 * /host — the control view. The single writer of game state (via commit()).
 * Same board as the audience, plus player management, judging, Double Points,
 * an in-app question editor, and reset.
 */
export default function HostView() {
  const { state, commit } = useGameSync('host')
  useConfettiOnPing(state.confettiPing)
  const [editorOpen, setEditorOpen] = useState(false)

  const addPlayer = useCallback(
    (name) => commit((s) => ({ ...s, players: [...s.players, { id: makeId(), name, score: 0 }] })),
    [commit]
  )

  const removePlayer = useCallback(
    (id) => commit((s) => ({ ...s, players: s.players.filter((p) => p.id !== id) })),
    [commit]
  )

  const openClue = useCallback(
    (catIdx, clueIdx) =>
      commit((s) => {
        const clue = s.categories[catIdx]?.clues[clueIdx]
        if (!clue || clue.used || s.openClue) return s
        return { ...s, openClue: { catIdx, clueIdx }, answerRevealed: false }
      }),
    [commit]
  )

  const revealAnswer = useCallback(
    () => commit((s) => (s.openClue && !s.answerRevealed ? { ...s, answerRevealed: true } : s)),
    [commit]
  )

  // outcome: 'correct' | 'wrong' | 'close'
  const judge = useCallback(
    (playerId, outcome) =>
      commit((s) => {
        if (!s.openClue) return s
        const { catIdx, clueIdx } = s.openClue
        const base = s.categories[catIdx].clues[clueIdx].value
        // Double Points really doubles the score awarded/deducted.
        const value = base * (s.doublePoints ? 2 : 1)
        let players = s.players
        let confettiPing = s.confettiPing
        if ((outcome === 'correct' || outcome === 'wrong') && playerId) {
          const delta = outcome === 'correct' ? value : -value
          players = s.players.map((p) => (p.id === playerId ? { ...p, score: p.score + delta } : p))
          // Celebrate every correct answer while Double Points is live.
          if (outcome === 'correct' && s.doublePoints) confettiPing = s.confettiPing + 1
        }
        return markUsedAndClose({ ...s, players, confettiPing })
      }),
    [commit]
  )

  const closeClueNoScore = useCallback(
    () => commit((s) => (s.openClue ? markUsedAndClose(s) : s)),
    [commit]
  )

  // Back out of a misclicked clue without marking it used.
  const cancelClue = useCallback(
    () => commit((s) => (s.openClue ? { ...s, openClue: null, answerRevealed: false } : s)),
    [commit]
  )

  const toggleDouble = useCallback(
    () =>
      commit((s) => {
        const next = !s.doublePoints
        return { ...s, doublePoints: next, confettiPing: next ? s.confettiPing + 1 : s.confettiPing }
      }),
    [commit]
  )

  // Replace the whole question set from the editor. Close any open clue so no
  // dangling {catIdx, clueIdx} can point past the new categories/clues.
  const applyQuestions = useCallback(
    (categories) => {
      commit((s) => ({ ...s, categories, openClue: null, answerRevealed: false }))
      setEditorOpen(false)
    },
    [commit]
  )

  const resetGame = useCallback(() => {
    if (!window.confirm('Reset the game? This clears the whole board and sets every score back to 0.')) return
    commit((s) => {
      const fresh = buildInitialState()
      // Keep the current questions and players (scores zeroed); keep the ping monotonic.
      fresh.categories = s.categories.map((cat) => ({
        name: cat.name,
        clues: cat.clues.map((cl) => ({ ...cl, used: false })),
      }))
      fresh.players = s.players.map((p) => ({ ...p, score: 0 }))
      fresh.confettiPing = s.confettiPing
      return fresh
    })
  }, [commit])

  const openData = state.openClue
    ? state.categories[state.openClue.catIdx]?.clues[state.openClue.clueIdx]
    : null
  const judgeValue = openData ? openData.value * (state.doublePoints ? 2 : 1) : 0

  return (
    <div className={`app host-mode${state.doublePoints ? ' doubled' : ''}`}>
      <Header tag="Host Control" doubling={state.doublePoints} />

      <div className="layout host-layout">
        <div className="board-col">
          <Board
            categories={state.categories}
            doublePoints={state.doublePoints}
            interactive
            onPickClue={openClue}
          />
        </div>

        <aside className="panel-col">
          <Scoreboard players={state.players} doublePoints={state.doublePoints} onRemovePlayer={removePlayer} />
          <HostControls
            onAddPlayer={addPlayer}
            doublePoints={state.doublePoints}
            onToggleDouble={toggleDouble}
            onEditQuestions={() => setEditorOpen(true)}
            onReset={resetGame}
          />
          <p className="panel-hint">
            Click any cell to open a clue on both tabs. Screen-share only the <strong>/board</strong> tab in Meet.
          </p>
        </aside>
      </div>

      <ClueOverlay
        open={state.openClue}
        categories={state.categories}
        doublePoints={state.doublePoints}
        showAnswer
        answerLabel="Correct response"
        footer={
          state.openClue ? (
            <JudgePanel
              key={`${state.openClue.catIdx}-${state.openClue.clueIdx}`}
              players={state.players}
              value={judgeValue}
              answerRevealed={state.answerRevealed}
              onReveal={revealAnswer}
              onJudge={judge}
              onClose={closeClueNoScore}
              onCancel={cancelClue}
            />
          ) : null
        }
      />

      {editorOpen && (
        <QuestionEditor
          categories={state.categories}
          onSave={applyQuestions}
          onClose={() => setEditorOpen(false)}
        />
      )}
    </div>
  )
}
