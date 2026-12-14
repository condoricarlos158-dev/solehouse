import Link from "next/link";
import { CATEGORIES, PRODUCTS, img } from "@/data/products";
import ProductRail from "@/components/ProductRail";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import Countdown from "@/components/Countdown";
import SafeImage from "@/components/SafeImage";
import RatingSection from "@/components/RatingSection";

const MARQUEE = ["ORIGINALES 100%", "ENVÍO A TODO EL PAÍS", "CAMBIOS EN 30 DÍAS", "JORDAN", "AIR FORCE ONE", "RUNNING", "NUEVOS INGRESOS CADA SEMANA"];

const FEATURES = [
  { t: "Originales garantizados", d: "Cada par viene sellado, con caja y etiqueta de autenticidad.", i: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM8.5 12l2.5 2.5L16 9.5" },
  { t: "Envíos rápidos", d: "Despachamos en 24 h. Gratis desde Bs 1.500 de compra.", i: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" },
  { t: "Cambios sin drama", d: "¿No te quedó la talla? Cámbialo en 30 días sin preguntas.", i: "M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5" },
  { t: "Atención personalizada", d: "Te asesoramos por WhatsApp para elegir tu talla ideal.", i: "M4 5h16v11H9l-5 4V5z" },
];

const QUOTES = [
  { n: "Camila R.", c: "La Paz", t: "Pedí unas Jordan 1 y llegaron perfectas, en caja y con todo. La web es rapidísima y el cambio de talla fue facilísimo." },
  { n: "Diego M.", c: "Santa Cruz", t: "Compré unas Pegasus para mis entrenamientos. Muy buena amortiguación y el envío llegó en dos días." },
  { n: "Valeria S.", c: "Sucre", t: "Las zapatillas de mi hijo salieron baratas y de buena calidad. Ya es la tercera vez que compro aquí." },
];

const FAQ = [
  { q: "¿Los tenis son originales?", a: "Sí. Trabajamos solo con proveedores autorizados y cada par incluye caja y etiquetas originales." },
  { q: "¿Cómo elijo mi talla?", a: "Mide tu pie en centímetros y compara con la tabla de la ficha del producto. Si dudas, escríbenos y te ayudamos." },
  { q: "¿Cuánto demora el envío?", a: "En ciudades principales de 1 a 3 días hábiles. Al resto del país de 3 a 6 días." },
  { q: "¿Puedo cambiar mi pedido?", a: "Sí, tienes 30 días para cambiar por otra talla o modelo, con el par sin uso y en su caja." },
];

const GALLERY = [
  "photo-1542291026-7eec264c27ff", "photo-1600185365926-3a2ce3cdb9eb", "photo-1608231387042-66d1773070a5",
  "photo-1491553895911-0055eca6402d", "photo-1552346154-21d32810aba3", "photo-1595950653106-6c9ebd614d3a",
];

export default function Home() {
  const total = PRODUCTS.length;

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow pulse">Colección {new Date().getFullYear()}</span>
            <h1>
              Pisa fuerte.
              <br />
              <em>Llega lejos.</em>
            </h1>
            <p className="hero-sub">
              Más de {total} modelos de Jordan, Air Force One, running y calle. Originales, con envío a todo el país y cambios en 30 días.
            </p>
            <div className="hero-cta">
              <Link href="/tienda" className="btn btn-primary btn-lg">Comprar ahora</Link>
              <Link href="/tienda?cat=ofertas" className="btn btn-ghost btn-lg">Ver ofertas</Link>
            </div>
            <div className="hero-stats">
              <div><strong><CountUp to={total} suffix="+" /></strong><span>Modelos</span></div>
              <div><strong><CountUp to={12} suffix="k" /></strong><span>Clientes felices</span></div>
              <div><strong><CountUp to={4.9} decimals={1} /></strong><span>Valoración</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="blob" />
            <div className="hero-shoe">
              <SafeImage src={img("photo-1542291026-7eec264c27ff", 1400)} alt="Tenis destacado" sizes="(max-width: 900px) 90vw, 600px" priority />
            </div>
            <div className="float-card f1">
              <small>Más vendido</small>
              <b>Air Jordan 1 High</b>
              <span>Bs 1.450</span>
            </div>
            <div className="float-card f2">
              <b>★ 4.9</b>
              <small>+380 reseñas</small>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE].map((t, i) => (
            <span key={i}>{t} <i>✦</i></span>
          ))}
        </div>
      </div>

      {/* COLECCIONES */}
      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Explora</span>
              <h2>Compra por colección</h2>
            </div>
          </Reveal>
          <div className="collections">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.slug} delay={i * 70} className={`col-wrap ${i === 0 ? "big" : ""}`}>
                <Link href={`/tienda?cat=${c.slug}`} className="col-card">
                  <SafeImage src={c.cover} alt={c.name} sizes="(max-width: 800px) 100vw, 40vw" />
                  <div className="col-overlay" />
                  <div className="col-text">
                    <small>{c.tagline}</small>
                    <h3>{c.name}</h3>
                    <span>Ver colección →</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ProductRail mode="nuevo" eyebrow="Recién llegados" title="Lo nuevo" link="/tienda" limit={4} />

      {/* BANNER JORDAN */}
      <section className="section">
        <div className="container">
          <Reveal className="promo">
            <div className="promo-text">
              <span className="eyebrow dark">Legado Jordan</span>
              <h2>Del 85 hasta hoy.<br />Cada par cuenta una historia.</h2>
              <p>Retros, lows y mids. Las siluetas que cambiaron la cultura de las zapatillas, en tu talla.</p>
              <Link href="/tienda?cat=jordan" className="btn btn-dark btn-lg">Ver Jordan</Link>
            </div>
            <div className="promo-img">
              <SafeImage src={img("photo-1600185365926-3a2ce3cdb9eb", 1400)} alt="Air Jordan" sizes="(max-width: 900px) 100vw, 50vw" />
            </div>
          </Reveal>
        </div>
      </section>

      <ProductRail mode="jordan" eyebrow="Colección" title="Jordan" link="/tienda?cat=jordan" limit={4} />
      <ProductRail mode="air-force" eyebrow="Clásicos" title="Air Force One" link="/tienda?cat=air-force" limit={4} />

      {/* OFERTAS */}
      <section className="section deals">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Solo por hoy</span>
              <h2>Ofertas que se acaban</h2>
            </div>
            <Countdown />
          </Reveal>
        </div>
      </section>
      <div className="deals-grid">
        <ProductRail mode="ofertas" title="Descuentos activos" link="/tienda?cat=ofertas" limit={4} />
      </div>

      <ProductRail mode="running" eyebrow="Para trotar" title="Running" link="/tienda?cat=running" limit={4} />
      <ProductRail mode="urbanos" eyebrow="Street style" title="Jóvenes 18+" link="/tienda?cat=urbanos" limit={4} />
      <ProductRail mode="ninos" eyebrow="Para los peques" title="Niños" link="/tienda?cat=ninos" limit={4} />

      {/* POR QUE NOSOTROS */}
      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Por qué SoleHouse</span>
              <h2>Compra con confianza</h2>
            </div>
          </Reveal>
          <div className="features">
            {FEATURES.map((f, i) => (
              <Reveal key={f.t} delay={i * 80} className="feature">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={f.i} />
                </svg>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIOS */}
      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Opiniones</span>
              <h2>Lo que dicen nuestros clientes</h2>
            </div>
          </Reveal>
          <div className="quotes">
            {QUOTES.map((q, i) => (
              <Reveal key={q.n} delay={i * 90} className="quote">
                <div className="stars">★★★★★</div>
                <p>“{q.t}”</p>
                <div className="who">
                  <span className="avatar">{q.n[0]}</span>
                  <div>
                    <b>{q.n}</b>
                    <small>{q.c}</small>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GALERIA */}
      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">@solehouse</span>
              <h2>Míralos en la calle</h2>
            </div>
          </Reveal>
          <div className="gallery-grid">
            {GALLERY.map((id, i) => (
              <Reveal key={id} delay={i * 60} className="g-item">
                <SafeImage src={img(id, 700)} alt="Tenis en la calle" sizes="(max-width: 800px) 50vw, 16vw" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CALIFICACIONES */}
      <RatingSection />

      {/* FAQ */}
      <section className="section">
        <div className="container narrow">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Ayuda</span>
              <h2>Preguntas frecuentes</h2>
            </div>
          </Reveal>
          <Reveal className="faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="section">
        <div className="container">
          <Reveal className="newsletter">
            <div>
              <h2>Entra primero a los lanzamientos</h2>
              <p>Suscríbete y usa el código <b>SOLE10</b> para llevarte 10% de descuento.</p>
            </div>
            <form className="nl-form" action="/tienda">
              <input type="email" placeholder="tu@correo.com" aria-label="Correo" required />
              <button className="btn btn-primary" type="submit">Suscribirme</button>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}
