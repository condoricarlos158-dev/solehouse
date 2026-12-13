import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";
import { priceOrder } from "@/lib/shop";

export const dynamic = "force-dynamic";

const NAMES = ["Camila Rojas", "Diego Mamani", "Valeria Quispe", "Luis Fernández", "Andrea Flores", "Marco Vargas", "Daniela Choque", "José Calle", "Lucía Torrez", "Pablo Condori", "Sofía Aguilar", "Rodrigo Salazar"];
const CITIES = ["La Paz", "Sucre", "Santa Cruz", "Cochabamba", "El Alto", "Oruro", "Potosí", "Tarija"];
const PAY = ["Pago con QR", "Transferencia bancaria", "Contra entrega", "Tarjeta (simulado)"];
const STATUS = ["Entregado", "Entregado", "Enviado", "Pagado", "Pendiente", "Cancelado"];

// Pedidos de ejemplo para que el dashboard no se vea vacío en la presentación
export async function POST(req) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const created = await tx(async () => {
    const products = (await db.products()).filter((p) => p.active !== false);
    const orders = await db.orders();
    const now = Date.now();
    const out = [];
    for (let i = 0; i < 28; i++) {
      const n = 1 + (i % 3);
      const lines = Array.from({ length: n }, (_, k) => {
        const p = products[(i * 7 + k * 5) % products.length];
        return {
          id: p.id, name: p.name, image: p.images[0], size: p.sizes[(i + k) % p.sizes.length],
          color: p.colors[0].name, qty: 1 + ((i + k) % 2), price: p.price,
        };
      });
      const name = NAMES[i % NAMES.length];
      const days = Math.floor((i * 13) % 14);
      out.push({
        id: "DEMO-" + (1000 + i),
        date: new Date(now - days * 86400000 - ((i * 3571) % 40000) * 1000).toISOString(),
        customer: {
          name, email: name.split(" ")[0].toLowerCase() + "@correo.demo", phone: "7" + String(1000000 + i * 91357).slice(0, 7),
          city: CITIES[i % CITIES.length], address: "Av. Principal #" + (100 + i), notes: "",
        },
        payment: PAY[i % PAY.length],
        items: lines,
        coupon: "",
        ...priceOrder(lines, ""),
        status: STATUS[i % STATUS.length],
        demo: true,
      });
    }
    await db.saveOrders([...out, ...orders.filter((o) => !o.demo)]);
    return out.length;
  });
  return NextResponse.json({ created });
}

export async function DELETE(req) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  await tx(async () => {
    const orders = await db.orders();
    await db.saveOrders(orders.filter((o) => !o.demo));
  });
  return NextResponse.json({ ok: true });
}
