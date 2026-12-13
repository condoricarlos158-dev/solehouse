"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useStore, FREE_SHIPPING } from "./StoreContext";
import SafeImage from "./SafeImage";
import { money } from "@/lib/format";

export default function CartDrawer() {
  const { drawer, closeDrawer, cart, subtotal, setQty, removeLine, count } = useStore();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeDrawer();
    if (drawer) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawer, closeDrawer]);

  const left = Math.max(0, FREE_SHIPPING - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING) * 100);

  return (
    <>
      <div className={`backdrop ${drawer ? "show" : ""}`} onClick={closeDrawer} />
      <aside className={`drawer ${drawer ? "open" : ""}`} aria-hidden={!drawer}>
        <div className="drawer-head">
          <h3>Tu carrito ({count})</h3>
          <button className="icon-btn" onClick={closeDrawer} aria-label="Cerrar">
            ✕
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="drawer-empty">
            <p className="muted">Tu carrito está vacío.</p>
            <Link href="/tienda" className="btn btn-primary" onClick={closeDrawer}>
              Explorar tenis
            </Link>
          </div>
        ) : (
          <>
            <div className="ship-progress">
              <p>
                {left > 0 ? (
                  <>
                    Te faltan <b>{money(left)}</b> para envío gratis
                  </>
                ) : (
                  <b>🎉 ¡Tienes envío gratis!</b>
                )}
              </p>
              <div className="bar">
                <i style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="drawer-body">
              {cart.map((l) => (
                <div key={l.key} className="line">
                  <div className="line-img">
                    <SafeImage src={l.product.images[0]} alt={l.product.name} sizes="90px" />
                  </div>
                  <div className="line-info">
                    <h4>{l.product.name}</h4>
                    <small className="muted">
                      Talla {l.size} · {l.color}
                    </small>
                    <div className="line-row">
                      <div className="qty sm">
                        <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Menos">−</button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Más">+</button>
                      </div>
                      <strong>{money(l.product.price * l.qty)}</strong>
                    </div>
                  </div>
                  <button className="remove" onClick={() => removeLine(l.key)} aria-label="Quitar">
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="drawer-foot">
              <div className="row-between">
                <span>Subtotal</span>
                <strong>{money(subtotal)}</strong>
              </div>
              <Link href="/checkout" className="btn btn-primary btn-block" onClick={closeDrawer}>
                Finalizar compra
              </Link>
              <Link href="/carrito" className="btn btn-ghost btn-block" onClick={closeDrawer}>
                Ver carrito completo
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
