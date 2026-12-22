import { useState } from 'react'
import type { CSSProperties } from 'react'
import { useTheme } from '../../lib/theme'

const COLORS = {
  lacre: ['#d9a0ae', '#c25d78', '#e8cfa0', '#f2c6cf'],
  girasoles: ['#ffd447', '#fbbf1d', '#ffe891', '#f39c12'],
}

/** Lluvia de corazones, o de pétalos de girasol en el tema de Liz. */
export default function Petals() {
  const theme = useTheme()
  const [petals] = useState(() =>
    Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 10 + Math.random() * 14,
      duration: 7 + Math.random() * 7,
      delay: -Math.random() * 14,
      drift: (Math.random() - 0.5) * 120,
      spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360),
      opacity: 0.5 + Math.random() * 0.45,
    })),
  )
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {petals.map((p) => (
        <span
          key={p.id}
          className="petal"
          style={{
            left: `${p.left}%`,
            fontSize: p.size,
            color: COLORS[theme][p.id % 4],
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            '--drift': `${p.drift}px`,
            '--spin': `${p.spin}deg`,
          } as CSSProperties}
        >
          {theme === 'girasoles' ? (
            <svg width="0.7em" height="1.4em" viewBox="0 0 10 20">
              <path d="M5 20 C -1 14, 0 5, 5 0 C 10 5, 11 14, 5 20 Z" fill="currentColor" />
            </svg>
          ) : (
            '❤'
          )}
        </span>
      ))}
    </div>
  )
}
