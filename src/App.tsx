import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  audioReady,
  playAwoo,
  playPetSound,
  playWoo,
  playYip,
  onVoice,
  type VoiceMouth,
  setMuted,
  startMusic,
  stopMusic,
  unlockAudio,
} from './audio/sound'
import { Husky, type HuskyMood } from './components/husky'
import { SnowScene } from './components/SnowScene'
import {
  PHASE_SECONDS,
  TOTAL_BREATHS,
  useBreathingSession,
} from './hooks/useBreathingSession'

type Stage = 'welcome' | 'breathing' | 'celebrating' | 'rested'

interface Heart {
  id: number
  x: number
  y: number
}

// ?speed=10 speeds the session up (only for development / screenshots).
const SPEED = Math.max(1, Number(new URLSearchParams(location.search).get('speed')) || 1)
const CELEBRATE_MS = 2600
const MUTE_KEY = 'husky:muted'

const PHASE_LABEL = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out' } as const

export default function App() {
  const [stage, setStage] = useState<Stage>('welcome')
  const [muted, setMutedState] = useState(() => localStorage.getItem(MUTE_KEY) === '1')
  const [music, setMusic] = useState(false) // off by default (spec)
  const [petting, setPetting] = useState(false)
  const [lookX, setLookX] = useState(0)
  const [hearts, setHearts] = useState<Heart[]>([])
  const [card, setCard] = useState<'hidden' | 'ask' | 'go'>('hidden')
  const [restInvite, setRestInvite] = useState(false)
  const [speaking, setSpeaking] = useState<VoiceMouth | null>(null)

  const greeted = useRef(false)
  const pettingTimer = useRef<number | null>(null)
  const lastHeart = useRef(0)
  const lastPoint = useRef<{ x: number; y: number } | null>(null)
  const heartId = useRef(0)
  const nextPetSound = useRef(0)

  const onSessionComplete = useCallback(() => {
    setStage('celebrating')
    playAwoo()
    window.setTimeout(() => {
      setStage('rested')
      setCard('ask')
    }, CELEBRATE_MS)
  }, [])

  const session = useBreathingSession(onSessionComplete, SPEED)

  // Open the husky's mouth only while it is making a sound.
  useEffect(() => {
    let t: number | undefined
    const off = onVoice((mouth, seconds) => {
      setSpeaking(mouth)
      window.clearTimeout(t)
      t = window.setTimeout(() => setSpeaking(null), seconds * 1000)
    })
    return () => {
      off()
      window.clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    setMuted(muted)
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  }, [muted])

  // While resting after a session, the husky now and then joyfully invites me
  // to breathe or pet again. It never gets sad if I don't.
  useEffect(() => {
    if (stage !== 'rested') return
    let inviting = false
    let t = window.setTimeout(function tick() {
      inviting = !inviting
      setRestInvite(inviting)
      t = window.setTimeout(tick, inviting ? 9000 : 14000)
    }, 12000)
    return () => {
      window.clearTimeout(t)
      setRestInvite(false)
    }
  }, [stage])

  const beginBreathing = () => {
    unlockAudio()
    setCard('hidden')
    setStage('breathing')
    session.start()
  }

  const stopBreathing = () => {
    session.stop()
    setStage('welcome')
  }

  const spawnHeart = (x: number, y: number) => {
    const id = ++heartId.current
    setHearts((h) => [...h.slice(-10), { id, x, y }])
    window.setTimeout(() => setHearts((h) => h.filter((p) => p.id !== id)), 1400)
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    // Mouse: hovering and moving counts as stroking. Touch/pen: only while pressed.
    if (e.pointerType !== 'mouse' && e.buttons === 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const prev = lastPoint.current
    lastPoint.current = { x, y }
    if (!prev) return
    const moved = Math.hypot(x - prev.x, y - prev.y)
    if (moved < 2) return

    setLookX(Math.max(-1, Math.min(1, (x / rect.width - 0.5) * 2)))
    setPetting(true)
    if (pettingTimer.current !== null) window.clearTimeout(pettingTimer.current)
    pettingTimer.current = window.setTimeout(() => setPetting(false), 700)

    const now = performance.now()
    // happy whines, yips and huffs every couple of seconds while being petted
    if (now > nextPetSound.current) {
      playPetSound()
      nextPetSound.current = now + 1600 + Math.random() * 1400
    }
    if (now - lastHeart.current > 280) {
      lastHeart.current = now
      spawnHeart(x, y)
    }
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    unlockAudio()
    if (!greeted.current) {
      greeted.current = true
      playAwoo()
    }
    const rect = e.currentTarget.getBoundingClientRect()
    spawnHeart(e.clientX - rect.left, e.clientY - rect.top)
    if (stage === 'welcome') beginBreathing()
  }

  const toggleMusic = () => {
    unlockAudio()
    if (music) stopMusic()
    else startMusic()
    setMusic(!music)
  }

  let mood: HuskyMood = 'idle'
  if (stage === 'welcome') mood = 'inviting'
  else if (stage === 'breathing') mood = 'breathing'
  else if (stage === 'celebrating') mood = 'celebrating'
  else mood = restInvite ? 'inviting' : 'resting'

  // While begging, the husky now and then says a little "woo?" or yip.
  // (Only once sound is allowed, i.e. after the first tap.)
  useEffect(() => {
    if (mood !== 'inviting') return
    let t = window.setTimeout(function speak() {
      if (audioReady()) {
        if (Math.random() < 0.65) playWoo()
        else playYip()
      }
      t = window.setTimeout(speak, 8000 + Math.random() * 4000)
    }, 2500 + Math.random() * 2000)
    return () => window.clearTimeout(t)
  }, [mood])

  const phase = session.phase
  const phaseDuration = phase ? PHASE_SECONDS[phase] / SPEED : 1
  const inhaled = phase === 'in' || phase === 'hold'

  return (
    <main className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden">
      <SnowScene />

      {/* top controls */}
      <div className="absolute right-4 top-4 z-20 flex gap-2 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          onClick={toggleMusic}
          aria-pressed={music}
          className={`rounded-full px-4 py-2 text-sm font-semibold shadow-sm backdrop-blur transition ${
            music ? 'bg-white/90 text-ink' : 'bg-white/50 text-ink/60'
          }`}
        >
          🎵 Music {music ? 'on' : 'off'}
        </button>
        <button
          type="button"
          onClick={() => setMutedState((m) => !m)}
          aria-label={muted ? 'Unmute' : 'Mute'}
          className="rounded-full bg-white/60 px-3 py-2 text-sm shadow-sm backdrop-blur"
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>

      <div className="relative z-10 flex w-full flex-col items-center px-4">
        {/* top text */}
        <div className="mb-2 flex h-24 flex-col items-center justify-end text-center">
          <AnimatePresence mode="wait">
            {stage === 'breathing' && phase ? (
              <motion.div
                key={`${session.breath}-${phase}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
                transition={{ duration: 0.35 }}
              >
                <div className="text-3xl font-bold tracking-wide sm:text-4xl">{PHASE_LABEL[phase]}</div>
                <div className="mt-1 text-xl tabular-nums text-ink/60">{session.secondsLeft}</div>
              </motion.div>
            ) : stage === 'celebrating' ? (
              <motion.div
                key="celebrate"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-3xl font-bold"
              >
                Awoo! We did it 💙
              </motion.div>
            ) : stage === 'rested' ? (
              <motion.div key="rested" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="text-2xl font-semibold">I'm right here with you</div>
                <div className="mt-1 text-base text-ink/60">Pet me anytime 🐾</div>
              </motion.div>
            ) : (
              <motion.div key="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="text-2xl font-semibold sm:text-3xl">Hi! I'm so happy you're here</div>
                <div className="mt-1 text-base text-ink/60">Tap me, let's breathe together 🐾</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* husky + breathing glow */}
        <div
          data-testid="husky"
          className="relative aspect-[400/372] w-[min(92vw,540px,calc((100vh-250px)*1.075))] cursor-pointer touch-none"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => (lastPoint.current = null)}
          onPointerUp={handlePointerUp}
        >
          {/* breathing glow + ring: grows on "in", stays on "hold", shrinks on "out" */}
          <div className="pointer-events-none absolute left-1/2 top-[55%] aspect-square w-[95%] -translate-x-1/2 -translate-y-1/2">
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(205,225,250,0.85) 42%, rgba(205,225,250,0) 70%)',
              }}
              animate={
                stage === 'breathing'
                  ? { scale: inhaled ? 1.2 : 0.7, opacity: 1 }
                  : { scale: 0.9, opacity: 0.45 }
              }
              transition={{
                duration: stage === 'breathing' ? (phase === 'hold' ? 0.3 : phaseDuration) : 1.5,
                ease: 'easeInOut',
              }}
            />
            <motion.div
              className="absolute inset-[14%] rounded-full border-[3px] border-white/90"
              animate={
                stage === 'breathing'
                  ? { scale: inhaled ? 1.12 : 0.72, opacity: 0.9 }
                  : { scale: 0.8, opacity: 0 }
              }
              transition={{
                duration: stage === 'breathing' ? (phase === 'hold' ? 0.3 : phaseDuration) : 1,
                ease: 'easeInOut',
              }}
            />
          </div>
          <div className="absolute inset-0">
            <Husky
              mood={mood}
              breathPhase={phase}
              phaseDuration={phaseDuration}
              petting={petting}
              lookX={lookX}
              speaking={speaking}
            />
          </div>

          <AnimatePresence>
            {hearts.map((h) => (
              <motion.span
                key={h.id}
                className="pointer-events-none absolute text-2xl"
                style={{ left: h.x - 12, top: h.y - 16 }}
                initial={{ opacity: 0, y: 0, scale: 0.6 }}
                animate={{ opacity: [0, 1, 0], y: -60, scale: 1 }}
                transition={{ duration: 1.3, ease: 'easeOut' }}
              >
                💙
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        {/* bottom area */}
        <div className="mt-3 flex h-28 flex-col items-center justify-start gap-3">
          {stage === 'breathing' && (
            <>
              <div className="flex gap-2" aria-label={`Breath ${session.breath} of ${TOTAL_BREATHS}`}>
                {Array.from({ length: TOTAL_BREATHS }, (_, i) => (
                  <span
                    key={i}
                    className={`h-3 w-3 rounded-full transition-colors duration-700 ${
                      i < session.breath ? 'bg-[#6c8cc0]' : 'bg-white/80'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={stopBreathing}
                className="rounded-full px-4 py-1.5 text-sm text-ink/50 hover:text-ink/80"
              >
                Stop
              </button>
            </>
          )}

          {stage === 'rested' && card === 'hidden' && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={beginBreathing}
              className="rounded-full bg-white/80 px-5 py-2.5 font-semibold shadow-sm"
            >
              Breathe with me again 🐾
            </motion.button>
          )}

          <AnimatePresence>
            {card !== 'hidden' && (
              <motion.div
                key="card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col items-center gap-3 rounded-3xl bg-white/85 px-6 py-4 text-center shadow-md backdrop-blur"
              >
                {card === 'ask' ? (
                  <>
                    <div className="text-lg font-semibold">❄️ Let's splash some cold water?</div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCard('go')
                          window.setTimeout(() => setCard('hidden'), 5000)
                        }}
                        className="rounded-full bg-[#dbe9fb] px-4 py-1.5 font-semibold"
                      >
                        Okay 💧
                      </button>
                      <button
                        type="button"
                        onClick={() => setCard('hidden')}
                        className="rounded-full px-4 py-1.5 text-ink/60"
                      >
                        Maybe later
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-lg font-semibold">Go on, I'll wait right here 🐾</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  )
}
