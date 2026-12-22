import { useId } from 'react'
import { useTheme } from '../../lib/theme'
import Sunflower from './Sunflower'

// Borde irregular de lacre derretido (viewBox 100×100)
const SEAL_PATH = (() => {
  const pts: string[] = []
  const N = 90
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2
    const r = 45 + 2.1 * Math.sin(t * 9) + 1.2 * Math.sin(t * 23 + 1) + 0.9 * Math.sin(t * 5 + 2)
    pts.push(`${(50 + r * Math.cos(t)).toFixed(2)},${(50 + r * Math.sin(t)).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
})()

const HEART = 'M50 67 C 31 55, 30 39, 41 37 C 46 36, 49.5 40, 50 43 C 50.5 40, 54 36, 59 37 C 70 39, 69 55, 50 67 Z'

const TONES = {
  wine: { light: '#b23d5c', mid: '#7b1e3a', dark: '#4a0f20', text: '#f8e4e9' },
  gold: { light: '#ecd7a4', mid: '#b8925a', dark: '#7a5a2c', text: '#4f3815' },
}

interface Props {
  size?: number
  /** Texto grabado en el sello (p. ej. un número romano). Sin texto se graba un corazón. */
  label?: string
  tone?: keyof typeof TONES
  className?: string
}

/** Sello de lacre dibujado en SVG (en el tema de Liz es un girasol). */
export default function WaxSeal({ size = 48, label, tone = 'wine', className = '' }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const theme = useTheme()
  const c = TONES[tone]
  const fontSize = !label ? 0 : label.length <= 2 ? 30 : label.length <= 4 ? 24 : 18

  if (theme === 'girasoles') return <Sunflower size={size * 1.12} label={label} className={className} />

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`g${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.55" stopColor={c.mid} />
          <stop offset="1" stopColor={c.dark} />
        </radialGradient>
      </defs>
      <path d={SEAL_PATH} fill={`url(#g${id})`} />
      <circle cx="50" cy="50" r="31" fill="none" stroke={c.dark} strokeOpacity="0.6" strokeWidth="2.5" />
      <circle cx="50.8" cy="50.8" r="31" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="1" />
      {label ? (
        <>
          <text
            x="50.9" y="52" textAnchor="middle" dominantBaseline="central"
            fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize={fontSize}
            fill={c.dark} fillOpacity="0.7"
          >
            {label}
          </text>
          <text
            x="50" y="51" textAnchor="middle" dominantBaseline="central"
            fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize={fontSize}
            fill={c.text} fillOpacity="0.92"
          >
            {label}
          </text>
        </>
      ) : (
        <>
          <path d={HEART} fill="#fff" fillOpacity="0.2" transform="translate(0.8 0.8)" />
          <path d={HEART} fill={c.dark} fillOpacity="0.85" />
        </>
      )}
    </svg>
  )
}
