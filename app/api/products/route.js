import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";
import { cleanProduct, uniqueSlug } from "@/lib/validate";

export const dynamic = "force-dynamic";

// Público: solo productos visibles. Admin con ?all=1: todos.
export async function GET(req) {
  const list = await db.products();
  const wantAll = req.nextUrl.searchParams.get("all") === "1";
  const admin = wantAll ? await adminFromRequest(req) : null;
  return NextResponse.json(admin ? list : list.filter((p) => p.active !== false), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req) {
  if (!(await adminFromRequest(req))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const clean = cleanProduct(body);
  if (clean.error) return NextResponse.json({ error: clean.error }, { status: 400 });

  const created = await tx(async () => {
    const list = await db.products();
    const product = { ...clean, id: "p" + Date.now().toString(36), slug: uniqueSlug(clean.name, list) };
    await db.saveProducts([product, ...list]);
    return product;
  });
  return NextResponse.json(created, { status: 201 });
}
