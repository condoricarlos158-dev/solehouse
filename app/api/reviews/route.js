import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

const clean = (v, max) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

function summary(list) {
  const dist = [0, 0, 0, 0, 0];
  list.forEach((r) => (dist[r.rating - 1] += 1));
  const count = list.length;
  const avg = count ? Math.round((list.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
  return { count, avg, dist };
}

// Público: resumen + últimas calificaciones. Admin con ?all=1: todas.
export async function GET(req) {
  const list = await db.reviews();
  list.sort((a, b) => b.date.localeCompare(a.date));
  const all = req.nextUrl.searchParams.get("all") === "1" && (await adminFromRequest(req));
  return NextResponse.json(
    { ...summary(list), items: all ? list : list.slice(0, 12) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

// Público: calificar la página (solo nombre y estrellas).
export async function POST(req) {
  const body = await req.json().catch(() => ({}));

  // Campo trampa para bots (los humanos no lo ven ni lo llenan)
  if (body.website) return NextResponse.json({ ok: true });

  const name = clean(body.name, 40);
  const rating = Math.floor(Number(body.rating));

  if (name.length < 2) return NextResponse.json({ error: "Escribe tu nombre (mínimo 2 letras)." }, { status: 400 });
  if (!(rating >= 1 && rating <= 5)) return NextResponse.json({ error: "Elige de 1 a 5 estrellas." }, { status: 400 });

  const result = await tx(async () => {
    const list = await db.reviews();
    const now = Date.now();
    const recent = list.find(
      (r) => r.name.toLowerCase() === name.toLowerCase() && now - new Date(r.date).getTime() < 60_000
    );
    if (recent) return { status: 429, error: "Ya enviaste tu calificación hace un momento. Gracias." };

    const review = { id: "r" + now.toString(36), name, rating, date: new Date(now).toISOString() };
    await db.saveReviews([review, ...list].slice(0, 500));
    return { status: 201, review };
  });

  return result.error
    ? NextResponse.json({ error: result.error }, { status: result.status })
    : NextResponse.json({ ok: true, review: result.review }, { status: 201 });
}
