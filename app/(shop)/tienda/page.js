import { Suspense } from "react";
import Shop from "@/components/Shop";

export const metadata = { title: "Tienda" };

export default function TiendaPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "120px 0" }}>Cargando...</div>}>
      <Shop />
    </Suspense>
  );
}
