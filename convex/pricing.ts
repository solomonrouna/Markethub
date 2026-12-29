// All money is in kobo (100 kobo = ₦1). Change the numbers here only.
export const COMMISSION_RATE = 0.05; // placeholder until the client decides
export const DELIVERY_KOBO = 200_000; // ₦2,000 per store, placeholder

// Paystack local fee: 1.5% + ₦100, no ₦100 under ₦2,500, never above ₦2,000
export function paystackFee(totalKobo: number) {
  const flat = totalKobo < 250_000 ? 0 : 10_000;
  return Math.min(Math.round(totalKobo * 0.015) + flat, 200_000);
}

export function orderMoney(itemsKobo: number) {
  const delivery = itemsKobo > 0 ? DELIVERY_KOBO : 0;
  const total = itemsKobo + delivery;
  const commission = Math.round(itemsKobo * COMMISSION_RATE);
  const paystack = total > 0 ? paystackFee(total) : 0;
  return { items: itemsKobo, delivery, total, commission, paystack, seller: total - commission - paystack };
}

// The whole cart: one delivery fee for each store in it
export function cartMoney(lines: { storeId: string | null; priceKobo: number; quantity: number }[]) {
  const items = lines.reduce((sum, l) => sum + l.priceKobo * l.quantity, 0);
  const stores = new Set(lines.filter((l) => l.quantity > 0).map((l) => l.storeId)).size;
  const delivery = stores * DELIVERY_KOBO;
  return { items, stores, delivery, total: items + delivery };
}