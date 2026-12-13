"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/data/products";
import { useStore } from "./StoreContext";
import ProductCard from "./ProductCard";
import { money } from "@/lib/format";

const SORTS = [
  ["relevancia", "Relevancia"],
  ["precio-asc", "Precio: menor a mayor"],
  ["precio-desc", "Precio: mayor a menor"],
  ["rating", "Mejor valorados"],
  ["nombre", "Nombre A–Z"],
];

export default function Shop() {
  const sp = useSearchParams();
  const router = useRouter();
  const { visibleProducts } = useStore();

  const cat = sp.get("cat") || "todos";
  const q = (sp.get("q") || "").trim().toLowerCase();

  const [brands, setBrands] = useState([]);
  const [max, setMax] = useState(2500);
  const [size, setSize] = useState(null);
  const [onlyStock, setOnlyStock] = useState(false);
  const [sort, setSort] = useState("relevancia");
  const [open, setOpen] = useState(false);

  const info = CATEGORIES.find((c) => c.slug === cat);
  const allBrands = useMemo(() => [...new Set(visibleProducts.map((p) => p.brand))].sort(), [visibleProducts]);
  const allSizes = useMemo(
    () => [...new Set(visibleProducts.flatMap((p) => p.sizes))].sort((a, b) => a - b),
    [visibleProducts]
  );

  const list = useMemo(() => {
    let r = visibleProducts.filter((p) =>
      cat === "todos" ? true : cat === "ofertas" ? !!p.oldPrice : p.category === cat
    );
    if (q) r = r.filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q));
    if (brands.length) r = r.filter((p) => brands.includes(p.brand));
    r = r.filter((p) => p.price <= max);
    if (size) r = r.filter((p) => p.sizes.includes(size));
    if (onlyStock) r = r.filter((p) => p.stock > 0);
    const by = {
      "precio-asc": (a, b) => a.price - b.price,
      "precio-desc": (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      nombre: (a, b) => a.name.localeCompare(b.name),
    }[sort];
    return by ? [...r].sort(by) : r;
  }, [visibleProducts, cat, q, brands, max, size, onlyStock, sort]);

  const go = (slug) => router.push(slug === "todos" ? "/tienda" : `/tienda?cat=${slug}`);
  const toggleBrand = (b) => setBrands((s) => (s.includes(b) ? s.filter((x) => x !== b) : [...s, b]));
  const clear = () => {
    setBrands([]);
    setMax(2500);
    setSize(null);
    setOnlyStock(false);
    setSort("relevancia");
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{q ? "Resultados de búsqueda" : info ? info.tagline : "Catálogo completo"}</span>
          <h1>{q ? `“${sp.get("q")}”` : info ? info.name : "Todos los tenis"}</h1>
          <p className="muted">{info ? info.desc : "Explora todos los modelos disponibles y filtra por marca, talla y precio."}</p>
        </div>
      </section>

      <div className="container">
        <div className="chips">
          <button className={`chip ${cat === "todos" ? "on" : ""}`} onClick={() => go("todos")}>Todos</button>
          {CATEGORIES.map((c) => (
            <button key={c.slug} className={`chip ${cat === c.slug ? "on" : ""}`} onClick={() => go(c.slug)}>
              {c.name}
            </button>
          ))}
        </div>

        <div className="shop">
          <aside className={`filters ${open ? "open" : ""}`}>
            <div className="filters-head">
              <h3>Filtros</h3>
              <button className="link" onClick={clear}>Limpiar</button>
            </div>

            <div className="fgroup">
              <h4>Marca</h4>
              {allBrands.map((b) => (
                <label key={b} className="check">
                  <input type="checkbox" checked={brands.includes(b)} onChange={() => toggleBrand(b)} />
                  <span>{b}</span>
                </label>
              ))}
            </div>

            <div className="fgroup">
              <h4>Precio máximo: {money(max)}</h4>
              <input type="range" min="300" max="2500" step="50" value={max} onChange={(e) => setMax(Number(e.target.value))} />
            </div>

            <div className="fgroup">
              <h4>Talla</h4>
              <div className="size-grid">
                {allSizes.map((s) => (
                  <button key={s} className={`size-btn ${size === s ? "on" : ""}`} onClick={() => setSize(size === s ? null : s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <label className="check">
              <input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} />
              <span>Solo disponibles</span>
            </label>
          </aside>

          <div className="shop-main">
            <div className="shop-top">
              <button className="btn btn-ghost filter-toggle" onClick={() => setOpen((o) => !o)}>
                {open ? "Ocultar filtros" : "Filtros"}
              </button>
              <span className="muted">{list.length} {list.length === 1 ? "producto" : "productos"}</span>
              <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
                {SORTS.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>

            {list.length === 0 ? (
              <div className="empty">
                <h3>No encontramos tenis con esos filtros</h3>
                <p className="muted">Prueba quitando algún filtro o cambiando la búsqueda.</p>
                <button className="btn btn-primary" onClick={() => { clear(); router.push("/tienda"); }}>
                  Ver todo
                </button>
              </div>
            ) : (
              <div className="grid grid-3">
                {list.map((p) => (
                  <ProductCard key={p.id} p={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
