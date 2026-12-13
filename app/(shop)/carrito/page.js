"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore, FREE_SHIPPING } from "@/components/StoreContext";
import SafeImage from "@/components/SafeImage";
import { money } from "@/lib/format";

export default function CarritoPage() {
  const { cart, subtotal, discount, shipping, total, coupon, setQty, removeLine, applyCoupon } = useStore();
  const [code, setCode] = useState("");

  if (cart.length === 0) {
    return (
      <div className="container empty" style={{ padding: "120px 0" }}>
        <h1>Tu carrito está vacío</h1>
        <p className="muted">Agrega unos tenis y vuelve aquí para finalizar tu compra.</p>
        <Link href="/tienda" className="btn btn-primary btn-lg">Ir a la tienda</Link>
      </div>
    );
  }

  const left = Math.max(0, FREE_SHIPPING - (subtotal - discount));

  return (
    <div className="container page-pad">
      <h1 className="page-title">Mi carrito</h1>
      <div className="cart-layout">
        <div className="cart-list">
          {cart.map((l) => (
            <div key={l.key} className="line big">
              <Link href={`/producto/${l.product.slug}`} className="line-img">
                <SafeImage src={l.product.images[0]} alt={l.product.name} sizes="140px" />
              </Link>
              <div className="line-info">
                <small className="muted">{l.product.brand}</small>
                <h4>{l.product.name}</h4>
                <small className="muted">Talla {l.size} · {l.color}</small>
                <div className="line-row">
                  <div className="qty">
                    <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Menos">−</button>
                    <span>{l.qty}</span>
                    <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Más">+</button>
                  </div>
                  <strong>{money(l.product.price * l.qty)}</strong>
                </div>
              </div>
              <button className="remove" onClick={() => removeLine(l.key)} aria-label="Quitar">✕</button>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h3>Resumen</h3>
          <div className="ship-progress flat">
            <p>{left > 0 ? <>Te faltan <b>{money(left)}</b> para envío gratis</> : <b>🎉 Envío gratis aplicado</b>}</p>
            <div className="bar"><i style={{ width: `${Math.min(100, ((subtotal - discount) / FREE_SHIPPING) * 100)}%` }} /></div>
          </div>

          <div className="row-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          {discount > 0 && <div className="row-between good"><span>Cupón {coupon}</span><span>−{money(discount)}</span></div>}
          <div className="row-between"><span>Envío</span><span>{shipping === 0 ? "Gratis" : money(shipping)}</span></div>
          <div className="row-between total"><span>Total</span><span>{money(total)}</span></div>

          <form className="coupon" onSubmit={(e) => { e.preventDefault(); applyCoupon(code); setCode(""); }}>
            <input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Código de cupón" />
            <button className="btn btn-ghost" type="submit">Aplicar</button>
          </form>
          <small className="muted">Prueba: SOLE10 o BIENVENIDO</small>

          <Link href="/checkout" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 16 }}>
            Finalizar compra
          </Link>
          <Link href="/tienda" className="btn btn-ghost btn-block" style={{ marginTop: 8 }}>
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}
