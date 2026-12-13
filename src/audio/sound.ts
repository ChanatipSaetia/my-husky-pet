// All sound is generated in the browser with the Web Audio API:
// works offline, no audio files, no copyright issues.

let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)
  }
  return ctx
}

/** Call from a user gesture (tap/click) so the browser allows sound. */
export function unlockAudio() {
  const c = getCtx()
  if (c.state === 'suspended') void c.resume()
}

export function setMuted(value: boolean) {
  muted = value
  if (ctx && master) {
    master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.05)
  }
}

/** True once the browser has allowed sound (after the first tap). */
export function audioReady() {
  return ctx !== null && ctx.state === 'running'
}

// ---------- Husky voice ----------

/** What the mouth should do while a sound plays. */
export type VoiceMouth = 'awoo' | 'tongue' | 'sneeze'
type VoiceListener = (mouth: VoiceMouth, seconds: number) => void
const voiceListeners = new Set<VoiceListener>()

/** Subscribe to "the husky is making a sound" (for opening its mouth). */
export function onVoice(fn: VoiceListener) {
  voiceListeners.add(fn)
  return () => {
    voiceListeners.delete(fn)
  }
}

function speak(mouth: VoiceMouth, seconds: number) {
  for (const fn of voiceListeners) fn(mouth, seconds)
}

interface VoiceOptions {
  /** [seconds from start, pitch in Hz] */
  pitch: [number, number][]
  duration: number
  /** first two vowel formants at the start and the end (Hz) */
  formants: { from: [number, number]; to: [number, number] }
  volume: number
  vibrato?: number
}

/**
 * A little synthesized dog voice: a buzzy tone shaped by two vowel
 * filters (like a mouth), with a pitch contour and optional wobble.
 */
function voice({ pitch, duration, formants, volume, vibrato = 0 }: VoiceOptions): boolean {
  // Sounds from a tap are scheduled even while the browser is still resuming audio.
  if (!ctx || !master) return false
  const c = ctx
  const t = c.currentTime + 0.02

  const osc = c.createOscillator()
  osc.type = 'sawtooth'
  for (const [at, hz] of pitch) {
    if (at === 0) osc.frequency.setValueAtTime(hz, t)
    else osc.frequency.linearRampToValueAtTime(hz, t + at)
  }

  const lfo = c.createOscillator()
  lfo.frequency.value = 5.5
  const lfoGain = c.createGain()
  lfoGain.gain.setValueAtTime(0, t)
  lfoGain.gain.linearRampToValueAtTime(vibrato, t + duration * 0.4)
  lfo.connect(lfoGain).connect(osc.frequency)

  const amp = c.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.06, duration * 0.25))
  amp.gain.setValueAtTime(volume, t + duration * 0.7)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + duration)

  formants.from.forEach((fromHz, i) => {
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = i === 0 ? 6 : 8
    f.frequency.setValueAtTime(fromHz, t)
    f.frequency.linearRampToValueAtTime(formants.to[i], t + duration * 0.6)
    osc.connect(f).connect(amp)
  })

  const soften = c.createBiquadFilter()
  soften.type = 'lowpass'
  soften.frequency.value = 2600
  amp.connect(soften).connect(master)

  osc.start(t)
  lfo.start(t)
  osc.stop(t + duration + 0.05)
  lfo.stop(t + duration + 0.05)
  return true
}

const A_TO_OO = { from: [850, 1250] as [number, number], to: [380, 820] as [number, number] }
const OO = { from: [420, 900] as [number, number], to: [380, 820] as [number, number] }
const EE = { from: [600, 1900] as [number, number], to: [500, 1700] as [number, number] }

/** The big happy "awoo": rise, a joyful peak, then a gentle fall. */
export function playAwoo() {
  const played = voice({
    pitch: [[0, 520], [0.22, 760], [0.55, 820], [0.95, 700], [1.25, 560]],
    duration: 1.25,
    formants: A_TO_OO,
    volume: 0.5,
    vibrato: 14,
  })
  if (played) speak('awoo', 1.25)
}

/** A short questioning "woo?" — the husky inviting me. */
export function playWoo() {
  const played = voice({
    pitch: [[0, 560], [0.2, 640], [0.45, 860]],
    duration: 0.5,
    formants: OO,
    volume: 0.4,
    vibrato: 8,
  })
  if (played) speak('awoo', 0.5)
}

/** A soft happy yip. */
export function playYip() {
  const played = voice({
    pitch: [[0, 880], [0.06, 1150], [0.18, 900]],
    duration: 0.2,
    formants: EE,
    volume: 0.3,
  })
  if (played) speak('tongue', 0.25)
}

/** A happy little whine, like when being petted. */
export function playWhine() {
  const played = voice({
    pitch: [[0, 950], [0.25, 1250], [0.5, 1100], [0.7, 1180]],
    duration: 0.75,
    formants: EE,
    volume: 0.22,
    vibrato: 25,
  })
  if (played) speak('tongue', 0.75)
}

