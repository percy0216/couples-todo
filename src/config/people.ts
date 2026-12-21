// Las dos personas de la lista. El correo es el que usan para iniciar sesión.
export const emailToName: Record<string, string> = {
  'rpercy738@gmail.com': 'Percy',
  'lizethlorodri02@gmail.com': 'Liz',
}

/** El día en que empezó todo (YYYY-MM-DD). Los meses se cuentan desde aquí. */
export const RELATIONSHIP_START = '2025-11-30'

export function nameForEmail(email: string | null | undefined): string {
  if (!email) return 'Usuario'
  return emailToName[email] ?? email.split('@')[0]
}

/** El nombre de la otra persona (la que no inició sesión en este dispositivo). */
export function partnerNameFor(email: string): string {
  const other = Object.entries(emailToName).find(([e]) => e !== email)
  return other?.[1] ?? 'tu pareja'
}
