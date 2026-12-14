// "Base de datos" en archivos JSON (carpeta /data):
//   products.json -> catálogo      (se sube a GitHub)
//   orders.json   -> pedidos       (NO se sube, ver .gitignore)
//   admins.json   -> administradores (NO se sube, ver .gitignore)
//   reviews.json  -> calificaciones de la página (NO se sube, ver .gitignore)
//
// En Vercel el disco es de solo lectura, salvo /tmp, que es temporal.
// Por eso allí los cambios NO son permanentes (ver README).
import fs from "fs/promises";
import path from "path";
import { PRODUCTS } from "@/data/products";

const ON_VERCEL = !!process.env.VERCEL;
const SRC = path.join(process.cwd(), "data");
const RUN = ON_VERCEL ? "/tmp/solehouse" : SRC;

async function readJson(name, fallback) {
  const dirs = ON_VERCEL ? [RUN, SRC] : [SRC];
  for (const dir of dirs) {
    try {
      return JSON.parse(await fs.readFile(path.join(dir, name), "utf8"));
    } catch {}
  }
  const value = typeof fallback === "function" ? fallback() : fallback;
  try {
    await writeJson(name, value);
  } catch {}
  return value;
}

async function writeJson(name, data) {
  await fs.mkdir(RUN, { recursive: true });
  const file = path.join(RUN, name);
  const tmp = file + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, file);
}

export const db = {
  products: () => readJson("products.json", () => structuredClone(PRODUCTS)),
  orders: () => readJson("orders.json", []),
  admins: () => readJson("admins.json", []),
  reviews: () => readJson("reviews.json", []),
  saveProducts: (d) => writeJson("products.json", d),
  saveOrders: (d) => writeJson("orders.json", d),
  saveAdmins: (d) => writeJson("admins.json", d),
  saveReviews: (d) => writeJson("reviews.json", d),
  seedProducts: () => structuredClone(PRODUCTS),
};

// Cola de escrituras: una operación a la vez para no pisar el archivo
let chain = Promise.resolve();
export function tx(fn) {
  const run = chain.then(() => fn());
  chain = run.catch(() => {});
  return run;
}