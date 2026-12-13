import ProductView from "@/components/ProductView";
import { PRODUCTS } from "@/data/products";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = PRODUCTS.find((x) => x.slug === slug);
  return { title: p ? p.name : "Producto" };
}

export default async function ProductoPage({ params }) {
  const { slug } = await params;
  return <ProductView slug={slug} />;
}
