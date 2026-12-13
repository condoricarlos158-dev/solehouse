"use client";

import Link from "next/link";
import SafeImage from "./SafeImage";
import { money } from "@/lib/format";

export default function ProductCard({ p }) {
  const out = p.stock <= 0;
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  return (
    <Link href={`/producto/${p.slug}`} className={`pcard ${out ? "is-out" : ""}`}>
      <div className="pcard-img">
        <SafeImage src={p.images[0]} alt={p.name} />
        {p.images[1] && (
          <div className="pcard-alt">
            <SafeImage src={p.images[1]} alt="" />
          </div>
        )}
        {out ? (
          <span className="pbadge out">Agotado</span>
        ) : (
          p.badge && <span className={`pbadge ${p.oldPrice ? "sale" : ""}`}>{p.oldPrice ? `-${off}%` : p.badge}</span>
        )}
        {!out && p.stock <= 4 && <span className="pstock">¡Últimas {p.stock}!</span>}
        <span className="pcard-cta">Ver detalle →</span>
      </div>
      <div className="pcard-body">
        <small className="muted">{p.brand}</small>
        <h3>{p.name}</h3>
        <div className="pcard-meta">
          <div className="price">
            <strong>{money(p.price)}</strong>
            {p.oldPrice && <s>{money(p.oldPrice)}</s>}
          </div>
          <div className="dots" aria-label="Colores">
            {p.colors.map((c) => (
              <i key={c.name} title={c.name} style={{ background: c.hex }} />
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
