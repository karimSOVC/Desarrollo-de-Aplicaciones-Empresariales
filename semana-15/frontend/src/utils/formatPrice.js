// 12.5 -> "S/ 12.50"
export function formatPrice(price) {
  return Number(price).toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })
}
