"use client";

import Link from "next/link";
import { useStore } from "./StoreContext";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";

// Fila de productos filtrada. "mode": nuevo | destacados | ofertas | masvendidos | slug de categoria
export default function ProductRail({ mode, title, eyebrow, link, limit = 4, excludeId }) {
  const { visibleProducts } = useStore();

  let list = visibleProducts.filter((p) => p.id !== excludeId);
  if (mode === "nuevo") list = list.filter((p) => p.badge === "Nuevo");
  else if (mode === "destacados") list = list.filter((p) => p.featured);
  else if (mode === "ofertas") list = list.filter((p) => p.oldPrice);
  else if (mode === "masvendidos") list = list.filter((p) => p.badge === "Más vendido");
  else list = list.filter((p) => p.category === mode);

  list = list.filter((p) => p.stock > 0).slice(0, limit);
  if (!list.length) return null;

  return (
    <section className="section">
      <div className="container">
        <Reveal className="section-head">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2>{title}</h2>
          </div>
          {link && (
            <Link href={link} className="link-arrow">
              Ver todo →
            </Link>
          )}
        </Reveal>
        <div className="grid">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={i * 70}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
