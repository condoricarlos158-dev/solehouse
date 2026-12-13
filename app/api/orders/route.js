import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";
import { priceOrder, COUPONS } from "@/lib/shop";
import { isEmail } from "@/lib/validate";

export const dynamic = "force-dynamic";

const t = (v, max = 200) => String(v ?? "").trim().slice(0, max);

// Admin: lista de pedidos
export async function GET(req) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const orders = await db.orders();
  orders.sort((a, b) => b.date.localeCompare(a.date));
  return NextResponse.json(orders, { headers: { "Cache-Control": "no-store" } });
}

// Público: crear pedido. El servidor recalcula precios y descuenta stock.
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const c = body.customer || {};
  const customer = {
    name: t(c.name, 100),
    email: t(c.email, 120),
    phone: t(c.phone, 30),
    city: t(c.city, 60),
    address: t(c.address, 200),
    notes: t(c.notes, 300),
  };
  if (!customer.name || !customer.phone || !customer.address || !isEmail(customer.email))
    return NextResponse.json({ error: "Completa nombre, correo válido, teléfono y dirección." }, { status: 400 });

  const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  if (items.length === 0) return NextResponse.json({ error: "El carrito está vacío." }, { status: 400 });
  const coupon = COUPONS[body.coupon] ? body.coupon : "";

  const result = await tx(async () => {
    const products = await db.products();
    const lines = [];
    const bought = {};

    for (const it of items) {
      const p = products.find((x) => x.id === it.id && x.active !== false);
      const qty = Math.floor(Number(it.qty));
      if (!p || !(qty >= 1 && qty <= 20)) return { status: 400, error: "Hay un producto no válido en tu carrito." };
      if (!p.sizes.includes(Number(it.size))) return { status: 400, error: `Talla no válida para ${p.name}.` };
      bought[p.id] = (bought[p.id] || 0) + qty;
      if (bought[p.id] > p.stock)
        return { status: 409, error: p.stock <= 0 ? `${p.name} se agotó.` : `Solo quedan ${p.stock} pares de ${p.name}.` };
      lines.push({
        id: p.id, name: p.name, image: p.images[0], size: Number(it.size),
        color: t(it.color, 30), qty, price: p.price,
      });
    }

    const totals = priceOrder(lines, coupon);
    const order = {
      id: "SH-" + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      customer,
      payment: t(body.payment, 60) || "Sin especificar",
      items: lines,
      coupon,
      ...totals,
      status: "Pendiente",
    };

    const next = products.map((p) => (bought[p.id] ? { ...p, stock: p.stock - bought[p.id] } : p));
    const orders = await db.orders();
    await db.saveProducts(next);
    await db.saveOrders([order, ...orders]);
    return { status: 201, order };
  });

  return result.error
    ? NextResponse.json({ error: result.error }, { status: result.status })
    : NextResponse.json(result.order, { status: 201 });
}
