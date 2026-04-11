import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../lib/firebase'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError('')
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (e) {
      setError('Correo o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: 'linear-gradient(160deg, #fff0f3 0%, #fce4ec 100%)' }}
    >
      {/* Sobre detrás de la carta */}
      <div className="w-full max-w-sm">

        {/* Lacre / sello arriba */}
        <div className="flex justify-center mb-[-18px] z-10 relative">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-md"
            style={{ background: 'linear-gradient(135deg, #f48fb1, #e91e8c)' }}
          >
            💌
          </div>
        </div>

        {/* Carta */}
        <div className="bg-white rounded-2xl px-7 pt-10 pb-7 shadow-lg border border-pink-100 relative overflow-hidden">

          {/* Líneas decorativas de fondo */}
          {[...Array(8)].map((_, i) => (
            <div key={i}
              className="absolute left-6 right-6 border-b border-pink-50"
              style={{ top: `${80 + i * 32}px` }}
            />
          ))}

          {/* Contenido */}
          <div className="relative z-10">
            <h1 className="text-xl font-medium text-pink-600 text-center mb-1">Nuestra Lista</h1>
            <p className="text-xs text-gray-400 text-center mb-7">Solo para nosotros dos 💕</p>

            <div className="flex flex-col gap-5">
              <div>
                <label className="text-xs text-pink-400 mb-1.5 block tracking-wide">Correo</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full border-b border-pink-200 bg-transparent py-2 text-sm text-gray-700 outline-none focus:border-pink-400 transition placeholder:text-gray-300"
                />
              </div>

              <div>
                <label className="text-xs text-pink-400 mb-1.5 block tracking-wide">Contraseña</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border-b border-pink-200 bg-transparent py-2 text-sm text-gray-700 outline-none focus:border-pink-400 transition placeholder:text-gray-300"
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>

              {error && (
                <p className="text-xs text-red-400 text-center">{error}</p>
              )}

              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full py-3 rounded-xl text-sm font-medium text-white active:scale-95 transition disabled:opacity-50 mt-2"
                style={{ background: 'linear-gradient(135deg, #f48fb1, #e91e8c)' }}
              >
                {loading ? 'Abriendo...' : 'Abrir carta'}
              </button>
            </div>
          </div>

          {/* Firma abajo */}
          <p className="text-xs text-pink-200 text-center mt-6 relative z-10">con amor ♥</p>
        </div>

        {/* Sombra del sobre */}
        <div className="mx-4 h-3 rounded-b-2xl bg-pink-100" />
        <div className="mx-8 h-2 rounded-b-2xl bg-pink-50" />
      </div>
    </div>
  )
}