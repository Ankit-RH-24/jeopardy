import { useState, useEffect, useRef, useCallback } from 'react'
import { buildInitialState } from './initialState'

export const STORAGE_KEY = 'jeopardy-game-state'
const CHANNEL_NAME = 'jeopardy'

/**
 * Merge a (possibly older / partial) persisted blob onto a fresh base so the
 * app never crashes on a state shape from a previous version.
 */
function normalize(state) {
  const base = buildInitialState()
  if (!state || typeof state !== 'object') return base
  return {
    ...base,
    ...state,
    openClue: state.openClue ?? null,
    answerRevealed: state.answerRevealed ?? false,
    doublePoints: state.doublePoints ?? false,
    confettiPing: typeof state.confettiPing === 'number' ? state.confettiPing : 0,
  }
}

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalize(JSON.parse(raw))
  } catch {
    /* corrupt or unavailable storage — fall through to a clean board */
  }
  return buildInitialState()
}

/**
 * Cross-tab game sync.
 *
 *   const { state, commit } = useGameSync('host')   // read + write
 *   const { state }         = useGameSync('board')  // read only (commit is null)
 *
 * The host is the single writer: every commit persists the full state to
 * localStorage AND broadcasts it over a BroadcastChannel. The board hydrates
 * from localStorage on mount and re-renders on each broadcast, with the window
 * `storage` event as a fallback path.
 */
export function useGameSync(role) {
  const isHost = role === 'host'
  const [state, setState] = useState(loadInitial)

  // A ref mirror of state so commit() can compute the next state synchronously
  // (and run its side effects exactly once, even under React StrictMode).
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  const channelRef = useRef(null)

  useEffect(() => {
    let channel = null
    try {
      channel = new BroadcastChannel(CHANNEL_NAME)
      channelRef.current = channel
      channel.onmessage = (event) => {
        if (event && event.data) {
          stateRef.current = event.data
          setState(event.data)
        }
      }
    } catch {
      /* BroadcastChannel unsupported — the storage event below still syncs tabs */
    }

    const onStorage = (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const next = JSON.parse(event.newValue)
          stateRef.current = next
          setState(next)
        } catch {
          /* ignore malformed payloads */
        }
      }
    }
    window.addEventListener('storage', onStorage)

    return () => {
      window.removeEventListener('storage', onStorage)
      if (channel) channel.close()
      channelRef.current = null
    }
  }, [])

  const commit = useCallback((updater) => {
    const prev = stateRef.current
    const next = typeof updater === 'function' ? updater(prev) : updater
    if (next === prev) return
    stateRef.current = next
    setState(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* storage full / unavailable — in-memory + broadcast still work */
    }
    try {
      channelRef.current?.postMessage(next)
    } catch {
      /* channel closed — ignore */
    }
  }, [])

  // The host seeds localStorage on first mount (if empty) so a board tab that
  // opens later, or a refresh of either tab, hydrates a consistent state.
  useEffect(() => {
    if (!isHost) return
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        commit((s) => ({ ...s }))
      }
    } catch {
      /* ignore */
    }
  }, [isHost, commit])

  return { state, commit: isHost ? commit : null, isHost }
}
