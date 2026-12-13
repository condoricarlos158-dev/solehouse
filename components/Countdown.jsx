"use client";

import { useEffect, useState } from "react";

// Cuenta regresiva hasta la medianoche de hoy (efecto de urgencia para la seccion Ofertas).
export default function Countdown() {
  const [left, setLeft] = useState(null);

  useEffect(() => {
    const tick = () => {
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      setLeft(Math.max(0, end.getTime() - Date.now()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n) => String(n).padStart(2, "0");
  const s = left === null ? 0 : Math.floor(left / 1000);
  const parts = [
    ["h", pad(Math.floor(s / 3600))],
    ["min", pad(Math.floor((s % 3600) / 60))],
    ["seg", pad(s % 60)],
  ];

  return (
    <div className="countdown" aria-label="Tiempo restante de las ofertas">
      {parts.map(([label, v]) => (
        <div key={label} className="cd-box">
          <strong>{left === null ? "--" : v}</strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}
