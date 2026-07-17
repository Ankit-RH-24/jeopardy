import questions from '../data/questions.json'

/**
 * Generate a stable-enough unique id for a player.
 * Runs in the browser, so crypto.randomUUID is available in every modern browser;
 * the fallback keeps things working in odd/older environments.
 */
export function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'p_' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

/**
 * Build a fresh runtime game state from the hand-editable questions.json.
 * Everything is deep-copied so gameplay never mutates the imported module.
 */
export function buildInitialState() {
  return {
    categories: questions.categories.map((cat) => ({
      name: cat.name,
      clues: cat.clues.map((clue) => ({
        value: clue.value,
        clue: clue.clue,
        answer: clue.answer,
        used: false,
      })),
    })),
    players: (questions.players || []).map((p) => ({
      id: p.id || makeId(),
      name: p.name,
      score: typeof p.score === 'number' ? p.score : 0,
    })),
    // Currently-open clue: { catIdx, clueIdx } or null.
    openClue: null,
    // Whether the open clue's answer has been revealed to the audience board.
    answerRevealed: false,
    // "Double Points" mode — when on, every clue is worth 2× (both the value
    // shown on the board AND the score awarded/deducted when judging).
    doublePoints: false,
    // Monotonic counter; bumping it triggers a confetti burst on every tab.
    confettiPing: 0,
  }
}
