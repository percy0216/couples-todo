import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../lib/firebase'
import WaxSeal from './ui/WaxSeal'
import Ornament from './ui/Ornament'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError('')
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch {
      setError('Correo o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="flex justify-center -mb-9 relative z-10 drop-shadow-[0_6px_8px_rgba(70,20,30,.35)]">
          <WaxSeal size={84} />
        </div>

        <div className="paper paper-inset rounded-[22px] px-7 pt-14 pb-8">
          <h1 className="font-script text-[60px] leading-none text-wine text-center">Nuestra Lista</h1>
          <p className="text-[18px] italic text-ink-soft text-center mt-2 mb-6">Solo para nosotros dos</p>
          <Ornament />

          <form
            className="flex flex-col gap-6 mt-7"
            onSubmit={(e) => {
              e.preventDefault()
              handleLogin()
            }}
          >
            <div>
              <label className="label" htmlFor="email">Correo</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="field mt-1"
              />
            </div>

            <div>
              <label className="label" htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="field mt-1"
              />
            </div>

            {error && <p className="text-[16px] text-wine text-center -my-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="btn-wine w-full rounded-xl py-3.5 text-[18px] font-semibold tracking-wide active:scale-[.98] transition mt-1"
            >
              {loading ? 'Rompiendo el sello…' : 'Abrir la carta'}
            </button>
          </form>

          <p className="font-script text-[28px] text-gold text-center mt-7">con amor</p>
        </div>
      </div>
    </div>
  )
}
