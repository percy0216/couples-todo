export interface Activity {
  id: number
  title: string
  emoji: string
  done: boolean
  confirmedBy: string[]
  photoUrl?: string
}

export interface User {
  uid: string
  email: string
  displayName: string
}