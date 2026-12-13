import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";
import { cleanProduct, uniqueSlug } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function PUT(req, { params }) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));

  const result = await tx(async () => {
    const list = await db.products();
    const i = list.findIndex((p) => p.id === id);
    if (i < 0) return { status: 404, error: "Producto no encontrado" };
    const clean = cleanProduct(body, list[i]);
    if (clean.error) return { status: 400, error: clean.error };
    const updated = { ...clean, id, slug: clean.name === list[i].name ? list[i].slug : uniqueSlug(clean.name, list, id) };
    list[i] = updated;
    await db.saveProducts(list);
    return { status: 200, product: updated };
  });

  return result.error
    ? NextResponse.json({ error: result.error }, { status: result.status })
    : NextResponse.json(result.product);
}

export async function DELETE(req, { params }) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const { id } = await params;
  await tx(async () => {
    const list = await db.products();
    await db.saveProducts(list.filter((p) => p.id !== id));
  });
  return NextResponse.json({ ok: true });
}
