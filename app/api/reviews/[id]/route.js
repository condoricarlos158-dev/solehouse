import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Admin: eliminar una calificación
export async function DELETE(req, { params }) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const { id } = await params;
  await tx(async () => {
    const list = await db.reviews();
    await db.saveReviews(list.filter((r) => r.id !== id));
  });
  return NextResponse.json({ ok: true });
}
