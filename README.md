# SoleHouse — Tienda de tenis con Next.js

Tienda de zapatillas de demostración hecha con **Next.js 15 (App Router) + React 19**. Sin HTML suelto: todo son componentes de Next.

## Qué incluye

- Inicio largo y animado: hero, colecciones, ofertas con cuenta regresiva, testimonios, galería, FAQ.
- Tienda con filtros (categoría, marca, talla, precio, stock) y orden.
- Ficha de producto: fotos, colores, tallas, cantidad, comprar ahora.
- Carrito lateral + página de carrito con campo "Añadir cupón" (código `SOLE10` = 10% de descuento) y envío gratis desde Bs 1.500.
- Checkout de demostración (no cobra nada, no pide datos de tarjeta).
- Panel de administrador (`/admin`) con correo y contraseña: **dashboard con gráficos**, productos (precio, stock, agotados, visible/oculto, crear, editar, eliminar), pedidos con estados y **cuentas de administrador** (crear otros admins, cambiar contraseña).
- **Base de datos en archivos JSON** (`data/products.json`, `data/orders.json`, `data/admins.json`) con API propia en `app/api`.
- **Calificación de la página**: cualquier visitante escribe su nombre, elige de 1 a 5 estrellas y se guarda. El admin las ve y las modera en *Calificaciones*.
- Diseño adaptable a celular, tablet, laptop y PC.
- Más de 40 productos en 6 colecciones: Jordan, Air Force One, Running, Jóvenes 18+, Niños y Ofertas.

## Requisitos

- Node.js 18.18 o superior (recomendado 20 o 22) → https://nodejs.org
- Git → https://git-scm.com

## Instalar y correr

```bash
npm install
cp .env.example .env.local     # en Windows: copy .env.example .env.local
npm run dev
```

Abre http://localhost:3000

## Administrador

Entra a http://localhost:3000/admin/login

En desarrollo, si no creas `.env.local`, funciona con:

- Correo: `admin@solehouse.com`
- Contraseña: `admin123`

En producción (Vercel) **debes** definir `ADMIN_EMAIL`, `ADMIN_PASSWORD` y `AUTH_SECRET`.

## Base de datos JSON

| Archivo | Contenido | ¿Se sube a GitHub? |
|---|---|---|
| `data/products.json` | Catálogo | Sí |
| `data/orders.json` | Pedidos de clientes | No (`.gitignore`) |
| `data/admins.json` | Admins extra (contraseñas con hash) | No (`.gitignore`) |
| `data/reviews.json` | Calificaciones de la página | No (`.gitignore`) |

Se crean solos al abrir la tienda. Si borras `products.json` se regenera con el catálogo original.

**Importante sobre Vercel:** el disco de Vercel es de solo lectura (solo `/tmp`, que es temporal). Allí la tienda funciona y el panel también, pero los cambios y pedidos **no son permanentes** (se pierden al reiniciarse el servidor). Para algo permanente se necesita una base de datos real (Supabase, Neon, Vercel Postgres/Blob). En tu computadora los JSON sí guardan todo.

## Cuentas de administrador

- La cuenta principal usa `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- Desde `/admin` → *Mi cuenta* puedes crear más administradores y cambiar tu contraseña.

## Cambiar productos e imágenes

Edita `data/products.js` (catálogo base) o usa el panel `/admin`.
Las fotos son URLs de Unsplash: puedes pegar cualquier URL `https://images.unsplash.com/...`.
Si añades otro dominio de imágenes, agrégalo en `next.config.mjs` → `remotePatterns`.

## Estructura

```
app/
  (shop)/            páginas públicas (inicio, tienda, producto, carrito, checkout)
  admin/             login y panel de administrador
  api/login|logout   autenticación del admin
components/          Header, Footer, ProductCard, CartDrawer, StoreContext, admin/*
data/products.js     catálogo
lib/                 formato y autenticación
middleware.js        protege /admin
```
