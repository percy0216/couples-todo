import { useEffect } from 'react'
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
  // Cerrar con la tecla Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <img src={url} alt={title} className="w-full max-h-[70vh] object-contain bg-black" />
        <div className="bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-700">{emoji} {title}</p>
              {memoryDate && (
                <p className="text-xs text-pink-500 mt-0.5">📅 {formatMemoryDate(memoryDate)}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-xs text-gray-400 border border-gray-200 rounded-full px-3 py-1 active:scale-95 transition flex-shrink-0"
            >
              Cerrar
            </button>
          </div>
          {note && (
            <p className="text-sm text-gray-600 italic mt-2 whitespace-pre-line break-words">“{note}”</p>
          )}
        </div>
      </div>
    </div>
  )
}
