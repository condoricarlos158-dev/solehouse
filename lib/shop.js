// Reglas de la tienda compartidas entre navegador y servidor
export const FREE_SHIPPING = 1500;
export const SHIPPING_FEE = 25;
export const COUPONS = { SOLE10: 0.1, BIENVENIDO: 0.15 };
export const ORDER_STATUS = ["Pendiente", "Pagado", "Enviado", "Entregado", "Cancelado"];

// lines: [{ price, qty }]
export function priceOrder(lines, coupon) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const rate = COUPONS[coupon] || 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal === 0 ? 0 : subtotal - discount >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
