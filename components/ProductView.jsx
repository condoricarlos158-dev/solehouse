"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "./StoreContext";
import SafeImage from "./SafeImage";
import ProductRail from "./ProductRail";
import { money } from "@/lib/format";

export default function ProductView({ slug }) {
  const { ready, products, addToCart, toast } = useStore();
  const router = useRouter();
  const product = products.find((p) => p.slug === slug && p.active !== false);

  const [idx, setIdx] = useState(0);
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="container empty" style={{ padding: "120px 0" }}>
        <h2>{ready ? "Producto no encontrado" : "Cargando..."}</h2>
        {ready && (
          <>
            <p className="muted">Puede que ya no esté disponible.</p>
            <Link href="/tienda" className="btn btn-primary">Volver a la tienda</Link>
          </>
        )}
      </div>
    );
  }

  const p = product;
  const out = p.stock <= 0;
  const chosenColor = color || p.colors[0]?.name;
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  const add = (buyNow = false) => {
    if (!size) return toast("Elige tu talla primero", "err");
    addToCart(p, { size, color: chosenColor, qty });
    if (buyNow) router.push("/checkout");
  };

  return (
    <>
      <div className="container crumbs">
        <Link href="/">Inicio</Link> / <Link href="/tienda">Tienda</Link> / <Link href={`/tienda?cat=${p.category}`}>{p.category}</Link> / <span>{p.name}</span>
      </div>

      <section className="container pdp">
        <div className="gallery">
          <div className="gallery-main">
            <SafeImage key={idx} src={p.images[idx] || p.images[0]} alt={p.name} sizes="(max-width: 900px) 100vw, 55vw" priority />
            {p.oldPrice && <span className="pbadge sale">-{off}%</span>}
            {out && <span className="pbadge out">Agotado</span>}
          </div>
          {p.images.length > 1 && (
            <div className="thumbs">
              {p.images.map((src, i) => (
                <button key={i} className={`thumb ${i === idx ? "on" : ""}`} onClick={() => setIdx(i)} aria-label={`Foto ${i + 1}`}>
                  <SafeImage src={src} alt="" sizes="100px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <small className="eyebrow">{p.brand}</small>
          <h1>{p.name}</h1>
          <div className="rating">
            <span className="stars">{"★".repeat(Math.round(p.rating))}{"☆".repeat(5 - Math.round(p.rating))}</span>
            <small className="muted">{p.rating} · {p.reviews} reseñas</small>
          </div>
          <div className="price big">
            <strong>{money(p.price)}</strong>
            {p.oldPrice && <s>{money(p.oldPrice)}</s>}
          </div>
          <p className="muted">{p.description}</p>

          <div className="opt">
            <h4>Color: <span>{chosenColor}</span></h4>
            <div className="swatches">
              {p.colors.map((c) => (
                <button
                  key={c.name}
                  title={c.name}
                  aria-label={c.name}
                  className={`swatch ${chosenColor === c.name ? "on" : ""}`}
                  style={{ background: c.hex }}
                  onClick={() => setColor(c.name)}
                />
              ))}
            </div>
          </div>

          <div className="opt">
            <h4>Talla (EU) {size && <span>: {size}</span>}</h4>
            <div className="size-grid">
              {p.sizes.map((s) => (
                <button key={s} className={`size-btn ${size === s ? "on" : ""}`} onClick={() => setSize(s)} disabled={out}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="buy-row">
            <div className="qty">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Menos">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} aria-label="Más">+</button>
            </div>
            <button className="btn btn-primary btn-lg grow" disabled={out} onClick={() => add(false)}>
              {out ? "Agotado" : "Agregar al carrito"}
            </button>
          </div>
          <button className="btn btn-ghost btn-lg btn-block" disabled={out} onClick={() => add(true)}>
            Comprar ahora
          </button>

          <p className={`stock-note ${p.stock <= 4 ? "low" : ""}`}>
            {out ? "Sin stock por ahora" : p.stock <= 4 ? `¡Date prisa! Quedan solo ${p.stock} pares` : `${p.stock} pares disponibles`}
          </p>

          <div className="perks">
            <div><b>🚚 Envío</b><span>Gratis desde Bs 1.500</span></div>
            <div><b>↩ Cambios</b><span>30 días</span></div>
            <div><b>✔ Original</b><span>100% garantizado</span></div>
          </div>

          <details className="acc" open>
            <summary>Detalles del producto</summary>
            <ul>
              <li>Marca: {p.brand}</li>
              <li>Categoría: {p.category}</li>
              <li>Colores disponibles: {p.colors.map((c) => c.name).join(", ")}</li>
              <li>Tallas: {p.sizes[0]}–{p.sizes[p.sizes.length - 1]} (EU)</li>
            </ul>
          </details>
          <details className="acc">
            <summary>Envíos y devoluciones</summary>
            <p className="muted">Despacho en 24 horas. Entrega de 1 a 3 días en ciudades principales. Cambios dentro de los 30 días con el par sin uso.</p>
          </details>
        </div>
      </section>

      <ProductRail mode={p.category} eyebrow="Te puede gustar" title="Productos relacionados" limit={4} excludeId={p.id} />
    </>
  );
}
