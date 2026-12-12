import type { CSSProperties } from 'react'

// Generated once when the app loads, so snowflakes never jump on re-render.
const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  size: 3 + Math.random() * 5,
  duration: 14 + Math.random() * 16,
  delay: -Math.random() * 30,
  drift: -30 + Math.random() * 60,
  opacity: 0.5 + Math.random() * 0.45,
}))

/** Quiet snowy background: soft sky, distant hills and pines, slow falling snow. */
export function SnowScene() {

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-b from-[#cfdff2] via-[#e4edf8] to-[#f3f7fc]" />

      {/* distant hills and pines */}
      <svg
        className="absolute bottom-0 left-0 h-[48%] w-full"
        viewBox="0 0 1200 400"
        preserveAspectRatio="xMidYMax slice"
      >
        <path d="M0 170 C200 110 380 150 560 120 C760 90 950 150 1200 110 L1200 400 L0 400 Z" fill="#dce7f4" />
        {[90, 160, 230, 960, 1040, 1110].map((x, i) => (
          <path
            key={x}
            d={`M${x} ${150 - (i % 2) * 14} l-26 62 h52 Z M${x} ${120 - (i % 2) * 14} l-20 48 h40 Z`}
            fill="#c3d3e7"
          />
        ))}
        <path d="M0 250 C260 200 480 240 700 215 C900 192 1050 230 1200 210 L1200 400 L0 400 Z" fill="#eaf1f9" />
        <path d="M0 320 C300 290 600 310 900 295 C1020 290 1120 300 1200 296 L1200 400 L0 400 Z" fill="#f8fbfe" />
      </svg>

      {FLAKES.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': `${f.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
