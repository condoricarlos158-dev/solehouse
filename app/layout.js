import "./globals.css";
import { StoreProvider } from "@/components/StoreContext";

export const metadata = {
  title: { default: "SoleHouse — Tenis originales", template: "%s · SoleHouse" },
  description: "Jordan, Air Force One, running, jóvenes y niños. Tienda de zapatillas de demostración hecha con Next.js.",
};

export const viewport = { themeColor: "#0b0b0d" };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
