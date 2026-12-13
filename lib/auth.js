// Sesion de administrador firmada con HMAC (funciona en Edge/middleware y en Node)
export const COOKIE = "sh_admin";
export const MAX_AGE = 60 * 60 * 8; // 8 horas

const enc = new TextEncoder();
const dec = new TextDecoder();

function getSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (process.env.NODE_ENV !== "production") return "dev-secret-solo-para-local";
  return null; // en produccion sin secreto: nadie entra
}

function toB64url(bytes) {
  let s = "";
  new Uint8Array(bytes).forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(str) {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function sign(payload) {
  const secret = getSecret();
  if (!secret) return null;
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return toB64url(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function createToken(email) {
  const payload = `${email}|${Date.now() + MAX_AGE * 1000}`;
  const sig = await sign(payload);
  if (!sig) return null;
  return `${toB64url(enc.encode(payload))}.${sig}`;
}

// Devuelve el correo del admin si el token es válido, o null
export async function readToken(token) {
  try {
    if (!token) return null;
    const [p, sig] = token.split(".");
    if (!p || !sig) return null;
    const payload = dec.decode(fromB64url(p));
    const expected = await sign(payload);
    if (!expected || !safeEqual(sig, expected)) return null;
    const i = payload.lastIndexOf("|");
    const exp = Number(payload.slice(i + 1));
    return Number.isFinite(exp) && exp > Date.now() ? payload.slice(0, i) : null;
  } catch {
    return null;
  }
}

export async function verifyToken(token) {
  return !!(await readToken(token));
}

// Para rutas /api: devuelve el correo del admin logueado o null
export async function adminFromRequest(req) {
  return readToken(req.cookies.get(COOKIE)?.value);
}

export function adminCredentials() {
  const dev = process.env.NODE_ENV !== "production";
  return {
    email: process.env.ADMIN_EMAIL || (dev ? "admin@solehouse.com" : null),
    password: process.env.ADMIN_PASSWORD || (dev ? "admin123" : null),
  };
}

export { safeEqual };
