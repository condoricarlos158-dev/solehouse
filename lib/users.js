import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { adminCredentials } from "@/lib/auth";
import { db } from "@/lib/db";

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function checkPassword(password, stored) {
  try {
    const [salt, hash] = String(stored).split(":");
    const a = Buffer.from(hash, "hex");
    const b = scryptSync(String(password), salt, 64);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

// Cuenta "raíz": la de ADMIN_EMAIL / ADMIN_PASSWORD. Siempre puede entrar.
export function rootEmail() {
  return adminCredentials().email;
}

export async function authenticate(email, password) {
  const root = adminCredentials();
  if (root.email && root.password && same(email, root.email)) {
    const a = Buffer.from(String(password));
    const b = Buffer.from(root.password);
    if (a.length === b.length && timingSafeEqual(a, b)) return { email: root.email, root: true };
    return null;
  }
  const admins = await db.admins();
  const found = admins.find((u) => same(u.email, email));
  if (found && checkPassword(password, found.password)) return { email: found.email, root: false };
  return null;
}
