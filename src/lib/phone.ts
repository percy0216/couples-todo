/** Enlace al chat de WhatsApp; sin número, WhatsApp pide elegir el contacto. */
export function whatsappLink(phone: string | undefined, text: string): string {
  return `https://wa.me/${phone ?? ''}?text=${encodeURIComponent(text)}`
}
