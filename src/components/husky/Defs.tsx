/** Gradients and filters that give the husky its soft, painted look. */
export function Defs() {
  return (
    <defs>
      {/* coat: lighter on top, darker lower down (one gradient for the whole dog) */}
      <linearGradient id="husky-coat" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="360">
        <stop offset="0" stopColor="#5b5157" />
        <stop offset="0.55" stopColor="#3a3337" />
        <stop offset="1" stopColor="#231e22" />
      </linearGradient>
      <linearGradient id="husky-ear" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6c09c" />
        <stop offset="1" stopColor="#e48d66" />
      </linearGradient>
      <radialGradient id="husky-iris" cx="0.42" cy="0.38" r="0.7">
        <stop offset="0" stopColor="#b5e3ff" />
        <stop offset="0.5" stopColor="#4a9be6" />
        <stop offset="1" stopColor="#1f5fa8" />
      </radialGradient>
      {/* soft blur for painted shadows and highlights */}
      <filter id="husky-soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter id="husky-soft-sm" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.5" />
      </filter>
      {/* leg outline fades into the chest at the top */}
      <linearGradient id="leg-fade" gradientUnits="userSpaceOnUse" x1="0" y1="258" x2="0" y2="280">
        <stop offset="0" stopColor="#2a2428" stopOpacity="0" />
        <stop offset="1" stopColor="#2a2428" stopOpacity="1" />
      </linearGradient>
    </defs>
  )
}

/** A soft painted shadow (blurred dark shape). */
export function Shadow({ d, opacity = 0.18 }: { d: string; opacity?: number }) {
  return <path d={d} fill="#2a1f2a" opacity={opacity} filter="url(#husky-soft)" />
}

/** A soft painted highlight (blurred light shape). */
export function Highlight({ d, opacity = 0.22 }: { d: string; opacity?: number }) {
  return <path d={d} fill="#ffffff" opacity={opacity} filter="url(#husky-soft)" />
}
