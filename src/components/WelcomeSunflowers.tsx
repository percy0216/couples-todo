import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import SunflowerField from './ui/SunflowerField'
import Petals from './months/Petals'

/** Bienvenida del día para Liz: un campo de girasoles que florece y se va solo. */
export default function WelcomeSunflowers({ name, onClose }: { name: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000)
    return () => clearTimeout(t)
  }, [onClose])

  return createPortal(
    <button
      onClick={onClose}
      aria-label="Entrar a la app"
      className="fixed inset-0 z-[70] w-full overflow-hidden animate-fade-in"
      style={{ background: 'linear-gradient(180deg, #fffdf2 0%, #fdf0bf 55%, #f9d978 100%)' }}
    >
      <Petals />
      <SunflowerField />
      <span className="absolute inset-x-0 top-[24%] px-6 block text-center animate-fade-up">
        <span className="block font-script text-[62px] leading-none text-wine">Hola, {name}</span>
        <span className="block text-[21px] italic text-ink mt-4">Girasoles para ti, porque iluminas mis días.</span>
        <span className="block text-[15px] italic text-ink-soft mt-6">Toca para entrar</span>
      </span>
    </button>,
    document.body,
  )
}
