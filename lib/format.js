// Formato determinista (igual en servidor y navegador, evita errores de hidratacion)
export const money = (n) =>
  "Bs " + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const slugify = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const dateEs = (iso) =>
  new Date(iso).toLocaleDateString("es-BO", { day: "2-digit", month: "short", year: "numeric" });
