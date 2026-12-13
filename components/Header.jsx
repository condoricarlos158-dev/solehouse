"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "./StoreContext";

const NAV = [
  { href: "/tienda", label: "Todo" },
  { href: "/tienda?cat=jordan", label: "Jordan" },
  { href: "/tienda?cat=air-force", label: "Air Force One" },
  { href: "/tienda?cat=running", label: "Running" },
  { href: "/tienda?cat=urbanos", label: "Jóvenes 18+" },
  { href: "/tienda?cat=ninos", label: "Niños" },
  { href: "/tienda?cat=ofertas", label: "Ofertas", hot: true },
];

export default function Header() {
  const { count, openDrawer } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");

  const submit = (e) => {
    e.preventDefault();
    setMenu(false);
    router.push(`/tienda?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <>
      <div className="topbar">
        <span>🚚 Envío gratis en compras desde Bs 1.500</span>
        <span className="hide-sm">·</span>
        <span className="hide-sm">Usa el código <b>SOLE10</b> y llévate 10% OFF</span>
      </div>

      <header className="header">
        <div className="container header-inner">
          <button className="icon-btn burger" aria-label="Menú" onClick={() => setMenu((m) => !m)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d={menu ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
            </svg>
          </button>

          <Link href="/" className="logo" onClick={() => setMenu(false)}>
            SOLE<span>HOUSE</span>
          </Link>

          <nav className={`nav ${menu ? "open" : ""}`}>
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`${n.hot ? "hot" : ""} ${pathname === "/tienda" && n.href === "/tienda" ? "active" : ""}`}
                onClick={() => setMenu(false)}
              >
                {n.label}
              </Link>
            ))}
            <form className="search mobile-only" onSubmit={submit}>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar tenis..." />
            </form>
          </nav>

          <div className="header-actions">
            <form className="search desktop-only" onSubmit={submit}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar tenis..." />
            </form>
            <button className="icon-btn cart-btn" aria-label="Abrir carrito" onClick={openDrawer}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 7h12l-1 13H7L6 7z" />
                <path d="M9 7a3 3 0 016 0" />
              </svg>
              {count > 0 && <span className="cart-count">{count}</span>}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
