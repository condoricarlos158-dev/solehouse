"use client";

import { useState } from "react";
import { CATEGORIES } from "@/data/products";

const CATS = CATEGORIES.filter((c) => c.slug !== "ofertas");
const ADULT = [38, 39, 40, 41, 42, 43, 44, 45, 46];
const KIDS = [28, 29, 30, 31, 32, 33, 34, 35];

const EMPTY = {
  name: "",
  brand: "Nike",
  category: "urbanos",
  price: 900,
  oldPrice: "",
  stock: 10,
  img1: "",
  img2: "",
  description: "",
  featured: false,
  active: true,
  badge: "",
};

export default function ProductForm({ product, onSave, onClose }) {
  const [f, setF] = useState(
    product
      ? { ...EMPTY, ...product, oldPrice: product.oldPrice || "", img1: product.images?.[0] || "", img2: product.images?.[1] || "", badge: product.badge || "" }
      : EMPTY
  );
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const base = product || {
      colors: [{ name: "Negro", hex: "#111111" }, { name: "Blanco", hex: "#f5f5f5" }],
      rating: 4.5,
      reviews: 0,
    };
    try {
      await onSave({
      ...base,
      name: f.name.trim(),
      brand: f.brand.trim(),
      category: f.category,
      price: Number(f.price),
      oldPrice: f.oldPrice ? Number(f.oldPrice) : null,
      stock: Math.max(0, Number(f.stock)),
      images: [f.img1.trim(), f.img2.trim()].filter(Boolean),
      description: f.description.trim() || "Sin descripción.",
      featured: !!f.featured,
      active: !!f.active,
      badge: f.badge.trim() || (f.oldPrice ? "Oferta" : null),
      sizes: f.category === "ninos" ? KIDS : ADULT,
      });
      onClose();
    } catch {
      /* el aviso de error ya se muestra con un toast */
    }
  };

  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <h3>{product ? "Editar producto" : "Nuevo producto"}</h3>
          <button type="button" className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <div className="grid-2">
          <label className="field"><span>Nombre</span><input className="input" required value={f.name} onChange={set("name")} /></label>
          <label className="field"><span>Marca</span><input className="input" required value={f.brand} onChange={set("brand")} /></label>
          <label className="field">
            <span>Categoría</span>
            <select className="input" value={f.category} onChange={set("category")}>
              {CATS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Etiqueta (opcional)</span><input className="input" placeholder="Nuevo, Más vendido..." value={f.badge} onChange={set("badge")} /></label>
          <label className="field"><span>Precio (Bs)</span><input className="input" type="number" min="1" required value={f.price} onChange={set("price")} /></label>
          <label className="field"><span>Precio anterior (oferta)</span><input className="input" type="number" min="0" value={f.oldPrice} onChange={set("oldPrice")} /></label>
          <label className="field"><span>Stock (pares)</span><input className="input" type="number" min="0" required value={f.stock} onChange={set("stock")} /></label>
        </div>

        <label className="field"><span>URL de imagen principal</span><input className="input" type="url" required placeholder="https://images.unsplash.com/..." value={f.img1} onChange={set("img1")} /></label>
        <label className="field"><span>URL de imagen secundaria (opcional)</span><input className="input" type="url" value={f.img2} onChange={set("img2")} /></label>
        <label className="field"><span>Descripción</span><textarea className="input" rows={3} value={f.description} onChange={set("description")} /></label>

        <div className="checks">
          <label className="check"><input type="checkbox" checked={f.active} onChange={set("active")} /><span>Visible en la tienda</span></label>
          <label className="check"><input type="checkbox" checked={f.featured} onChange={set("featured")} /><span>Destacado</span></label>
        </div>

        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </div>
  );
}
