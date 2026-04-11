interface Props {
  url: string
  title: string
  emoji: string
  onClose: () => void
}

export default function PhotoModal({ url, title, emoji, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <img src={url} alt={title} className="w-full object-cover" />
        <div className="bg-white px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">{emoji} {title}</span>
          <button
            onClick={onClose}
            className="text-xs text-gray-400 border border-gray-200 rounded-full px-3 py-1 active:scale-95 transition"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}