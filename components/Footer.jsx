import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo">
            SOLE<span>HOUSE</span>
          </div>
          <p className="muted" style={{ marginTop: 12, maxWidth: 300 }}>
            Tienda de zapatillas originales: Jordan, Air Force One, running y más. Proyecto de demostración.
          </p>
        </div>
        <div>
          <h4>Comprar</h4>
          <Link href="/tienda?cat=jordan">Jordan</Link>
          <Link href="/tienda?cat=air-force">Air Force One</Link>
          <Link href="/tienda?cat=running">Running</Link>
          <Link href="/tienda?cat=urbanos">Jóvenes 18+</Link>
          <Link href="/tienda?cat=ninos">Niños</Link>
        </div>
        <div>
          <h4>Ayuda</h4>
          <Link href="/carrito">Mi carrito</Link>
          <a href="#">Guía de tallas</a>
          <a href="#">Cambios y devoluciones</a>
          <a href="#">Envíos</a>
        </div>
        <div>
          <h4>Contacto</h4>
          <span>hola@solehouse.demo</span>
          <span>+591 700 00000</span>
          <span>Sucre, Bolivia</span>
          <Link href="/admin" className="admin-link">Acceso administrador</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} SoleHouse. Sitio de demostración: no se procesan pagos reales.</span>
      </div>
    </footer>
  );
}
