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

export interface Letter {
  /** Nombre de quien la escribió */
  from: string
  text: string
  updatedAt: number
}

/** Documento `months/{n}`: lo que guardamos de cada mes juntos. */
export interface MonthDoc {
  title?: string | null
  /** Cartas por uid de quien la escribió */
  letters?: Record<string, Letter>
}

export interface Redemption {
  /** Cuándo se canjeó (ms) */
  at: number
  /** Cuándo se cumplió (ms), o null si está pendiente */
  doneAt: number | null
}

/** Documento `coupons/{id}`: un vale que una persona le regala a la otra. */
export interface Coupon {
  id: string
  number: number
  title: string
  emoji: string
  description: string
  /** Correo y nombre de quien lo regala */
  from: string
  fromName: string
  /** Correo de quien lo recibe */
  to: string
  /** Cuántas veces se puede usar */
  uses: number
  redemptions: Redemption[]
  createdAt: number
}

export type CouponDraft = Pick<Coupon, 'title' | 'emoji' | 'description' | 'uses'>
