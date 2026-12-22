import type { CouponDraft } from '../types'

/** Los vales originales de San Valentín. */
export const originalCoupons: CouponDraft[] = [
  { title: 'Cena romántica', emoji: '🍕', description: 'Vale por una cena donde tú eliges el lugar y yo pago (o cocino).', uses: 3 },
  { title: 'Masaje relax', emoji: '💆‍♀️', description: '30 minutos de masaje de espalda o pies, sin quejarme.', uses: 3 },
  { title: 'Noche de pelis', emoji: '🎬', description: 'Maratón de películas con canchita y snacks ilimitados.', uses: 3 },
  { title: 'Perdón absoluto', emoji: '🏳️', description: 'Vale para ganarme en una discusión automáticamente.', uses: 3 },
  { title: 'Postre favorito', emoji: '🍦', description: 'Vamos por ese helado o dulce que tanto te gusta.', uses: 3 },
  { title: 'Deseo libre', emoji: '✨', description: 'Lo que desees xd.', uses: 3 },
]
