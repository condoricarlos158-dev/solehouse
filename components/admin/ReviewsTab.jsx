"use client";

import { useCallback, useEffect, useState } from "react";
import { useStore } from "../StoreContext";
import { Stars } from "../RatingSection";
import { dateEs } from "@/lib/format";

export default function ReviewsTab() {
  const { api, toast } = useStore();
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await api("/api/reviews?all=1"));
    } catch (e) {
      toast(e.message, "err");
    }
  }, [api, toast]);
  useEffect(() => { load(); }, [load]);

  const remove = async (id) => {
    if (!confirm("¿Eliminar esta calificación?")) return;
    try {
      await api(`/api/reviews/${id}`, { method: "DELETE" });
      toast("Calificación eliminada");
      load();
    } catch (e) {
      toast(e.message, "err");
    }
  };

  if (!data) return <p className="muted">Cargando...</p>;

  return (
    <>
      <h1 className="page-title">Calificaciones</h1>
      <div className="kpis">
        <div className="kpi good"><small>Promedio</small><strong>{data.count ? data.avg.toFixed(1) : "–"} ★</strong><span>de 5 estrellas</span></div>
        <div className="kpi"><small>Calificaciones</small><strong>{data.count}</strong><span>recibidas</span></div>
        <div className="kpi"><small>5 estrellas</small><strong>{data.dist[4]}</strong><span>excelentes</span></div>
        <div className="kpi warn"><small>1–2 estrellas</small><strong>{data.dist[0] + data.dist[1]}</strong><span>a revisar</span></div>
      </div>

      {data.items.length === 0 ? (
        <div className="panel empty"><p className="muted">Aún nadie ha calificado. Lo verás aquí cuando alguien use el formulario del inicio.</p></div>
      ) : (
        <div className="orders">
          {data.items.map((r) => (
            <div key={r.id} className="panel order">
              <div className="order-head">
                <div><b>{r.name}</b><small className="muted">{dateEs(r.date)}</small></div>
                <Stars n={r.rating} size={18} />
              </div>
              <div><button className="btn btn-danger sm" onClick={() => remove(r.id)}>Eliminar</button></div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
