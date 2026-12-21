import type { ReactNode } from 'react'

function Flourish({ flip = false }: { flip?: boolean }) {
  return (
    <svg width="26" height="10" viewBox="0 0 26 10" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M1 5 C 6 1, 10 1, 13 5 C 16 9, 20 9, 25 5" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="25" cy="5" r="1.4" fill="currentColor" />
    </svg>
  )
}

/** Separador decorativo con un título opcional en el centro. */
export default function Ornament({ children }: { children?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-gold">
      <span className="h-px flex-1 bg-linear-to-r from-transparent to-gold/60" />
      <Flourish flip />
      {children ? (
        <span className="px-1 text-[12px] font-semibold uppercase tracking-[0.25em] text-ink-soft whitespace-nowrap">
          {children}
        </span>
      ) : (
        <svg width="12" height="11" viewBox="0 0 24 22" aria-hidden="true">
          <path d="M12 21 C 3 14, 0 9, 3 4.5 C 6 0.5, 11 2, 12 5.5 C 13 2, 18 0.5, 21 4.5 C 24 9, 21 14, 12 21 Z" fill="currentColor" />
        </svg>
      )}
      <Flourish />
      <span className="h-px flex-1 bg-linear-to-l from-transparent to-gold/60" />
    </div>
  )
}
