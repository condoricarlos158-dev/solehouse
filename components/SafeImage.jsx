"use client";

import Image from "next/image";
import { useState } from "react";

// Imagen con respaldo: si la URL falla, muestra un icono de zapatilla en vez de un cuadro roto.
export default function SafeImage({ src, alt, sizes, priority = false, className = "" }) {
  const [err, setErr] = useState(false);

  if (err || !src) {
    return (
      <div className="img-fallback" role="img" aria-label={alt}>
        <svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 44c0-6 3-9 8-10l10-3 6-9 8 5 10 3c6 2 14 4 14 14v4H4z" />
          <path d="M4 50h56" />
          <path d="M24 34l4 3M31 31l4 3" />
        </svg>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes || "(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"}
      priority={priority}
      className={className}
      onError={() => setErr(true)}
    />
  );
}
