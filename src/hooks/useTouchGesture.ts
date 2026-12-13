import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import {
  TAP_SECONDS,
  lookAt,
  toSvg,
  zoneAt,
  type Gesture,
  type Look,
  type Pointer,
  type TouchInfo,
  type Zone,
} from '../components/husky'

/** A point inside the husky's box, in px (for hearts). */
export interface BoxPoint {
  x: number
  y: number
}

interface Callbacks {
  /** any press starts (a good moment to unlock audio) */
  onPress?: (p: BoxPoint) => void
  /** a quick tap ended */
  onTap?: (zone: Zone, p: BoxPoint) => void
  /** moving while pressed (stroking or rubbing) */
  onPetMove?: (gesture: Gesture, p: BoxPoint) => void
  /** any press ended (tap, stroke or hold) */
  onRelease?: (p: BoxPoint) => void
}

/** Moving less than this (px) still counts as a tap or a hold. */
const MOVE_PX = 8
/** Pressed this long without moving = hold. */
const HOLD_MS = 500
/** Released sooner than this without moving = tap. */
const TAP_MS = 350
/** Stroking or holding this long = "long" (the husky melts more). */
const LONG_MS = 3000
/** Pressed but stopped moving this long during a stroke = hold. */
const STILL_MS = 700
/** Faster than this (husky widths per second) = rubbing; slower than SLOW = stroking. */
const FAST = 1.3
const SLOW = 0.8
/** The reaction lingers this long after letting go of a stroke or hold. */
const LINGER_MS = 600
/**
 * Moving onto another body part only counts after staying on it this long,
 * so a fast sweep across the husky doesn't flip its reaction every frame.
 */
const ZONE_SETTLE_MS = 180

interface Press {
  /** button or finger down; false = a mouse just moving over the husky */
  pressed: boolean
  startX: number
  startY: number
  startT: number
  lastX: number
  lastY: number
  lastT: number
  moved: boolean
  /** smoothed speed in husky widths per second */
  speed: number
  gesture: Gesture | null
  zone: Zone
  /** a body part the pointer has moved onto, and since when (not counted yet) */
  nextZone: Zone | null
  nextSince: number
  long: boolean
}

const sameTouch = (a: TouchInfo | null, b: TouchInfo | null) =>
  a === b || (a !== null && b !== null && a.zone === b.zone && a.gesture === b.gesture && a.long === b.long)

/**
 * Pointer handling for the husky: works out where it is touched (zone) and
 * how (tap, hold, slow stroke, fast rub), the same way for touch and mouse.
 * Moving a mouse over the husky strokes it, just like dragging a finger;
 * a resting mouse is just watched.
 */
