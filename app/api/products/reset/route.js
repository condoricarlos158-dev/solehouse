import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Restablece el catálogo original (data/products.js)
export async function POST(req) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const list = await tx(async () => {
    const seed = db.seedProducts();
    await db.saveProducts(seed);
    return seed;
  });
  return NextResponse.json(list);
}
