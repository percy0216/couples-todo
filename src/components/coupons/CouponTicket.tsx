import { useState } from 'react'
import type { Coupon } from '../../types'
import { formatDayMonth } from '../../lib/dates'
import WaxSeal from '../ui/WaxSeal'

interface Props {
  coupon: Coupon
  /** ¿Es un vale que recibí? (si no, es uno que regalé) */
  received: boolean
  onRedeem: () => void
  onEdit: () => void
}

/** Un vale de papel troquelado: al tocarlo se voltea. */
export default function CouponTicket({ coupon, received, onRedeem, onEdit }: Props) {
  const [flipped, setFlipped] = useState(false)
  const used = coupon.redemptions.length
  const left = Math.max(0, coupon.uses - used)
  const spent = left === 0
  const last = coupon.redemptions[used - 1]
  const allDone = coupon.redemptions.every((r) => r.doneAt)

  return (
    <article className="coupon-scene animate-fade-up">
      <div className="coupon-flip" data-flipped={flipped}>
        {/* Frente */}
        <button
          onClick={() => setFlipped(true)}
          inert={flipped}
          aria-label={`Vale ${coupon.title}, ver detalles`}
          className="coupon-face flex items-stretch text-left min-h-[132px]"
        >
          <span className="w-[92px] flex-shrink-0 flex flex-col items-center justify-center gap-2 pl-2 border-r-2 border-dashed border-gold/40">
            <span className="text-[42px] leading-none">{coupon.emoji}</span>
            <span className="text-[12px] font-semibold tracking-[0.1em] text-ink-soft">
              N.º {String(coupon.number).padStart(3, '0')}
            </span>
          </span>
          <span className={`relative flex-1 min-w-0 flex flex-col justify-center pl-4 pr-6 py-4 ${spent ? 'opacity-45' : ''}`}>
            <span className="label">Vale por</span>
            <span className="font-script text-[33px] leading-[1.1] text-wine break-words mt-0.5">{coupon.title}</span>
            <span className="text-[15px] italic text-ink-soft mt-1">
              {coupon.uses > 1 && !spent ? `Quedan ${left} de ${coupon.uses} usos` : `De ${coupon.fromName}, con amor`}
            </span>
          </span>
          {spent && last && (
            <span className="ink-stamp absolute right-6 top-1/2 -mt-8 px-3 py-1.5 text-center bg-paper/60">
              <span className="block text-[20px] font-bold uppercase tracking-[0.12em] leading-tight">
                {allDone ? 'Cumplido' : 'Canjeado'}
              </span>
              <span className="block text-[14px] font-semibold leading-tight">
                {formatDayMonth(new Date(allDone && last.doneAt ? last.doneAt : last.at))}
              </span>
            </span>
          )}
        </button>

        {/* Reverso */}
        <div className="coupon-face coupon-back flex flex-col px-6 py-4" inert={!flipped}>
          <button onClick={() => setFlipped(false)} aria-label="Voltear el vale" className="flex-1 flex items-center gap-3 text-left">
            <span className="flex-1 min-w-0">
              <span className="block text-[18px] italic leading-snug text-ink break-words">
                {coupon.description || coupon.title}
              </span>
              <span className="block font-script text-[25px] leading-tight text-wine mt-1">— {coupon.fromName}</span>
            </span>
            <WaxSeal size={52} className="flex-shrink-0" />
          </button>
          {received && !spent && (
            <button onClick={onRedeem} className="btn-wine w-full rounded-xl py-2.5 mt-3 text-[17px] font-semibold active:scale-[.98] transition">
              Canjear este vale
            </button>
          )}
          {!received && (
            <button onClick={onEdit} className="w-full rounded-xl border border-gold/50 py-2.5 mt-3 text-[16px] text-ink-soft">
              ✎ Editar o retirar
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
