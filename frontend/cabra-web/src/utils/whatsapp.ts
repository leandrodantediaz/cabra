export const WHATSAPP_NUMBER = '5491122711508'

export function openWhatsApp(message: string) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

export function contactMessage() {
  return 'Hola! Quisiera consultar sobre sus productos de Cabra.'
}

export function cartMessage(
  items: { name: string; code: string; quantity: number; unitPrice: number; color?: string | null }[],
) {
  const lines = items.map((i) => {
    const colorPart = i.color ? ` — Color: ${i.color}` : ''
    return `- ${i.name} (Cod ${i.code})${colorPart} x${i.quantity} - ${i.unitPrice.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}`
  })
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  return `Hola, quiero consultar/comprar:\n${lines.join('\n')}\n\nSubtotal: ${subtotal.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}`
}