export function useTouchGesture(callbacks: Callbacks) {
  const [touch, setTouchState] = useState<TouchInfo | null>(null)
  const [hovering, setHovering] = useState(false)
  const [look, setLook] = useState<Look>({ x: 0, y: 0 })
  const [pointer, setPointerState] = useState<Pointer | null>(null)
  const pointerZone = useRef<Zone | null>(null)
  /** changes on every new press, so tap reactions vary */
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000))

  const cb = useRef(callbacks)
  useLayoutEffect(() => {
    cb.current = callbacks
  })
  const press = useRef<Press | null>(null)
  const current = useRef<TouchInfo | null>(null)
  const timers = useRef<Record<'hold' | 'long' | 'still' | 'end', number | undefined>>({
    hold: undefined,
    long: undefined,
    still: undefined,
    end: undefined,
  })

  const clear = (...names: (keyof typeof timers.current)[]) => {
    for (const n of names) window.clearTimeout(timers.current[n])
  }
  useEffect(() => () => clear('hold', 'long', 'still', 'end'), [])

  const setTouch = (t: TouchInfo | null) => {
    if (sameTouch(current.current, t)) return
    current.current = t
    setTouchState(t)
  }

  /** Report the current press as a touch (zone + gesture). */
  const show = (p: Press) => {
    if (p.gesture) setTouch({ zone: p.zone, gesture: p.gesture, long: p.long })
  }

  const startLongTimer = (p: Press) => {
    clear('long')
    timers.current.long = window.setTimeout(() => {
      p.long = true
      if (press.current === p) show(p)
    }, LONG_MS)
  }

  const becomeHold = (p: Press) => {
    p.gesture = 'hold'
    p.speed = 0
    show(p)
    startLongTimer(p)
  }

  /** Where the pointer is now (null = left the husky). */
  const setPointer = (svg: { x: number; y: number } | null) => {
    if (!svg) {
      pointerZone.current = null
      setPointerState(null)
      return
    }
    const zone = zoneAt(svg, pointerZone.current)
    pointerZone.current = zone
    setPointerState({ x: svg.x, y: svg.y, zone })
  }

  const locate = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const box = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    const svg = toSvg(box.x, box.y, rect.width, rect.height)
    return { box, svg, width: rect.width }
  }

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const { box, svg } = locate(e)
    const now = performance.now()
    const p: Press = {
      pressed: true,
      startX: box.x,
      startY: box.y,
      startT: now,
      lastX: box.x,
      lastY: box.y,
      lastT: now,
      moved: false,
      speed: 0,
      gesture: null,
      zone: zoneAt(svg),
      nextZone: null,
      nextSince: 0,
      long: false,
    }
    press.current = p
    clear('end', 'hold', 'long', 'still')
    setTouch(null)
    setSeed((s) => s + 1)
    setLook(lookAt(svg))
    setPointer(svg)
    timers.current.hold = window.setTimeout(() => {
      if (press.current === p && !p.moved) becomeHold(p)
    }, HOLD_MS)
    cb.current.onPress?.(box)
  }

  /** A mouse moving over the husky without pressing strokes it, just like touching. */
  const startHover = (box: BoxPoint, svg: ReturnType<typeof locate>['svg']): Press => {
    const now = performance.now()
    const p: Press = {
      pressed: false,
      startX: box.x,
      startY: box.y,
      startT: now,
      lastX: box.x,
      lastY: box.y,
      lastT: now,
      moved: false,
      speed: 0,
      gesture: null,
      zone: zoneAt(svg),
      nextZone: null,
      nextSince: 0,
      long: false,
    }
    press.current = p
    clear('end')
    setSeed((s) => s + 1)
    return p
  }

  /** The stroke is over: the reaction lingers a moment, then stops. */
  const finish = () => {
    press.current = null
    clear('hold', 'long', 'still', 'end')
    timers.current.end = window.setTimeout(() => setTouch(null), LINGER_MS)
  }

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const { box, svg, width } = locate(e)
    let p = press.current
    if (!p && e.pointerType !== 'mouse') return
    setLook(lookAt(svg))
    setPointer(svg)
    if (!p) {
      setHovering(true)
      p = startHover(box, svg)
    }
    const now = performance.now()
    if (!p.moved && Math.hypot(box.x - p.startX, box.y - p.startY) > MOVE_PX) {
      p.moved = true
      clear('hold')
    }
    if (!p.moved) return

    const dt = Math.max(1, now - p.lastT) / 1000
    const step = Math.hypot(box.x - p.lastX, box.y - p.lastY) / width / dt
    p.speed = p.speed * 0.7 + step * 0.3
    p.lastX = box.x
    p.lastY = box.y
    p.lastT = now
    if (step === 0) return

    const before = p.gesture
    if (p.speed > FAST) p.gesture = 'rub'
    else if (p.speed < SLOW || p.gesture === null || p.gesture === 'hold') p.gesture = 'stroke'
    if (before !== 'stroke' && p.gesture === 'stroke') {
      p.long = false
      startLongTimer(p)
    }
    const here = zoneAt(svg)
    if (here === p.zone) p.nextZone = null
    else if (here !== p.nextZone) {
      p.nextZone = here
      p.nextSince = now
    } else if (now - p.nextSince >= ZONE_SETTLE_MS) {
      p.zone = here
      p.nextZone = null
    }
    show(p)

    // stopped moving: still pressing becomes a hold; a hovering mouse just watches
    clear('still')
    timers.current.still = window.setTimeout(() => {
      if (press.current !== p) return
      if (p.pressed) becomeHold(p)
      else finish()
    }, STILL_MS)

    cb.current.onPetMove?.(p.gesture, box)
  }

  const end = (e: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const p = press.current
    if (!p?.pressed) return
    press.current = null
    clear('hold', 'long', 'still', 'end')
    const { box } = locate(e)
    const quick = performance.now() - p.startT < TAP_MS
    if (!cancelled && !p.moved && p.gesture === null && quick) {
      setTouch({ zone: p.zone, gesture: 'tap', long: false })
      timers.current.end = window.setTimeout(() => setTouch(null), TAP_SECONDS * 1000)
      cb.current.onTap?.(p.zone, box)
    } else {
      // a slow press-and-release counts as a short hold
      if (p.gesture === null) setTouch({ zone: p.zone, gesture: 'hold', long: false })
      timers.current.end = window.setTimeout(() => setTouch(null), LINGER_MS)
    }
    if (!cancelled) cb.current.onRelease?.(box)
    if (e.pointerType !== 'mouse') {
      setLook({ x: 0, y: 0 })
      setPointer(null)
    }
  }

  const onPointerLeave = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    setHovering(false)
    setPointer(null)
    if (press.current && !press.current.pressed) finish()
    if (!press.current) setLook({ x: 0, y: 0 })
  }

  return {
    touch,
    hovering,
    look,
    pointer,
    seed,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: PointerEvent<HTMLElement>) => end(e, false),
      onPointerCancel: (e: PointerEvent<HTMLElement>) => end(e, true),
      onPointerLeave,
    },
  }
}
