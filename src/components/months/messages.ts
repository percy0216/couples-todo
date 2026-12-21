/** Mensajes por si todavía nadie escribió la carta del mes. */
const MESSAGES = [
  (n: number) =>
    `Hoy cumplimos ${n} ${n === 1 ? 'mes' : 'meses'} y todavía me sorprende lo bonito que es compartir mis días contigo.\n\nGracias por cada risa, cada abrazo y cada plan que vamos tachando juntos. Lo mejor de esta lista no son las actividades: eres tú.`,
  (n: number) =>
    `${n} ${n === 1 ? 'mes' : 'meses'} desde que empezó nuestra historia.\n\nAlgunos días fueron fáciles y otros no tanto, pero todos valieron la pena porque los vivimos juntos. Que vengan muchos meses más, muchas fotos más y muchos recuerdos más.`,
  (n: number) =>
    `Si tuviera que escribir en un pergamino todo lo que siento, no me alcanzaría el papel.\n\nAsí que solo diré esto: feliz mes ${n}, mi amor. Elegirte sigue siendo mi decisión favorita.`,
]

export function defaultMessage(n: number): string {
  return MESSAGES[n % MESSAGES.length](n)
}
