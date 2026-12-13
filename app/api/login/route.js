import { NextResponse } from "next/server";
import { COOKIE, MAX_AGE, adminCredentials, createToken } from "@/lib/auth";
import { authenticate } from "@/lib/users";

export const dynamic = "force-dynamic";

export async function POST(req) {
  let body = {};
  try {
    body = await req.json();
  } catch {}

  const root = adminCredentials();
  if (!root.email || !root.password) {
    return NextResponse.json(
      { error: "El servidor no tiene ADMIN_EMAIL / ADMIN_PASSWORD configurados." },
      { status: 500 }
    );
  }

  const user = await authenticate(body.email, body.password);
  if (!user) {
    return NextResponse.json({ error: "Correo o contraseña incorrectos." }, { status: 401 });
  }

  const token = await createToken(user.email);
  if (!token) {
    return NextResponse.json({ error: "Falta AUTH_SECRET en el servidor." }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return res;
}
