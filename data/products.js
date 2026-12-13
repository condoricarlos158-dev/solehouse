import { slugify } from "@/lib/format";

// IDs de fotos de Unsplash. Para usar otras fotos, reemplaza el ID o pega
// la URL completa en el campo "images" de cada producto (o desde el panel admin).
const IMG = [
  "photo-1542291026-7eec264c27ff",
  "photo-1549298916-b41d501d3772",
  "photo-1600185365926-3a2ce3cdb9eb",
  "photo-1595950653106-6c9ebd614d3a",
  "photo-1460353581641-37baddab0fa2",
  "photo-1491553895911-0055eca6402d",
  "photo-1606107557195-0e29a4b5b4aa",
  "photo-1608231387042-66d1773070a5",
  "photo-1552346154-21d32810aba3",
  "photo-1514989940723-e8e51635b782",
  "photo-1543508282-6319a3e2621f",
  "photo-1525966222134-fcfa99b8ae77",
  "photo-1560769629-975ec94e6a86",
  "photo-1539185441755-769473a23570",
  "photo-1597045566677-8cf032ed6634",
  "photo-1582588678413-dbf45f4823e9",
];

export const img = (id, w = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const CATEGORIES = [
  {
    slug: "jordan",
    name: "Jordan",
    tagline: "El legado que no se detiene",
    desc: "Siluetas icónicas de la cancha a la calle. Retros, lows y mids para coleccionistas.",
    cover: img(IMG[2], 1200),
  },
  {
    slug: "air-force",
    name: "Air Force One",
    tagline: "Blancos, limpios, eternos",
    desc: "La zapatilla más vendida de la historia en todos sus colores y cortes.",
    cover: img(IMG[7], 1200),
  },
  {
    slug: "running",
    name: "Running",
    tagline: "Para trotar y romper marcas",
    desc: "Amortiguación, retorno de energía y peso pluma para cada kilómetro.",
    cover: img(IMG[5], 1200),
  },
  {
    slug: "urbanos",
    name: "Jóvenes 18+",
    tagline: "Street style sin reglas",
    desc: "Dunks, Samba, Air Max y más. Lo que se ve en la calle, en tu talla.",
    cover: img(IMG[0], 1200),
  },
  {
    slug: "ninos",
    name: "Niños",
    tagline: "Comodidad para correr todo el día",
    desc: "Tallas 28 a 35, livianos, resistentes y con cierres fáciles.",
    cover: img(IMG[8], 1200),
  },
  {
    slug: "ofertas",
    name: "Ofertas",
    tagline: "Precios que duran poco",
    desc: "Modelos seleccionados con descuento. Hasta agotar stock.",
    cover: img(IMG[10], 1200),
  },
];

const ADULT = [38, 39, 40, 41, 42, 43, 44, 45, 46];
const KIDS = [28, 29, 30, 31, 32, 33, 34, 35];

const COLORS = [
  { name: "Negro", hex: "#111111" },
  { name: "Blanco", hex: "#f5f5f5" },
  { name: "Rojo", hex: "#d62828" },
  { name: "Azul", hex: "#1d4ed8" },
  { name: "Gris", hex: "#6b7280" },
  { name: "Verde", hex: "#16a34a" },
  { name: "Naranja", hex: "#f97316" },
  { name: "Crema", hex: "#e7dcc3" },
];

const DESCS = {
  jordan:
    "Silueta heredada de la cancha, con cuero premium, entresuela con cámara de aire y suela de agarre total. Una pieza de colección para usar todos los días.",
  "air-force":
    "Cuero suave, costuras reforzadas y la amortiguación Air que lo hizo famoso. Combina con todo y se ve mejor con el uso.",
  running:
    "Espuma de alto retorno, malla transpirable y suela con tracción para asfalto. Pensado para entrenar, trotar y competir sin molestias.",
  urbanos:
    "Diseño de calle con materiales resistentes, plantilla cómoda y perfil limpio. Una zapatilla que se nota sin esforzarse.",
  ninos:
    "Ligeras, flexibles y fáciles de poner. Suela antideslizante y materiales resistentes para el ritmo de los más chicos.",
};

// [nombre, marca, categoria, precio, precioAnterior, etiqueta]
const ROWS = [
  // Jordan
  ["Air Jordan 1 High Chicago", "Jordan", "jordan", 1450, null, "Más vendido"],
  ["Air Jordan 1 Low Panda", "Jordan", "jordan", 1150, null, "Nuevo"],
  ["Air Jordan 3 White Cement", "Jordan", "jordan", 1650, 1900, null],
  ["Air Jordan 4 Military Blue", "Jordan", "jordan", 1790, null, "Nuevo"],
  ["Air Jordan 5 Fire Red", "Jordan", "jordan", 1590, null, null],
  ["Air Jordan 11 Concord", "Jordan", "jordan", 2100, null, "Edición limitada"],
  ["Air Jordan 6 Infrared", "Jordan", "jordan", 1680, 1850, null],
  ["Jordan Luka 2", "Jordan", "jordan", 1380, null, "Nuevo"],
  // Air Force One
  ["Air Force 1 07 White", "Nike", "air-force", 990, null, "Más vendido"],
  ["Air Force 1 Black Mono", "Nike", "air-force", 1050, null, null],
  ["Air Force 1 Shadow", "Nike", "air-force", 1090, 1250, null],
  ["Air Force 1 Low Triple Red", "Nike", "air-force", 1020, null, "Nuevo"],
  ["Air Force 1 High Sail", "Nike", "air-force", 1150, null, null],
  ["Air Force 1 Utility", "Nike", "air-force", 1190, null, null],
  // Running
  ["Nike Pegasus 41", "Nike", "running", 1190, null, "Más vendido"],
  ["Nike Invincible 3", "Nike", "running", 1590, null, null],
  ["Nike Vomero 17", "Nike", "running", 1290, null, "Nuevo"],
  ["Nike Zoom Fly 6", "Nike", "running", 1750, null, null],
  ["Nike Structure 25", "Nike", "running", 1250, 1450, null],
  ["Adidas Ultraboost Light", "Adidas", "running", 1790, null, null],
  ["Asics Gel-Kayano 31", "Asics", "running", 1690, null, null],
  ["New Balance Fresh Foam 1080", "New Balance", "running", 1480, null, null],
  ["Puma Velocity Nitro 3", "Puma", "running", 1090, 1290, null],
  ["Nike Revolution 7", "Nike", "running", 650, null, null],
  // Jovenes 18+
  ["Nike Dunk Low Panda", "Nike", "urbanos", 1190, null, "Más vendido"],
  ["Nike Air Max 90", "Nike", "urbanos", 1450, null, null],
  ["Nike Air Max 97", "Nike", "urbanos", 1750, null, "Nuevo"],
  ["Adidas Samba OG", "Adidas", "urbanos", 990, null, "Nuevo"],
  ["Adidas Gazelle Indoor", "Adidas", "urbanos", 950, null, null],
  ["New Balance 550", "New Balance", "urbanos", 1290, null, null],
  ["New Balance 9060", "New Balance", "urbanos", 1590, null, "Nuevo"],
  ["Puma Suede Classic", "Puma", "urbanos", 790, 920, null],
  ["Converse Chuck 70", "Converse", "urbanos", 890, null, null],
  ["Vans Old Skool", "Vans", "urbanos", 690, null, null],
  // Ninos
  ["Air Force 1 LE Kids", "Nike", "ninos", 690, null, "Más vendido"],
  ["Jordan 1 Mid Kids", "Jordan", "ninos", 750, null, null],
  ["Nike Star Runner 4 Kids", "Nike", "ninos", 450, null, null],
  ["Nike Dunk Low Kids", "Nike", "ninos", 640, 740, null],
  ["Adidas Superstar Kids", "Adidas", "ninos", 580, null, "Nuevo"],
  ["Puma Anzarun Kids", "Puma", "ninos", 420, null, null],
  ["Nike Revolution 7 Kids", "Nike", "ninos", 390, null, null],
  ["New Balance 574 Kids", "New Balance", "ninos", 560, null, null],
];

export const PRODUCTS = ROWS.map(([name, brand, category, price, oldPrice, badge], i) => {
  const colorCount = 2 + (i % 3);
  const colors = Array.from({ length: colorCount }, (_, k) => COLORS[(i * 3 + k * 2) % COLORS.length]);
  return {
    id: `p${i + 1}`,
    slug: slugify(name),
    name,
    brand,
    category,
    price,
    oldPrice,
    badge: badge || (oldPrice ? "Oferta" : null),
    colors,
    sizes: category === "ninos" ? KIDS : ADULT,
    stock: i % 11 === 0 && i > 0 ? 0 : 3 + ((i * 5) % 22),
    images: [img(IMG[i % IMG.length]), img(IMG[(i + 5) % IMG.length])],
    description: DESCS[category],
    rating: Math.round((4.2 + ((i * 7) % 8) / 10) * 10) / 10,
    reviews: 20 + ((i * 37) % 380),
    featured: i % 4 === 0,
    active: true,
  };
});
