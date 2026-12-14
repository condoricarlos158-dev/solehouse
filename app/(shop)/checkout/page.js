"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/StoreContext";
import SafeImage from "@/components/SafeImage";
import CouponBox from "@/components/CouponBox";
import { money } from "@/lib/format";

const CITIES = ["La Paz", "El Alto", "Santa Cruz", "Cochabamba", "Sucre", "Oruro", "Potosí", "Tarija", "Trinidad", "Cobija"];
const PAYMENTS = [
  ["qr", "Pago con QR", "Escanea el QR de tu banco al confirmar"],
  ["transfer", "Transferencia bancaria", "Te enviamos los datos por correo"],
  ["cod", "Contra entrega", "Paga al recibir (ciudades principales)"],
  ["card", "Tarjeta (simulado)", "Solo demostración, no se cobra nada"],
];

export default function CheckoutPage() {
  const { cart, subtotal, discount, shipping, total, coupon, placeOrder } = useStore();
  const [done, setDone] = useState(null);
  const [pay, setPay] = useState("qr");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState({ name: "", email: "", phone: "", city: "Sucre", address: "", notes: "" });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  if (done) {
    return (
      <div className="container empty success" style={{ padding: "100px 0" }}>
        <div className="check-circle">✓</div>
        <h1>¡Gracias por tu compra, {done.customer.name.split(" ")[0]}!</h1>
        <p className="muted">
          Tu pedido <b>{done.id}</b> fue registrado por {money(done.total)}. Te enviaremos la confirmación a {done.customer.email}.
        </p>
        <p className="muted"><small>Esto es una demostración: no se realizó ningún cobro real.</small></p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 20 }}>
          <Link href="/tienda" className="btn btn-primary btn-lg">Seguir comprando</Link>
          <Link href="/" className="btn btn-ghost btn-lg">Inicio</Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container empty" style={{ padding: "120px 0" }}>
        <h1>No hay nada que pagar todavía</h1>
        <Link href="/tienda" className="btn btn-primary btn-lg">Ir a la tienda</Link>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const order = await placeOrder(f, PAYMENTS.find((p) => p[0] === pay)[1]);
      setDone(order);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page-pad">
      <h1 className="page-title">Finalizar compra</h1>
      <form className="cart-layout" onSubmit={submit}>
        <div className="form">
          <h3>1. Tus datos</h3>
          <div className="grid-2">
            <label className="field"><span>Nombre completo</span><input className="input" required value={f.name} onChange={set("name")} /></label>
            <label className="field"><span>Correo</span><input className="input" type="email" required value={f.email} onChange={set("email")} /></label>
            <label className="field"><span>Teléfono</span><input className="input" required value={f.phone} onChange={set("phone")} /></label>
            <label className="field">
              <span>Ciudad</span>
              <select className="input" value={f.city} onChange={set("city")}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
          </div>
          <label className="field"><span>Dirección de entrega</span><input className="input" required value={f.address} onChange={set("address")} /></label>
          <label className="field"><span>Notas (opcional)</span><textarea className="input" rows={2} value={f.notes} onChange={set("notes")} /></label>

          <h3 style={{ marginTop: 28 }}>2. Método de pago</h3>
          <div className="pay-list">
            {PAYMENTS.map(([id, label, hint]) => (
              <label key={id} className={`radio-card ${pay === id ? "on" : ""}`}>
                <input type="radio" name="pay" checked={pay === id} onChange={() => setPay(id)} />
                <div><b>{label}</b><small className="muted">{hint}</small></div>
              </label>
            ))}
          </div>
          <p className="notice">Demostración: no se piden datos de tarjeta ni se procesan pagos reales.</p>
        </div>

        <aside className="summary">
          <h3>Tu pedido</h3>
          {cart.map((l) => (
            <div key={l.key} className="mini-line">
              <div className="line-img sm"><SafeImage src={l.product.images[0]} alt={l.product.name} sizes="60px" /><span className="qty-pill">{l.qty}</span></div>
              <div><b>{l.product.name}</b><small className="muted">Talla {l.size} · {l.color}</small></div>
              <span>{money(l.product.price * l.qty)}</span>
            </div>
          ))}
          <CouponBox />
          <div className="row-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          {discount > 0 && <div className="row-between good"><span>Cupón {coupon}</span><span>−{money(discount)}</span></div>}
          <div className="row-between"><span>Envío</span><span>{shipping === 0 ? "Gratis" : money(shipping)}</span></div>
          <div className="row-between total"><span>Total</span><span>{money(total)}</span></div>
          {error && <div className="form-error">{error}</div>}
          <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy}>
            {busy ? "Procesando..." : "Confirmar pedido"}
          </button>
        </aside>
      </form>
    </div>
  );
}
