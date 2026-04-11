import type { Activity } from "../types"

export const initialActivities: Omit<Activity, 'done' | 'completedBy' | 'photoUrl'>[] = [
  { id: 1,  title: 'Fotos juntos',           emoji: '📸' },
  { id: 2,  title: 'Ir a cenar',             emoji: '🍽️' },
  { id: 3,  title: 'Ir a almorzar',          emoji: '🥘' },
  { id: 4,  title: 'Ir a desayunar',         emoji: '☕' },
  { id: 5,  title: 'Paseo por el campo',     emoji: '🌿' },
  { id: 6,  title: 'Ir al cine (de nuevo)',  emoji: '🎬' },
  { id: 7,  title: 'Ir a la cafetería',      emoji: '🧁' },
  { id: 8,  title: 'Dormir juntos',          emoji: '🌙' },
  { id: 9,  title: 'Sentarnos en la plaza',  emoji: '🌳' },
  { id: 10, title: 'Ir a la piscina',        emoji: '🏊' },
]