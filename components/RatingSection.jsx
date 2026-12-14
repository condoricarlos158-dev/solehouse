"use client";

import { useCallback, useEffect, useState } from "react";
import { useStore } from "./StoreContext";
import Reveal from "./Reveal";
import { dateEs } from "@/lib/format";

const LABELS = ["", "Muy mala", "Mala", "Regular", "Buena", "Excelente"];

export const Stars = ({ n, size = 18 }) => (
  <span className="stars-row" style={{ fontSize: size }} aria-label={`${n} de 5 estrellas`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <i key={i} className={i <= Math.round(n) ? "on" : ""}>★</i>
    ))}
  </span>
);

// Califica la página: solo nombre + estrellas (1 a 5). Se guarda en data/reviews.json.
export default function RatingSection() {
  const { api } = useStore();
  const [data, setData] = useState(null);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [website, setWebsite] = useState(""); // campo trampa anti-bots
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await api("/api/reviews"));
    } catch {}
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Escribe tu nombre.");
    if (!rating) return setError("Elige de 1 a 5 estrellas.");
    setBusy(true);
    try {
      await api("/api/reviews", { method: "POST", body: JSON.stringify({ name, rating, website }) });
      setDone({ name: name.trim(), rating });
      setName("");
      setRating(0);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const shown = hover || rating;
  const total = data?.count || 0;

  return (
    <section className="section" id="calificar">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">Tu opinión cuenta</span>
            <h2>Califica nuestra página</h2>
          </div>
        </Reveal>

        <Reveal className="rate-grid">
          <div className="rate-summary">
            <div className="rate-avg">{total ? data.avg.toFixed(1) : "–"}</div>
            <Stars n={data?.avg || 0} size={22} />
            <p className="muted">{total ? `${total} ${total === 1 ? "calificación" : "calificaciones"}` : "Sé el primero en calificar"}</p>
            <div className="rate-bars">
              {[5, 4, 3, 2, 1].map((s) => (
                <div key={s} className="rate-bar">
                  <span>{s}★</span>
                  <div><i style={{ width: total ? `${(data.dist[s - 1] / total) * 100}%` : 0 }} /></div>
                  <b>{data?.dist[s - 1] || 0}</b>
                </div>
              ))}
            </div>
          </div>

          {done ? (
            <div className="rate-form rate-thanks">
              <div className="check-circle">✓</div>
              <h3>¡Gracias, {done.name}!</h3>
              <p className="muted">Tu calificación de {done.rating} {done.rating === 1 ? "estrella" : "estrellas"} fue guardada.</p>
              <button className="btn btn-ghost" onClick={() => setDone(null)}>Calificar otra vez</button>
            </div>
          ) : (
            <form className="rate-form" onSubmit={submit}>
              <h3>¿Qué te pareció la página?</h3>

              <label className="field">
                <span>Tu nombre</span>
                <input className="input" required minLength={2} maxLength={40} placeholder="Ej: Carlos" value={name} onChange={(e) => setName(e.target.value)} />
              </label>

              <div className="field">
                <span>Tu calificación</span>
                <div className="star-input" role="radiogroup" aria-label="Calificación de 1 a 5 estrellas" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      type="button"
                      role="radio"
                      aria-checked={rating === i}
                      aria-label={`${i} ${i === 1 ? "estrella" : "estrellas"}`}
                      className={i <= shown ? "on" : ""}
                      onMouseEnter={() => setHover(i)}
                      onClick={() => setRating(i)}
                    >
                      ★
                    </button>
                  ))}
                  <small className="muted">{LABELS[shown] || "Toca una estrella"}</small>
                </div>
              </div>

              {/* Campo trampa: oculto para personas */}
              <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} />

              {error && <div className="form-error">{error}</div>}
              <button className="btn btn-primary btn-lg btn-block" disabled={busy}>
                {busy ? "Enviando..." : "Enviar calificación"}
              </button>
            </form>
          )}
        </Reveal>

        {data?.items?.length > 0 && (
          <div className="review-list">
            {data.items.slice(0, 6).map((r) => (
              <div key={r.id} className="review">
                <div className="review-top">
                  <span className="avatar">{r.name[0]?.toUpperCase()}</span>
                  <div>
                    <b>{r.name}</b>
                    <small className="muted">{dateEs(r.date)}</small>
                  </div>
                  <Stars n={r.rating} size={15} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
