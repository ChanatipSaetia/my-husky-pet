import { useCallback, useEffect, useRef, useState } from 'react'

export type BreathPhase = 'in' | 'hold' | 'out'

/** 4-7-8 breathing: in 4s, hold 7s, out 8s. */
export const PHASE_SECONDS: Record<BreathPhase, number> = { in: 4, hold: 7, out: 8 }
export const TOTAL_BREATHS = 6
const ORDER: BreathPhase[] = ['in', 'hold', 'out']

interface Tick {
  /** 1-based breath number */
  breath: number
  phaseIdx: number
  secondsLeft: number
}

const FIRST: Tick = { breath: 1, phaseIdx: 0, secondsLeft: PHASE_SECONDS.in }

/** The next second of the session, or null when the session is finished. */
function advance(t: Tick): Tick | null {
  if (t.secondsLeft > 1) return { ...t, secondsLeft: t.secondsLeft - 1 }
  const nextIdx = t.phaseIdx + 1
  if (nextIdx < ORDER.length) {
    return { ...t, phaseIdx: nextIdx, secondsLeft: PHASE_SECONDS[ORDER[nextIdx]] }
  }
  if (t.breath < TOTAL_BREATHS) return { ...FIRST, breath: t.breath + 1 }
  return null
}

/**
 * Runs one session of TOTAL_BREATHS breaths and calls onComplete at the end.
 * `speed` > 1 is only for development/screenshots (?speed=10).
 */
export function useBreathingSession(onComplete: () => void, speed = 1) {
  const [tick, setTick] = useState<Tick | null>(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (!tick) return
    const id = window.setTimeout(() => {
      const next = advance(tick)
      setTick(next)
      if (!next) onCompleteRef.current()
    }, 1000 / speed)
    return () => window.clearTimeout(id)
  }, [tick, speed])

  const start = useCallback(() => setTick({ ...FIRST }), [])
  const stop = useCallback(() => setTick(null), [])

  return {
    active: tick !== null,
    phase: tick ? ORDER[tick.phaseIdx] : null,
    breath: tick?.breath ?? 0,
    secondsLeft: tick?.secondsLeft ?? 0,
    start,
    stop,
  }
}
