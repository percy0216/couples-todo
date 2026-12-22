import type { CouponDraft } from '../../types'
import Ornament from '../ui/Ornament'

interface Props {
  /** Los vales originales que aún no se han regalado */
  drafts: CouponDraft[]
  partnerName: string
  busy: boolean
  onGive: (drafts: CouponDraft[]) => void
}

/** Los vales de San Valentín, listos para regalar con un toque. */
export default function OriginalCoupons({ drafts, partnerName, busy, onGive }: Props) {
  if (drafts.length === 0) return null
  return (
    <div className="mt-3">
      <Ornament>De San Valentín</Ornament>
      <div className="paper rounded-2xl px-4 pt-4 pb-2 mt-4">
        {drafts.length > 1 && (
          <button
            disabled={busy}
            onClick={() => onGive(drafts)}
            className="btn-wine w-full rounded-xl py-3 text-[17px] font-semibold active:scale-[.98] transition"
          >
            {busy ? 'Regalando…' : `Regalarle los ${drafts.length} a ${partnerName}`}
          </button>
        )}
        <ul className="divide-y divide-gold/25 mt-1">
          {drafts.map((d) => (
            <li key={d.title} className="flex items-center gap-3 py-3">
              <span className="text-[28px] leading-none">{d.emoji}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[18px] font-semibold leading-tight text-ink">{d.title}</span>
                <span className="block text-[15px] italic leading-tight text-ink-soft mt-0.5">{d.description}</span>
              </span>
              <button
                disabled={busy}
                onClick={() => onGive([d])}
                aria-label={`Regalar ${d.title}`}
                className="rounded-xl border border-gold/60 px-3 py-2.5 text-[16px] font-semibold text-wine flex-shrink-0 disabled:opacity-50"
              >
                Regalar
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
