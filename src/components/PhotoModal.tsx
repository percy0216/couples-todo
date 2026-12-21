import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { formatMemoryDate } from '../lib/dates'

interface Props {
  url: string
  title: string
  emoji: string
  memoryDate?: string | null
  note?: string | null
  onClose: () => void
}

export default function PhotoModal({ url, title, emoji, memoryDate, note, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[60] bg-[#1c120c]/95 flex flex-col animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="flex justify-end px-3 pt-[calc(env(safe-area-inset-top)+8px)]">
        <button onClick={onClose} aria-label="Cerrar" className="w-11 h-11 rounded-full text-parchment/80 text-2xl flex items-center justify-center">
          ✕
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center px-3">
        <img src={url} alt={title} className="max-h-full max-w-full object-contain rounded-sm" onClick={(e) => e.stopPropagation()} />
      </div>

      <div className="px-6 pt-4 pb-[calc(env(safe-area-inset-bottom)+24px)] text-center" onClick={(e) => e.stopPropagation()}>
        <p className="font-script text-[34px] leading-tight text-gold-light">{emoji} {title}</p>
        {memoryDate && (
          <p className="text-[12px] uppercase tracking-[0.25em] text-parchment/60 mt-1">{formatMemoryDate(memoryDate)}</p>
        )}
        {note && <p className="text-[18px] italic text-parchment/90 mt-3 whitespace-pre-line break-words">“{note}”</p>}
      </div>
    </div>,
    document.body,
  )
}
