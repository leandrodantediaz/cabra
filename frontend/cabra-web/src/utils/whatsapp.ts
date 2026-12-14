let whatsAppNumber = '5491121651188'

export function setWhatsAppNumber(number: string) {
  const digits = (number || '').replace(/\D/g, '')
  if (digits) whatsAppNumber = digits
}

export function getWhatsAppNumber() {
  return whatsAppNumber
}

/** @deprecated prefer getWhatsAppNumber() — kept for compatibility */
export const WHATSAPP_NUMBER = '5491121651188'

export function openWhatsApp(message: string, number?: string) {
  const phone = (number || whatsAppNumber).replace(/\D/g, '') || whatsAppNumber
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

export function contactMessage() {
  return 'Hola! Quisiera consultar sobre sus productos de Cabra.'
}

export function cartMessage(
  items: {
    name: string
    code: string
    quantity: number
    unitPrice: number
    color?: string | null
    size?: number | null
  }[],
) {
  const lines = items.map((i) => {
    const colorPart = i.color ? ` — Color: ${i.color}` : ''
    const sizePart = i.size ? ` — Talle: ${i.size}` : ''
    return `- ${i.name} (Cod ${i.code})${colorPart}${sizePart} x${i.quantity} - ${i.unitPrice.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}`
  })
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  return `Hola, quiero consultar/comprar:\n${lines.join('\n')}\n\nSubtotal: ${subtotal.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}`
}
