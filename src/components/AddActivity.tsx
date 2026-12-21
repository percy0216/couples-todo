import { useState } from 'react'
import { useStore } from '../store/useStore'
import EmojiPicker from './EmojiPicker'

export default function AddActivity() {
  const [text, setText] = useState('')
  const [emoji, setEmoji] = useState('🌟')
  const [showPicker, setShowPicker] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const addActivity = useStore((s) => s.addActivity)

  const handleAdd = async () => {
    if (!text.trim() || loading) return
    setLoading(true)
    setError('')
    try {
      await addActivity(text.trim(), emoji)
      setText('')
      setEmoji('🌟')
      setShowPicker(false)
    } catch (e) {
      console.error(e)
      setError('No se pudo añadir. Inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-4 mb-6 bg-white rounded-2xl border border-gray-100 px-4 py-4">
      <p className="text-xs text-pink-400 tracking-wide uppercase mb-3">Añadir actividad</p>
      <div className="flex gap-2 items-center">
        <button
          type="button"
          onClick={() => setShowPicker((v) => !v)}
          aria-label="Elegir emoji"
          className={`text-lg w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition active:scale-90
            ${showPicker ? 'bg-pink-100' : 'bg-pink-50'}`}
        >
          {emoji}
        </button>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Ej: Ver el atardecer juntos..."
          maxLength={80}
          className="flex-1 min-w-0 text-sm text-gray-700 border-b border-pink-100 bg-transparent py-1.5 outline-none focus:border-pink-300 transition placeholder:text-gray-300"
        />
        <button
          onClick={handleAdd}
          disabled={loading || !text.trim()}
          aria-label="Añadir"
          className="w-8 h-8 rounded-full flex items-center justify-center text-white active:scale-95 transition disabled:opacity-40 flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #f48fb1, #e91e8c)' }}
        >
          {loading ? '…' : '+'}
        </button>
      </div>

      {showPicker && (
        <div className="mt-3">
          <EmojiPicker value={emoji} onChange={(e) => { setEmoji(e); setShowPicker(false) }} />
        </div>
      )}

      {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
    </div>
  )
}
