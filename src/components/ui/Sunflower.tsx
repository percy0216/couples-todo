import { useId } from 'react'

const angles = (n: number, offset = 0) => Array.from({ length: n }, (_, i) => offset + (i * 360) / n)
const BACK = angles(16, 11.25)
const FRONT = angles(16)

// Semillas en espiral, como en un girasol de verdad
const SEEDS = Array.from({ length: 70 }, (_, i) => {
  const r = 2.9 * Math.sqrt(i + 0.5)
  const t = i * 2.39996
  return { x: 50 + r * Math.cos(t), y: 50 + r * Math.sin(t), s: 0.75 + i / 140 }
})

const PETAL = 'M50 31 C 41 23, 43 9, 50 1 C 57 9, 59 23, 50 31 Z'

interface Props {
  size?: number | string
  /** Texto en el centro (p. ej. un número romano). Sin texto se ven las semillas. */
  label?: string
  className?: string
}

/** Girasol dibujado en SVG. */
export default function Sunflower({ size = 48, label, className = '' }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const fontSize = !label ? 0 : label.length <= 2 ? 27 : label.length <= 4 ? 21 : 15

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`p${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe169" />
          <stop offset="0.55" stopColor="#fbbf1d" />
          <stop offset="1" stopColor="#dd7f06" />
        </linearGradient>
        <radialGradient id={`c${id}`} cx="42%" cy="38%" r="65%">
          <stop offset="0" stopColor="#7d4a1c" />
          <stop offset="1" stopColor="#371b08" />
        </radialGradient>
      </defs>
      {BACK.map((a) => (
        <path key={a} d={PETAL} fill="#e8960c" transform={`rotate(${a} 50 50)`} />
      ))}
      {FRONT.map((a) => (
        <path key={a} d={PETAL} fill={`url(#p${id})`} stroke="#d98a08" strokeWidth="0.5" transform={`rotate(${a} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="27" fill={`url(#c${id})`} />
      {label ? (
        <>
          <circle cx="50" cy="50" r="24" fill="none" stroke="#c98a2b" strokeWidth="1.6" strokeDasharray="0.1 3.6" strokeLinecap="round" />
          <text
            x="50" y="51" textAnchor="middle" dominantBaseline="central"
            fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize={fontSize} fill="#ffeeb5"
          >
            {label}
          </text>
        </>
      ) : (
        SEEDS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} fill={i % 3 ? '#a8692a' : '#d29a45'} />)
      )}
    </svg>
  )
}
