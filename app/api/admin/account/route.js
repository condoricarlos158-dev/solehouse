import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { adminFromRequest } from "@/lib/auth";
import { checkPassword, hashPassword, rootEmail } from "@/lib/users";
import { isEmail } from "@/lib/validate";

export const dynamic = "force-dynamic";

const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const deny = () => NextResponse.json({ error: "No autorizado" }, { status: 401 });
const bad = (error, status = 400) => NextResponse.json({ error }, { status });

// Quién soy + lista de administradores
export async function GET(req) {
  const me = await adminFromRequest(req);
  if (!me) return deny();
  const admins = await db.admins();
  return NextResponse.json({
    me,
    isRoot: same(me, rootEmail() || ""),
    root: rootEmail(),
    admins: admins.map(({ email, name, createdAt }) => ({ email, name, createdAt })),
  });
}

// Crear otro administrador
export async function POST(req) {
  if (!(await adminFromRequest(req))) return deny();
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();
  const name = String(b.name || "").trim().slice(0, 60) || email;
  if (!isEmail(email)) return bad("Correo no válido.");
  if (String(b.password || "").length < 8) return bad("La contraseña debe tener al menos 8 caracteres.");

  const result = await tx(async () => {
    const admins = await db.admins();
    if (same(email, rootEmail() || "") || admins.some((a) => same(a.email, email)))
      return { error: "Ese correo ya es administrador." };
    admins.push({ email, name, password: hashPassword(b.password), createdAt: new Date().toISOString() });
    await db.saveAdmins(admins);
    return {};
  });
  return result.error ? bad(result.error, 409) : NextResponse.json({ ok: true }, { status: 201 });
}

// Cambiar MI contraseña (la cuenta raíz se cambia con ADMIN_PASSWORD)
export async function PUT(req) {
  const me = await adminFromRequest(req);
  if (!me) return deny();
  const b = await req.json().catch(() => ({}));
  if (same(me, rootEmail() || ""))
    return bad("La cuenta principal se cambia con la variable ADMIN_PASSWORD (.env.local o Vercel).");
  if (String(b.newPassword || "").length < 8) return bad("La nueva contraseña debe tener al menos 8 caracteres.");

  const result = await tx(async () => {
    const admins = await db.admins();
    const u = admins.find((a) => same(a.email, me));
    if (!u || !checkPassword(b.currentPassword, u.password)) return { error: "La contraseña actual no es correcta." };
    u.password = hashPassword(b.newPassword);
    await db.saveAdmins(admins);
    return {};
  });
  return result.error ? bad(result.error) : NextResponse.json({ ok: true });
}

// Eliminar un administrador (no a uno mismo)
export async function DELETE(req) {
  const me = await adminFromRequest(req);
  if (!me) return deny();
  const email = req.nextUrl.searchParams.get("email") || "";
  if (same(email, me)) return bad("No puedes eliminar tu propia cuenta.");
  await tx(async () => {
    const admins = await db.admins();
    await db.saveAdmins(admins.filter((a) => !same(a.email, email)));
  });
  return NextResponse.json({ ok: true });
}
