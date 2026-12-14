"use client";

import { useState } from "react";
import { useStore, COUPONS } from "./StoreContext";

// "Añadir cupón": el cliente escribe el código y se aplica el descuento (SOLE10 = 10%).
// Usa un <div> (no <form>) para poder ponerlo también dentro del formulario del checkout.
export default function CouponBox() {
  const { coupon, applyCoupon, removeCoupon } = useStore();
  const [code, setCode] = useState("");

  const add = () => {
    if (!code.trim()) return;
    if (applyCoupon(code)) setCode("");
  };

  if (coupon) {
    return (
      <div className="coupon-applied">
        <span>
          <b>{coupon}</b> aplicado · {Math.round(COUPONS[coupon] * 100)}% de descuento
        </span>
        <button type="button" className="link" onClick={removeCoupon}>Quitar</button>
      </div>
    );
  }

  return (
    <div className="coupon-box">
      <div className="coupon">
        <input
          className="input"
          placeholder="Código de cupón"
          aria-label="Código de cupón"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="btn btn-ghost" onClick={add}>Añadir cupón</button>
      </div>
      <small className="muted">¿Tienes un cupón? Prueba con SOLE10</small>
    </div>
  );
}
