import { useEffect, useLayoutEffect, useRef } from 'react'
import { activeActions, resolvePose } from './registry'
import type { HuskyPose, MotionInput } from './types'

/** The same action does not replay its start sound within this time. */
const SOUND_COOLDOWN_MS = 4000

/**
 * Resolve the husky's pose for this input, and call `onStart` for each action
 * that has just become active.
 */
export function useHuskyActions(input: MotionInput): HuskyPose {
  const active = activeActions(input)
  const ids = active.map((a) => a.id).join(' ')
  const prev = useRef<Set<string>>(new Set())
  const lastStart = useRef(new Map<string, number>())
  const inputRef = useRef(input)
  useLayoutEffect(() => {
    inputRef.current = input
  })

  useEffect(() => {
    const now = performance.now()
    const current = new Set(ids ? ids.split(' ') : [])
    for (const a of activeActions(inputRef.current)) {
      if (prev.current.has(a.id)) continue
      if (now - (lastStart.current.get(a.id) ?? -Infinity) < SOUND_COOLDOWN_MS) continue
      lastStart.current.set(a.id, now)
      a.onStart(inputRef.current)
    }
    prev.current = current
  }, [ids])

  return resolvePose(input, active)
}
