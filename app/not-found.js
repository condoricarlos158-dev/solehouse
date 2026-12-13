import Link from "next/link";

export default function NotFound() {
  return (
    <div className="center-screen">
      <h1 className="big-num">404</h1>
      <p className="muted">Esta página no existe o se la llevaron en una caja.</p>
      <Link href="/" className="btn btn-primary" style={{ marginTop: 20 }}>
        Volver al inicio
      </Link>
    </div>
  );
}
