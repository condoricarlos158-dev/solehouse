/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Las fotos de los tenis vienen por URL (Unsplash), no hay que descargarlas.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  // Incluye la "base de datos" JSON en el despliegue de Vercel
  outputFileTracingIncludes: {
    "/api/**/*": ["./data/**/*.json"],
  },
};

export default nextConfig;
