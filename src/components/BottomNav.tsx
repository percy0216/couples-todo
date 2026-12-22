export type Tab = 'list' | 'months' | 'coupons'

interface Props {
  tab: Tab
  onChange: (tab: Tab) => void
  /** Vales que la pareja canjeó y faltan cumplir */
  pendingCoupons: number
}

function ScrollIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 0 2-2V8" />
      <path d="M6 4a2 2 0 0 0-2 2v1h3V6a2 2 0 0 0-1-2Z" />
      <path d="M7 6v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2" />
      <path d="M10 9h6M10 12.5h6M10 16h3" />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
    </svg>
  )
}

function TicketIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z" />
      <path d="M9 6v2M9 11v2M9 16v2" />
    </svg>
  )
}

/** Barra de navegación inferior, pensada para el pulgar. */
export default function BottomNav({ tab, onChange, pendingCoupons }: Props) {
  const items: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'list', label: 'Nuestra lista', icon: <ScrollIcon /> },
    { id: 'months', label: 'Nuestros meses', icon: <HeartIcon /> },
    { id: 'coupons', label: 'Vales', icon: <TicketIcon />, badge: pendingCoupons },
  ]
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-paper/90 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-md grid grid-cols-3">
        {items.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center gap-0.5 pt-2.5 pb-2 transition ${active ? 'text-wine' : 'text-ink-soft/70'}`}
            >
              {active && <span className="absolute top-0 h-[2px] w-12 rounded-full bg-wine" />}
              {item.icon}
              {!!item.badge && (
                <span
                  aria-label={`${item.badge} por cumplir`}
                  className="absolute top-1.5 left-1/2 ml-2 min-w-[18px] h-[18px] px-1 rounded-full bg-wine text-paper text-[12px] font-bold leading-[18px] text-center"
                >
                  {item.badge}
                </span>
              )}
              <span className={`text-[14px] ${active ? 'font-semibold' : ''}`}>{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
