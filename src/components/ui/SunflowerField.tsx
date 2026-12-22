import type { CSSProperties } from 'react'
import Sunflower from './Sunflower'

// x: % del ancho · h: alto del tallo en px · s: tamaño de la flor
const FLOWERS = [
  { x: 4, h: 120, s: 84, d: 0.35 },
  { x: 96, h: 128, s: 88, d: 0.45 },
  { x: 25, h: 74, s: 92, d: 0.1 },
  { x: 76, h: 80, s: 96, d: 0.2 },
  { x: 50, h: 46, s: 104, d: 0 },
]

/** Un campo de girasoles que brota desde abajo de la pantalla. */
export default function SunflowerField() {
  return (
    <div className="absolute inset-x-0 bottom-0 mx-auto max-w-md h-[230px] pointer-events-none" aria-hidden="true">
      {FLOWERS.map((f) => (
        <div
          key={f.x}
          className="absolute bottom-0 bloom"
          style={{ left: `${f.x}%`, width: f.s, marginLeft: -f.s / 2, '--d': `${f.d}s` } as CSSProperties}
        >
          <div className="sway">
            <Sunflower size={f.s} className="relative z-10 block" />
            <svg width={f.s} height={f.h} viewBox="0 0 100 100" preserveAspectRatio="none" className="block -mt-4">
              <path d="M50 0 C 46 40, 54 65, 50 100" stroke="#4d7a2a" strokeWidth="7" fill="none" />
              <path d="M50 62 C 28 58, 14 40, 8 26 C 32 26, 48 40, 50 62 Z" fill="#5f9133" />
              <path d="M51 82 C 72 78, 88 62, 94 46 C 70 46, 53 60, 51 82 Z" fill="#6da23b" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  )
}
