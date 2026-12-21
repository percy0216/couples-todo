import { signOut } from 'firebase/auth'
import { auth } from '../lib/firebase'
import type { User } from '../types'

interface Props {
  user: User
  total: number
  completed: number
}

export default function Header({ user, total, completed }: Props) {
  const percentage = total > 0 ? Math.floor((completed / total) * 100) : 0

  const handleLogout = async () => {
    await signOut(auth)
  }

  return (
    <div className="relative overflow-hidden px-5 pt-12 pb-8 rounded-b-3xl"
      style={{ background: 'linear-gradient(160deg, #e91e8c 0%, #f06292 50%, #ff8a80 100%)' }}
    >
      {/* Círculos decorativos de fondo */}
      <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }}
      />
      <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }}
      />

      {/* Salir */}
      <button
        onClick={handleLogout}
        className="absolute top-5 right-5 text-white/70 text-xs border border-white/30 rounded-full px-3 py-1 active:scale-95 transition hover:text-white hover:border-white/60"
      >
        Salir
      </button>

      {/* Saludo */}
      <p className="text-white/70 text-xs tracking-widest uppercase mb-1">Bienvenida/o,</p>
      <h2 className="text-white text-3xl font-medium mb-6 leading-tight">{user.displayName} 💕</h2>

      {/* Stats */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 bg-white/20 rounded-2xl px-4 py-3">
          <p className="text-white/70 text-xs mb-0.5">Completadas</p>
          <p className="text-white text-2xl font-medium">{completed}<span className="text-sm text-white/60">/{total}</span></p>
        </div>
        <div className="flex-1 bg-white/20 rounded-2xl px-4 py-3">
          <p className="text-white/70 text-xs mb-0.5">Progreso</p>
          <p className="text-white text-2xl font-medium">{percentage}<span className="text-sm text-white/60">%</span></p>
        </div>
      </div>

      {/* Barra de progreso */}
      <div className="bg-white/20 rounded-full h-2">
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{
            width: `${percentage}%`,
            background: 'linear-gradient(90deg, #fff 0%, #fce4ec 100%)'
          }}
        />
      </div>

      {/* Mensaje motivacional */}
      <p className="text-white/60 text-xs text-center mt-3">
        {percentage === 0 && '¡Hay mucho por vivir juntos! 🌟'}
        {percentage > 0 && percentage < 50 && '¡Van muy bien, sigan así! 🥰'}
        {percentage >= 50 && percentage < 100 && '¡Ya van a la mitad, qué bonito! 💫'}
        {percentage === 100 && '¡Lo lograron todo juntos! 🎉'}
      </p>
    </div>
  )
}