export interface Activity {
  id: number
  title: string
  emoji: string
  confirmedBy: string[]
  photoUrl?: string | null
  /** Día en que hicieron la actividad, formato YYYY-MM-DD. */
  memoryDate?: string | null
  /** Una nota corta sobre ese día. */
  note?: string | null
  /** Las actividades borradas se ocultan pero no se eliminan de la base de datos. */
  deleted?: boolean
}

export interface User {
  uid: string
  email: string
  displayName: string
}
