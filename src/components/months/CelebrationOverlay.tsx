import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { celebrationHeadline, formatLong, roman } from '../../lib/dates'
import type { Letter } from '../../types'
import WaxSeal from '../ui/WaxSeal'
import Ornament from '../ui/Ornament'
import { defaultMessage } from './messages'

interface Props {
  n: number
  date: Date
  /** Carta de la pareja para este mes (si ya se puede abrir) */
  letter: Letter | null
  onClose: () => void
}

type Phase = 'sealed' | 'opening' | 'open'

function Petals() {
  const [petals] = useState(() =>
    Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 10 + Math.random() * 14,
      duration: 7 + Math.random() * 7,
      delay: -Math.random() * 14,
      drift: (Math.random() - 0.5) * 120,
      spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360),
      color: ['#d9a0ae', '#c25d78', '#e8cfa0', '#f2c6cf'][i % 4],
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
            color: p.color,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            ['--drift' as string]: `${p.drift}px`,
            ['--spin' as string]: `${p.spin}deg`,
          }}
        >
          ❤
        </span>
      ))}
    </div>
  )
}

/** La sorpresa del cumplemes: un sobre sellado que se abre y muestra la carta. */
export default function CelebrationOverlay({ n, date, letter, onClose }: Props) {
  const [phase, setPhase] = useState<Phase>('sealed')

  useEffect(() => {
    if (phase !== 'opening') return
    const t = setTimeout(() => setPhase('open'), 850)
    return () => clearTimeout(t)
  }, [phase])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center px-5 animate-fade-in overflow-hidden"
      style={{ background: 'radial-gradient(120% 90% at 50% 30%, #6e1a35 0%, #3d0c1c 55%, #22070f 100%)' }}
      role="dialog"
      aria-modal="true"
      aria-label={celebrationHeadline(n)}
    >
      <Petals />

      <button
        onClick={onClose}
        aria-label="Cerrar"
        className="absolute right-3 top-[calc(env(safe-area-inset-top)+8px)] w-11 h-11 rounded-full text-parchment/70 text-2xl flex items-center justify-center z-10"
      >
        ✕
      </button>

      {phase !== 'open' ? (
        <div className="relative text-center">
          <p className="font-script text-[48px] leading-none text-gold-light">Hoy es un día especial</p>
          <p className="text-[19px] italic text-parchment/80 mt-3">
            Cumplimos {n} {n === 1 ? 'mes' : 'meses'} juntos
          </p>

          {/* Sobre */}
          <button
            onClick={() => setPhase('opening')}
            disabled={phase === 'opening'}
            aria-label="Abrir la carta"
            className="relative mx-auto mt-12 block w-[290px] h-[190px] [perspective:800px] active:scale-[.98] transition"
          >
            <span
              className="absolute inset-0 rounded-md shadow-[0_25px_50px_-15px_rgba(0,0,0,.7)]"
              style={{ background: 'linear-gradient(160deg,#f3e6cb,#e2cfa8)' }}
            />
            {/* pliegues laterales e inferior */}
            <span className="absolute inset-0 rounded-md" style={{ background: 'linear-gradient(to top right, transparent 49.5%, rgba(120,80,40,.18) 50%, transparent 50.5%)' }} />
            <span className="absolute inset-0 rounded-md" style={{ background: 'linear-gradient(to top left, transparent 49.5%, rgba(120,80,40,.18) 50%, transparent 50.5%)' }} />
            {/* solapa */}
            <span
              className="absolute left-0 right-0 top-0 h-[118px] origin-top transition-transform duration-700 ease-in-out"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                background: 'linear-gradient(180deg,#e9d8b4,#d8c196)',
                transform: phase === 'opening' ? 'rotateX(180deg)' : 'none',
                filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.2))',
              }}
            />
            {/* sello */}
            <span
              className={`absolute left-1/2 top-[118px] -translate-x-1/2 -translate-y-1/2 transition-all duration-500
                ${phase === 'opening' ? 'opacity-0 scale-125' : 'opacity-100'}`}
            >
              <WaxSeal size={78} label={roman(n)} />
            </span>
          </button>

          <p className="text-[16px] italic text-parchment/70 mt-8 animate-pulse">Toca el sobre para abrirlo</p>
        </div>
      ) : (
        <div className="paper paper-inset relative w-full max-w-sm rounded-[20px] px-6 py-7 max-h-[82dvh] overflow-y-auto animate-letter-in">
          <p className="text-center text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">{formatLong(date)}</p>
          <h2 className="font-script text-[50px] leading-[1.05] text-wine text-center mt-2">{celebrationHeadline(n)}</h2>
          <div className="my-4">
            <Ornament />
          </div>
          <p className="text-[19px] leading-relaxed text-ink whitespace-pre-line break-words">
            {letter?.text ?? defaultMessage(n)}
          </p>
          <p className="font-script text-[34px] text-wine text-right mt-5">{letter ? `— ${letter.from}` : 'Con todo el amor'}</p>
          <button onClick={onClose} className="btn-wine w-full rounded-xl py-3.5 mt-6 text-[18px] font-semibold">
            Guardar en el corazón ♥
          </button>
        </div>
      )}
    </div>,
    document.body,
  )
}
