import confetti from 'canvas-confetti'
import { useEffect, useRef } from 'react'

const THEME_COLORS = ['#FFCC00', '#060CE9', '#ffffff', '#7b2ff7', '#f5c518']

/**
 * A celebratory burst: one big center pop plus ~1.2s of streamers from the
 * bottom corners. Colors match the Jeopardy / Double-Points palette.
 */
export function fireConfetti() {
  confetti({
    particleCount: 140,
    spread: 100,
    startVelocity: 45,
    origin: { y: 0.6 },
    colors: THEME_COLORS,
    zIndex: 9999,
  })

  const durationMs = 1200
  const end = Date.now() + durationMs
  const frame = () => {
    const timeLeft = end - Date.now()
    if (timeLeft <= 0) return
    const count = Math.max(10, Math.floor(55 * (timeLeft / durationMs)))
    confetti({ particleCount: count, angle: 60, spread: 70, startVelocity: 50, origin: { x: 0, y: 0.75 }, colors: THEME_COLORS, zIndex: 9999 })
    confetti({ particleCount: count, angle: 120, spread: 70, startVelocity: 50, origin: { x: 1, y: 0.75 }, colors: THEME_COLORS, zIndex: 9999 })
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

/**
 * Fires confetti whenever `ping` increases. Both tabs watch the shared
 * confettiPing counter, so a burst on the host mirrors onto the board.
 * Never fires on the initial mount / hydration.
 */
export function useConfettiOnPing(ping) {
  const prevPing = useRef(ping)
  useEffect(() => {
    if (typeof ping === 'number' && ping > prevPing.current) {
      fireConfetti()
    }
    prevPing.current = ping
  }, [ping])
}
