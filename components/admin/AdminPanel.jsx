"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../StoreContext";
import { CATEGORIES } from "@/data/products";
import { ORDER_STATUS } from "@/lib/shop";
import SafeImage from "../SafeImage";
import ProductForm from "./ProductForm";
import Dashboard from "./Dashboard";
import AccountTab from "./AccountTab";
import ReviewsTab from "./ReviewsTab";
import { dateEs, money } from "@/lib/format";

const TABS = [
  ["dashboard", "Dashboard"],
  ["productos", "Productos"],
  ["pedidos", "Pedidos"],
  ["opiniones", "Calificaciones"],
  ["cuenta", "Mi cuenta"],
];
const LOW = 5;

// Campo numérico que guarda al salir (evita una llamada a la API por cada tecla)
function NumCell({ value, min = 0, onCommit }) {
  const [v, setV] = useState(String(value));
  useEffect(() => setV(String(value)), [value]);
  const commit = () => {
    const n = Number(v);
    if (Number.isFinite(n) && n >= min && n !== value) onCommit(Math.floor(n));
    else setV(String(value));
  };
  return (
    <input
      className="input mini"
      type="number"
      min={min}
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}

export default function AdminPanel() {
  const router = useRouter();
  const { ready, products, saveProduct, deleteProduct, resetProducts, api, toast } = useStore();
  const [tab, setTab] = useState("dashboard");
  const [orders, setOrders] = useState([]);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await api("/api/orders"));
    } catch (e) {
      toast(e.message, "err");
    }
  }, [api, toast]);
  useEffect(() => { loadOrders(); }, [loadOrders]);

  const logout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const setStatus = async (id, status) => {
    try {
      await api(`/api/orders/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await loadOrders();
    } catch (e) {
      toast(e.message, "err");
    }
  };
  const demo = async (method) => {
    try {
      await api("/api/orders/demo", { method });
      await loadOrders();
      toast(method === "POST" ? "Pedidos de ejemplo cargados" : "Pedidos de ejemplo eliminados");
    } catch (e) {
      toast(e.message, "err");
    }
  };

  const filtered = useMemo(() => {
    let r = products;
    if (search) r = r.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase()));
    if (filter === "agotados") r = r.filter((p) => p.stock <= 0);
    if (filter === "bajo") r = r.filter((p) => p.stock > 0 && p.stock <= LOW);
    if (filter === "ocultos") r = r.filter((p) => p.active === false);
    return r;
  }, [products, search, filter]);

  return (
    <div className="admin">
      <header className="admin-bar">
        <div className="container admin-bar-inner">
          <div className="logo">SOLE<span>HOUSE</span> <em>Admin</em></div>
          <nav className="tabs">
            {TABS.map(([id, label]) => (
              <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>
            ))}
          </nav>
          <div className="admin-actions">
            <Link href="/" className="btn btn-ghost sm" target="_blank">Ver tienda ↗</Link>
            <button className="btn btn-ghost sm" onClick={logout}>Cerrar sesión</button>
          </div>
        </div>
      </header>

      <div className="container admin-body">
        {!ready && <p className="muted">Cargando...</p>}

        {tab === "dashboard" && (
          <Dashboard products={products} orders={orders} onDemo={() => demo("POST")} onClearDemo={() => demo("DELETE")} />
        )}

        {tab === "productos" && (
          <>
            <div className="admin-head">
              <h1 className="page-title">Productos</h1>
              <div className="admin-actions">
                <button className="btn btn-ghost sm" onClick={() => confirm("¿Restablecer el catálogo original? Se perderán tus cambios.") && resetProducts()}>
                  Restablecer
                </button>
                <button className="btn btn-primary" onClick={() => setEditing("new")}>+ Nuevo producto</button>
              </div>
            </div>

            <div className="toolbar">
              <input className="input" placeholder="Buscar producto o marca..." value={search} onChange={(e) => setSearch(e.target.value)} />
              <div className="chips">
                {[["todos", "Todos"], ["agotados", "Agotados"], ["bajo", "Poco stock"], ["ocultos", "Ocultos"]].map(([id, l]) => (
                  <button key={id} className={`chip ${filter === id ? "on" : ""}`} onClick={() => setFilter(id)}>{l}</button>
                ))}
              </div>
            </div>

            <div className="table-wrap">
              <table className="table responsive">
                <thead>
                  <tr><th>Producto</th><th>Categoría</th><th>Precio (Bs)</th><th>Stock</th><th>Visible</th><th /></tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="cell-prod">
                          <div className="line-img sm"><SafeImage src={p.images[0]} alt={p.name} sizes="56px" /></div>
                          <div><b>{p.name}</b><small className="muted">{p.brand}</small></div>
                        </div>
                      </td>
                      <td data-label="Categoría">{CATEGORIES.find((c) => c.slug === p.category)?.name || p.category}</td>
                      <td data-label="Precio (Bs)"><NumCell value={p.price} min={1} onCommit={(n) => saveProduct({ ...p, price: n })} /></td>
                      <td data-label="Stock">
                        <div className="stock-cell">
                          <NumCell value={p.stock} onCommit={(n) => saveProduct({ ...p, stock: n })} />
                          {p.stock <= 0 ? <span className="tag red">Agotado</span> : p.stock <= LOW ? <span className="tag amber">Bajo</span> : null}
                        </div>
                      </td>
                      <td data-label="Visible">
                        <label className="switch">
                          <input type="checkbox" checked={p.active !== false} onChange={(e) => saveProduct({ ...p, active: e.target.checked })} />
                          <i />
                        </label>
                      </td>
                      <td className="row-actions">
                        <button className="btn btn-ghost sm" onClick={() => setEditing(p)}>Editar</button>
                        <button className="btn btn-danger sm" onClick={() => confirm(`¿Eliminar "${p.name}"?`) && deleteProduct(p.id)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 40 }}>Sin resultados</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="notice">Los cambios se guardan en <code>data/products.json</code> (la base de datos JSON). Cambia precio o stock y pulsa Enter o sal del campo para guardar.</p>
          </>
        )}

        {tab === "pedidos" && (
          <>
            <h1 className="page-title">Pedidos</h1>
            {orders.length === 0 ? (
              <div className="panel empty">
                <p className="muted">Aún no hay pedidos. Haz una compra de prueba o carga pedidos de ejemplo desde el Dashboard.</p>
              </div>
            ) : (
              <div className="orders">
                {orders.map((o) => (
                  <div key={o.id} className="panel order">
                    <div className="order-head">
                      <div><b>{o.id}</b>{o.demo && <span className="tag amber" style={{ marginLeft: 8 }}>Ejemplo</span>}<small className="muted">{dateEs(o.date)} · {o.payment}</small></div>
                      <select className="select" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                        {ORDER_STATUS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <p><b>{o.customer.name}</b> · {o.customer.phone} · {o.customer.city}<br /><small className="muted">{o.customer.address} · {o.customer.email}</small></p>
                    <ul className="order-items">
                      {o.items.map((it, i) => (
                        <li key={i}><span>{it.qty}× {it.name} <small className="muted">(Talla {it.size}, {it.color})</small></span><span>{money(it.price * it.qty)}</span></li>
                      ))}
                    </ul>
                    <div className="row-between total"><span>Total</span><span>{money(o.total)}</span></div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "opiniones" && <ReviewsTab />}

        {tab === "cuenta" && <AccountTab />}
      </div>

      {editing && (
        <ProductForm
          product={editing === "new" ? null : editing}
          onSave={saveProduct}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
