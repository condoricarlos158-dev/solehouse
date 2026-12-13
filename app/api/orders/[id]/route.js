import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";
import { ORDER_STATUS } from "@/lib/shop";

export const dynamic = "force-dynamic";

// Cambiar estado. Al cancelar se devuelve el stock; al reactivar se vuelve a descontar.
export async function PATCH(req, { params }) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const { id } = await params;
  const { status } = await req.json().catch(() => ({}));
  if (!ORDER_STATUS.includes(status)) return NextResponse.json({ error: "Estado no válido" }, { status: 400 });

  const result = await tx(async () => {
    const orders = await db.orders();
    const o = orders.find((x) => x.id === id);
    if (!o) return { status: 404, error: "Pedido no encontrado" };

    if (!o.demo && o.status !== status && (status === "Cancelado" || o.status === "Cancelado")) {
      const sign = status === "Cancelado" ? 1 : -1;
      const products = await db.products();
      for (const it of o.items) {
        const p = products.find((x) => x.id === it.id);
        if (p) p.stock = Math.max(0, p.stock + sign * it.qty);
      }
      await db.saveProducts(products);
    }
    o.status = status;
    await db.saveOrders(orders);
    return { status: 200, order: o };
  });

  return result.error
    ? NextResponse.json({ error: result.error }, { status: result.status })
    : NextResponse.json(result.order);
}