interface PuffOptions {
  seconds: number
  /** bandpass centre at the start and the end (Hz) */
  from: number
  to: number
  volume: number
  /** how fast it swells in (seconds) */
  attack?: number
  delay?: number
}

/** A breathy puff of filtered noise (huffs, sighs, the "choo" of a sneeze). */
function puff({ seconds, from, to, volume, attack = 0.04, delay = 0 }: PuffOptions) {
  // Sounds from a tap are scheduled even while the browser is still resuming audio.
  if (!ctx || !master) return
  const c = ctx
  const t = c.currentTime + 0.02 + delay
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(from, t)
  bp.frequency.linearRampToValueAtTime(to, t + seconds)
  bp.Q.value = 1.2
  const amp = c.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.exponentialRampToValueAtTime(volume, t + attack)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
  src.connect(bp).connect(amp).connect(master)
  src.start(t)
  src.stop(t + seconds)
}

/** A contented huff: a short breathy puff through the nose. */
export function playHuff() {
  puff({ seconds: 0.45, from: 1400, to: 700, volume: 0.35 })
}

/** A long, happy, contented sigh (being held or rubbed under the chin). */
export function playSigh() {
  puff({ seconds: 1.1, from: 900, to: 420, volume: 0.22, attack: 0.25 })
}

/** A tiny puppy sneeze after a boop on the nose: a little "ih" then "choo". */
export function playSneeze() {
  const played = voice({
    pitch: [[0, 700], [0.14, 980]],
    duration: 0.16,
    formants: EE,
    volume: 0.16,
  })
  puff({ seconds: 0.22, from: 2600, to: 1600, volume: 0.4, attack: 0.01, delay: 0.17 })
  if (played) speak('sneeze', 0.45)
}

/** A random happy petting sound. */
export function playPetSound() {
  const pick = Math.random()
  if (pick < 0.4) playWhine()
  else if (pick < 0.7) playYip()
  else playHuff()
}

// ---------- Calm background music ----------

// A-minor / C-major pentatonic: nothing can clash.
const CHORDS = [
  [220.0, 261.63, 329.63], // A C E
  [196.0, 246.94, 293.66], // G B D
  [174.61, 220.0, 261.63], // F A C
  [196.0, 261.63, 329.63], // G C E
]
const BELLS = [523.25, 587.33, 659.25, 783.99, 880.0]
const CHORD_SECONDS = 8

let musicTimer: number | null = null
let musicBus: GainNode | null = null
let chordIndex = 0

function playPad(freqs: number[], start: number) {
  const c = getCtx()
  if (!musicBus) return
  for (const f of freqs) {
    for (const detune of [-4, 4]) {
      const osc = c.createOscillator()
      osc.type = 'triangle'
      osc.frequency.value = f
      osc.detune.value = detune
      const g = c.createGain()
      g.gain.setValueAtTime(0.0001, start)
      g.gain.linearRampToValueAtTime(0.035, start + 3)
      g.gain.setValueAtTime(0.035, start + CHORD_SECONDS - 1)
      g.gain.linearRampToValueAtTime(0.0001, start + CHORD_SECONDS + 3)
      osc.connect(g).connect(musicBus)
      osc.start(start)
      osc.stop(start + CHORD_SECONDS + 3.1)
    }
  }
}

function playBell(freq: number, start: number) {
  const c = getCtx()
  if (!musicBus) return
  const osc = c.createOscillator()
  osc.type = 'sine'
  osc.frequency.value = freq
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(0.06, start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, start + 3.5)
  osc.connect(g).connect(musicBus)
  osc.start(start)
  osc.stop(start + 3.6)
}

function scheduleBar() {
  const c = getCtx()
  const start = c.currentTime + 0.1
  playPad(CHORDS[chordIndex % CHORDS.length], start)
  chordIndex++
  // A couple of soft bell notes, like distant wind chimes.
  const notes = 1 + Math.floor(Math.random() * 2)
  for (let i = 0; i < notes; i++) {
    const note = BELLS[Math.floor(Math.random() * BELLS.length)]
    playBell(note, start + 1 + Math.random() * (CHORD_SECONDS - 2))
  }
}

export function startMusic() {
  const c = getCtx()
  if (musicTimer !== null || !master) return
  musicBus = c.createGain()
  musicBus.gain.value = 0.9
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 1800
  musicBus.connect(lp).connect(master)
  scheduleBar()
  musicTimer = window.setInterval(scheduleBar, CHORD_SECONDS * 1000)
}

export function stopMusic() {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer)
    musicTimer = null
  }
  if (ctx && musicBus) {
    const bus = musicBus
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.6)
    window.setTimeout(() => bus.disconnect(), 4000)
    musicBus = null
  }
}
