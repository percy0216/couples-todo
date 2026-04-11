import { useState } from 'react'
import { useStore } from '../store/useStore'

export default function AddActivity() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const addActivity = useStore((s) => s.addActivity)

  const handleAdd = async () => {
    if (!text.trim()) return
    setLoading(true)
    await addActivity(text.trim())
    setText('')
    setLoading(false)
  }

  return (
    <div className="mx-4 mb-6 bg-white rounded-2xl border border-gray-100 px-4 py-4">
      <p className="text-xs text-pink-400 tracking-wide uppercase mb-3">Añadir actividad</p>
      <div className="flex gap-2 items-center">
        <span className="text-lg">🌟</span>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Ej: Ver el atardecer juntos..."
          className="flex-1 text-sm text-gray-700 border-b border-pink-100 bg-transparent py-1.5 outline-none focus:border-pink-300 transition placeholder:text-gray-300"
        />
        <button
          onClick={handleAdd}
          disabled={loading || !text.trim()}
          className="w-8 h-8 rounded-full flex items-center justify-center text-white active:scale-95 transition disabled:opacity-40 flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #f48fb1, #e91e8c)' }}
        >
          {loading ? '...' : '+'}
        </button>
      </div>
    </div>
  )
}