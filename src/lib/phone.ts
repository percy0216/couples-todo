/** Deja solo dígitos y añade el código de Perú (51) a los celulares de 9 dígitos. */
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, '')
  return digits.length === 9 ? `51${digits}` : digits
}

export const isValidPhone = (input: string) => /^\d{10,15}$/.test(normalizePhone(input))

/** Enlace al chat de WhatsApp; sin número, WhatsApp pide elegir el contacto. */
export function whatsappLink(phone: string | undefined, text: string): string {
  return `https://wa.me/${phone ?? ''}?text=${encodeURIComponent(text)}`
}
