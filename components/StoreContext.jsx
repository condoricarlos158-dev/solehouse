"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCTS as BASE } from "@/data/products";
import { FREE_SHIPPING, SHIPPING_FEE, COUPONS, priceOrder } from "@/lib/shop";

export { FREE_SHIPPING, SHIPPING_FEE, COUPONS };

const Ctx = createContext(null);

// Solo el carrito y el cupón viven en el navegador. Productos y pedidos viven en la API (JSON).
const LS = { cart: "sh_cart_v2", coupon: "sh_coupon_v2" };

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export const lineKey = (l) => `${l.id}|${l.size}|${l.color}`;

async function api(url, options) {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Ocurrió un error. Intenta de nuevo.");
  return data;
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(BASE);
  const [cart, setCart] = useState([]);
  const [coupon, setCoupon] = useState("");
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = "ok") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const refresh = useCallback(async () => {
    try {
      setProducts(await api("/api/products?all=1"));
    } catch {}
  }, []);

  useEffect(() => {
    setCart(read(LS.cart, []));
    setCoupon(read(LS.coupon, ""));
    refresh().finally(() => setReady(true));
  }, [refresh]);

  useEffect(() => { if (ready) write(LS.cart, cart); }, [cart, ready]);
  useEffect(() => { if (ready) write(LS.coupon, coupon); }, [coupon, ready]);

  const visibleProducts = useMemo(() => products.filter((p) => p.active !== false), [products]);

  /* ---------- Carrito ---------- */
  const addToCart = useCallback(
    (product, { size, color, qty = 1 }) => {
      setCart((prev) => {
        const next = { id: product.id, size, color, qty };
        const key = lineKey(next);
        const found = prev.find((l) => lineKey(l) === key);
        if (found) {
          return prev.map((l) =>
            lineKey(l) === key ? { ...l, qty: Math.min(product.stock, l.qty + qty) } : l
          );
        }
        return [...prev, { ...next, qty: Math.min(product.stock, qty) }];
      });
      toast(`${product.name} agregado al carrito`);
    },
    [toast]
  );

  const setQty = useCallback(
    (key, qty) =>
      setCart((prev) =>
        prev.map((l) => {
          if (lineKey(l) !== key) return l;
          const p = products.find((x) => x.id === l.id);
          return { ...l, qty: Math.max(1, Math.min(qty, p ? p.stock : qty)) };
        })
      ),
    [products]
  );

  const removeLine = useCallback((key) => setCart((prev) => prev.filter((l) => lineKey(l) !== key)), []);

  const lines = useMemo(
    () =>
      cart
        .map((l) => {
          const product = products.find((p) => p.id === l.id);
          return product ? { ...l, key: lineKey(l), product } : null;
        })
        .filter(Boolean),
    [cart, products]
  );

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const { subtotal, discount, shipping, total } = priceOrder(
    lines.map((l) => ({ price: l.product.price, qty: l.qty })),
    coupon
  );

  const removeCoupon = useCallback(() => setCoupon(""), []);

  const applyCoupon = useCallback(
    (code) => {
      const c = String(code || "").trim().toUpperCase();
      if (COUPONS[c]) {
        setCoupon(c);
        toast(`Cupón ${c} aplicado`);
        return true;
      }
      toast("Cupón no válido", "err");
      return false;
    },
    [toast]
  );

  /* ---------- Pedido (lo valida y guarda el servidor) ---------- */
  const placeOrder = useCallback(
    async (customer, payment) => {
      const order = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customer,
          payment,
          coupon,
          items: lines.map((l) => ({ id: l.id, size: l.size, color: l.color, qty: l.qty })),
        }),
      });
      setCart([]);
      setCoupon("");
      refresh();
      return order;
    },
    [lines, coupon, refresh]
  );

  /* ---------- Administrador ---------- */
  const saveProduct = useCallback(
    async (p) => {
      try {
        const saved = p.id
          ? await api(`/api/products/${p.id}`, { method: "PUT", body: JSON.stringify(p) })
          : await api("/api/products", { method: "POST", body: JSON.stringify(p) });
        setProducts((prev) =>
          prev.some((x) => x.id === saved.id) ? prev.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...prev]
        );
        toast("Producto guardado");
        return saved;
      } catch (e) {
        toast(e.message, "err");
        throw e;
      }
    },
    [toast]
  );

  const deleteProduct = useCallback(
    async (id) => {
      try {
        await api(`/api/products/${id}`, { method: "DELETE" });
        setProducts((prev) => prev.filter((p) => p.id !== id));
        toast("Producto eliminado");
      } catch (e) {
        toast(e.message, "err");
      }
    },
    [toast]
  );

  const resetProducts = useCallback(async () => {
    try {
      setProducts(await api("/api/products/reset", { method: "POST" }));
      toast("Catálogo restablecido");
    } catch (e) {
      toast(e.message, "err");
    }
  }, [toast]);

  const value = {
    ready, products, visibleProducts, refresh,
    cart: lines, count, subtotal, discount, shipping, total, coupon,
    addToCart, setQty, removeLine, applyCoupon, removeCoupon, placeOrder,
    saveProduct, deleteProduct, resetProducts,
    drawer, openDrawer: () => setDrawer(true), closeDrawer: () => setDrawer(false),
    toast, api,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span className="toast-dot" />
            {t.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);
