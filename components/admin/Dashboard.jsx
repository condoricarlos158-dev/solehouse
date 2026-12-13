"use client";

import { useMemo } from "react";
import { CATEGORIES } from "@/data/products";
import { money } from "@/lib/format";

const LOW = 5;
const DAY = 86400000;
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const STATUS_COLOR = { Pendiente: "#ffb020", Pagado: "#4da3ff", Enviado: "#a78bfa", Entregado: "#3ddc84", Cancelado: "#ff5468" };

export default function Dashboard({ products, orders, onDemo, onClearDemo }) {
  const d = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "Cancelado");
    const revenue = valid.reduce((s, o) => s + o.total, 0);
    const units = valid.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0);

    // Ventas de los últimos 7 días
    const today = new Date();
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today.getTime() - (6 - i) * DAY);
      return { key: dayKey(date), label: date.toLocaleDateString("es-BO", { weekday: "short" }).replace(".", ""), total: 0, n: 0 };
    });
    valid.forEach((o) => {
      const day = days.find((x) => x.key === dayKey(new Date(o.date)));
      if (day) { day.total += o.total; day.n += 1; }
    });
    const maxDay = Math.max(1, ...days.map((x) => x.total));

    // Estados
    const byStatus = Object.keys(STATUS_COLOR).map((s) => ({ s, n: orders.filter((o) => o.status === s).length }));

    // Más vendidos
    const sold = {};
    valid.forEach((o) => o.items.forEach((i) => { sold[i.name] = (sold[i.name] || 0) + i.qty; }));
    const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Inventario
    const out = products.filter((p) => p.stock <= 0);
    const low = products.filter((p) => p.stock > 0 && p.stock <= LOW);
    const stockValue = products.reduce((s, p) => s + p.price * p.stock, 0);
    const byCat = CATEGORIES.filter((c) => c.slug !== "ofertas").map((c) => ({
      name: c.name, n: products.filter((p) => p.category === c.slug).length,
    }));

    return { revenue, units, days, maxDay, byStatus, top, out, low, stockValue, byCat, valid: valid.length };
  }, [products, orders]);

  const avg = d.valid ? Math.round(d.revenue / d.valid) : 0;
  const maxTop = Math.max(1, ...d.top.map((t) => t[1]));
  const maxCat = Math.max(1, ...d.byCat.map((c) => c.n));
  const totalOrders = d.byStatus.reduce((s, x) => s + x.n, 0);
  const hasDemo = orders.some((o) => o.demo);

  // Gráfico SVG
  const W = 560, H = 220, PAD = 28, bw = (W - PAD * 2) / 7;

  return (
    <>
      <div className="admin-head">
        <h1 className="page-title">Dashboard</h1>
        <div className="admin-actions">
          {hasDemo ? (
            <button className="btn btn-ghost sm" onClick={onClearDemo}>Quitar pedidos de ejemplo</button>
          ) : (
            <button className="btn btn-ghost sm" onClick={onDemo}>Cargar pedidos de ejemplo</button>
          )}
        </div>
      </div>

      <div className="kpis">
        <div className="kpi good"><small>Ingresos</small><strong>{money(d.revenue)}</strong><span>{d.valid} pedidos válidos</span></div>
        <div className="kpi"><small>Pedidos</small><strong>{orders.length}</strong><span>{orders.filter((o) => o.status === "Pendiente").length} pendientes</span></div>
        <div className="kpi"><small>Ticket promedio</small><strong>{money(avg)}</strong><span>{d.units} pares vendidos</span></div>
        <div className="kpi warn"><small>Agotados</small><strong>{d.out.length}</strong><span>{d.low.length} con poco stock</span></div>
      </div>

      <div className="admin-cols wide">
        <div className="panel">
          <h3>Ventas de los últimos 7 días</h3>
          <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Gráfico de ventas por día">
            {[0, 0.5, 1].map((t) => (
              <line key={t} x1={PAD} x2={W - PAD} y1={H - 34 - t * (H - 70)} y2={H - 34 - t * (H - 70)} stroke="var(--line)" strokeDasharray="4 4" />
            ))}
            {d.days.map((x, i) => {
              const h = (x.total / d.maxDay) * (H - 70);
              const cx = PAD + i * bw + bw / 2;
              return (
                <g key={x.key}>
                  <title>{`${x.label}: ${money(x.total)} (${x.n} pedidos)`}</title>
                  <rect x={cx - 18} y={H - 34 - h} width="36" height={Math.max(h, 2)} rx="8" fill="var(--accent)" opacity={x.total ? 1 : 0.25} />
                  {x.total > 0 && (
                    <text x={cx} y={H - 40 - h} textAnchor="middle" fontSize="11" fill="var(--text)" fontWeight="700">
                      {x.total >= 1000 ? `${(x.total / 1000).toFixed(1)}k` : x.total}
                    </text>
                  )}
                  <text x={cx} y={H - 12} textAnchor="middle" fontSize="12" fill="var(--muted)">{x.label}</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="panel">
          <h3>Estado de pedidos</h3>
          {totalOrders === 0 ? (
            <p className="muted">Aún no hay pedidos.</p>
          ) : (
            <>
              <div className="stack">
                {d.byStatus.filter((x) => x.n).map((x) => (
                  <i key={x.s} style={{ flex: x.n, background: STATUS_COLOR[x.s] }} title={`${x.s}: ${x.n}`} />
                ))}
              </div>
              <ul className="legend">
                {d.byStatus.map((x) => (
                  <li key={x.s}><i style={{ background: STATUS_COLOR[x.s] }} />{x.s}<b>{x.n}</b></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="admin-cols">
        <div className="panel">
          <h3>Más vendidos</h3>
          {d.top.length === 0 && <p className="muted">Sin ventas todavía.</p>}
          {d.top.map(([name, n]) => (
            <div key={name} className="hbar wide-label">
              <span title={name}>{name}</span>
              <div><i style={{ width: `${(n / maxTop) * 100}%` }} /></div>
              <b>{n}</b>
            </div>
          ))}
        </div>

        <div className="panel">
          <h3>Requieren atención</h3>
          {d.out.length + d.low.length === 0 && <p className="muted">Todo el stock está en orden.</p>}
          {[...d.out, ...d.low].slice(0, 7).map((p) => (
            <div key={p.id} className="alert-row">
              <span>{p.name}</span>
              <span className={`tag ${p.stock <= 0 ? "red" : "amber"}`}>{p.stock <= 0 ? "Agotado" : `${p.stock} restantes`}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-cols">
        <div className="panel">
          <h3>Productos por categoría</h3>
          {d.byCat.map((c) => (
            <div key={c.name} className="hbar">
              <span>{c.name}</span>
              <div><i style={{ width: `${(c.n / maxCat) * 100}%` }} /></div>
              <b>{c.n}</b>
            </div>
          ))}
        </div>
        <div className="panel">
          <h3>Inventario</h3>
          <div className="alert-row"><span>Productos activos</span><b>{products.filter((p) => p.active !== false).length}</b></div>
          <div className="alert-row"><span>Productos ocultos</span><b>{products.filter((p) => p.active === false).length}</b></div>
          <div className="alert-row"><span>Pares en stock</span><b>{products.reduce((s, p) => s + p.stock, 0)}</b></div>
          <div className="alert-row"><span>Valor del inventario</span><b>{money(d.stockValue)}</b></div>
        </div>
      </div>
    </>
  );
}
