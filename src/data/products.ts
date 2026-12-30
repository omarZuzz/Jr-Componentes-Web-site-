export type Marca = 'RAD' | 'TorsionX' | 'Milwaukee' | 'Gedore' | 'Durapac' | '[MARCA 6]';
export type Categoria = 'bateria' | 'hidraulico' | 'bombas';

// Tecnologia y grupo para el finder de arriendo. Si se cambian estos
// literales hay que reflejarlos en la migracion 0001 (columnas technology
// y product_group) y en los filtros de /arriendo.
export type Technology = 'bateria' | 'neumatico' | 'electrico' | 'hidraulico' | 'cilindro';
export type ProductGroup = 'torque' | 'levante';

// Modalidad del producto: en que vistas aparece. Es independiente de la
// modalidad del cotizador (compra / arriendo / servicio).
export type ProductMode = 'venta' | 'arriendo';

export type ProductPhoto = { src: string | null; alt: string };

// Especificaciones extendidas que aparecen en la pestaña ESPECIFICACIONES
// del ProductView. Todas opcionales: lo que falte se muestra como
// "[POR DEFINIR]" en la UI.
export type ProductSpecs = {
  accionamiento?: string;
  certificacionSeguridad?: string;
  calibracion?: string;
  dimensiones?: string;
  consumoAire?: string;
  carrera?: string;
  presionTrabajo?: string;
  peso?: string;
};

// Par clave-valor para la "ficha rapida" del ProductView (reemplaza las
// filas de torque min/max/drive/precision cuando el producto no es de
// torque; p. ej. un cilindro hidraulico).
export type KeySpec = { label: string; value: string };

// Chips (etiquetas) bajo el titulo del ProductView. "red" las pinta en rojo.
export type ProductChip = { label: string; red?: boolean };

export type Product = {
  id: string;
  nombre: string;
  modelo: string;
  descripcion: string;
  categorias: Categoria[];
  marca: Marca;
  torqueMinNm: number;
  torqueMaxNm: number;
  driveSize: string;
  rpm: string;
  precision: string; // ej. "±3.0%"
  pesoKg: number;
  imagen: string;
  disponibleArriendo: boolean;
  // Campos nuevos para la vista /arriendo y el banner destacado.
  // Nullable -> aparece como [POR DEFINIR] en la UI; false / [] son
  // valores validos.
  technology: Technology;
  group: ProductGroup;
  capacityTons: number | null;
  hasTorqueUnits: boolean;
  modes: ProductMode[];
  keySpecs: KeySpec[];
  chips: ProductChip[];
  featuredBanner: boolean;
  // Copy alterno para el FeaturedProductBanner. Si falta, el banner usa
  // Product.descripcion. Solo lo usa el banner del inicio.
  bannerCopy?: string | null;
  // Campos del ProductView (todos opcionales; los faltantes son [POR DEFINIR])
  photos?: ProductPhoto[];
  longDescription?: string;
  applications?: string[];
  includes?: string[];
  specs?: ProductSpecs;
  datasheetUrl?: string | null;
  calibrationCertUrl?: string | null;
};

export const CATEGORIA_LABEL: Record<Categoria, string> = {
  bateria: 'Torque a Batería',
  hidraulico: 'Torque Hidráulico',
  bombas: 'Bombas y Accesorios',
};

// Vistas por defecto para la galería (5). La primera usa la foto del
// catálogo; las demás quedan sin src hasta que se carguen las reales.
const DEFAULT_VIEWS = [
  'Vista principal',
  'Vista lateral',
  'Detalle del cabezal',
  'Equipo en faena',
  'Kit completo',
];

export function getProductPhotos(p: Product): ProductPhoto[] {
  // Solo devolvemos fotos reales (con src). Si el producto no tiene fotos
  // cargadas, mostramos un unico slot con la imagen principal — o, si tampoco
  // la hay, un slot vacio para que el visor muestre el placeholder.
  const customs = (p.photos ?? []).filter((ph) => !!ph.src);
  if (customs.length > 0) return customs;
  if (p.imagen) {
    return [{ src: p.imagen, alt: `${p.nombre} ${p.modelo} — ${DEFAULT_VIEWS[0]}` }];
  }
  return [{ src: null, alt: `${p.nombre} ${p.modelo} — ${DEFAULT_VIEWS[0]}` }];
}

export function getViewName(p: Product, index: number): string {
  const photos = getProductPhotos(p);
  const alt = photos[index]?.alt ?? '';
  const sep = alt.lastIndexOf('—');
  return sep >= 0 ? alt.slice(sep + 1).trim() : DEFAULT_VIEWS[index] ?? '';
}

// TODO: reemplazar con catálogo real. Los datos de B-RAD Xtreme 1500 / 2000-M
// vienen del prototipo aprobado; el resto son copias con torque y marcas
// variadas para que los filtros tengan material sobre el que trabajar.
export const PRODUCTS: Product[] = [
  {
    id: 'brad-xtreme-1500',
    nombre: 'B-RAD Xtreme',
    modelo: '1500 / 2000-M',
    descripcion:
      'Multiplicador neumático de ciclo continuo con certificación NFPA 70 NEC Clase I, División 2 para zonas clasificadas.',
    categorias: ['bateria'],
    marca: 'RAD',
    torqueMinNm: 700,
    torqueMaxNm: 4700,
    driveSize: '1"',
    rpm: '12.0 RPM',
    precision: '±3.0%',
    pesoKg: 6.1,
    imagen: '/assets/product.png',
    disponibleArriendo: true,
    // TODO confirmar con el cliente
    technology: 'bateria',
    group: 'torque',
    capacityTons: null,
    hasTorqueUnits: true,
    modes: ['venta', 'arriendo'],
    keySpecs: [],
    chips: [],
    featuredBanner: false,
  },
  {
    id: 'brad-select-5000',
    nombre: 'B-RAD Select', // TODO
    modelo: '5000-H',
    descripcion:
      'Pistola a batería de alto torque para apernado controlado en faena. Pantalla OLED con registro de ciclos.',
    categorias: ['bateria'],
    marca: 'RAD',
    torqueMinNm: 1000,
    torqueMaxNm: 6800,
    driveSize: '1"',
    rpm: '8.0 RPM',
    precision: '±4.0%',
    pesoKg: 7.4,
    imagen: '/assets/product.png',
    disponibleArriendo: true,
    // TODO confirmar con el cliente
    technology: 'bateria',
    group: 'torque',
    capacityTons: null,
    hasTorqueUnits: true,
    modes: ['venta', 'arriendo'],
    keySpecs: [],
    chips: [],
    featuredBanner: false,
  },
  {
    id: 'torsionx-rt-7500',
    nombre: 'TorsionX RT', // TODO
    modelo: '7500-A',
    descripcion:
      'Llave hidráulica cuadrada para bridas y pernos pesados. Incluye manguera de 10 m y acople rápido.',
    categorias: ['hidraulico'],
    marca: 'TorsionX',
    torqueMinNm: 1500,
    torqueMaxNm: 10000,
    driveSize: '1-1/2"',
    rpm: '—',
    precision: '±3.5%',
    pesoKg: 9.2,
    imagen: '/assets/product.png',
    disponibleArriendo: true,
    // TODO confirmar con el cliente
    technology: 'hidraulico',
    group: 'torque',
    capacityTons: null,
    hasTorqueUnits: true,
    modes: ['venta', 'arriendo'],
    keySpecs: [],
    chips: [],
    featuredBanner: false,
  },
  {
    id: 'torsionx-hpx-15',
    nombre: 'TorsionX HPX', // TODO
    modelo: '15-XL',
    descripcion:
      'Hidráulica de alto rango para pernos de molino. Diseñada para operación continua en planta concentradora.',
    categorias: ['hidraulico'],
    marca: 'TorsionX',
    torqueMinNm: 2700,
    torqueMaxNm: 15000,
    driveSize: '2-1/2"',
    rpm: '—',
    precision: '±3.0%',
    pesoKg: 15.8,
    imagen: '/assets/product.png',
    disponibleArriendo: false,
    // TODO confirmar con el cliente
    technology: 'hidraulico',
    group: 'torque',
    capacityTons: null,
    hasTorqueUnits: true,
    modes: ['venta'],
    keySpecs: [],
    chips: [],
    featuredBanner: false,
  },
  {
    id: 'milwaukee-m18-force',
    nombre: 'Milwaukee M18', // TODO
    modelo: 'FORCE-LOGIC',
    descripcion:
      'Pistola a batería M18 FUEL con control de torque y par de reacción. Ideal para mantenimiento liviano en terreno.',
    categorias: ['bateria'],
    marca: 'Milwaukee',
    torqueMinNm: 500,
    torqueMaxNm: 3400,
    driveSize: '3/4"',
    rpm: '15.0 RPM',
    precision: '±5.0%',
    pesoKg: 4.9,
    imagen: '/assets/product.png',
    disponibleArriendo: true,
    // TODO confirmar con el cliente
    technology: 'bateria',
    group: 'torque',
    capacityTons: null,
    hasTorqueUnits: true,
    modes: ['venta', 'arriendo'],
    keySpecs: [],
    chips: [],
    featuredBanner: false,
  },
  {
    id: 'gedore-dremotorq',
    nombre: 'Gedore DremoTorq', // TODO
    modelo: 'DT-12000',
    descripcion:
      'Llave hidráulica de ciclo continuo con cabeza intercambiable. Compatible con bombas eléctricas y neumáticas.',
    categorias: ['hidraulico'],
    marca: 'Gedore',
    torqueMinNm: 2000,
    torqueMaxNm: 12000,
    driveSize: '1-1/2"',
    rpm: '—',
    precision: '±3.0%',
    pesoKg: 12.6,
    imagen: '/assets/product.png',
    disponibleArriendo: true,
    // TODO confirmar con el cliente
    technology: 'hidraulico',
    group: 'torque',
    capacityTons: null,
    hasTorqueUnits: true,
    modes: ['venta', 'arriendo'],
    keySpecs: [],
    chips: [],
    featuredBanner: false,
  },
  {
    id: 'gedore-bombaset-700',
    nombre: 'Gedore BombaSet', // TODO
    modelo: '700-E',
    descripcion:
      'Bomba eléctrica de doble etapa 700 bar con manguera, acoples y maletín. Accesorio para herramientas hidráulicas.',
    categorias: ['bombas'],
    marca: 'Gedore',
    torqueMinNm: 0,
    torqueMaxNm: 0,
    driveSize: '—',
    rpm: '700 bar',
    precision: '±2.0%',
    pesoKg: 18.3,
    imagen: '/assets/product.png',
    disponibleArriendo: true,
    // TODO confirmar con el cliente
    technology: 'electrico',
    group: 'torque',
    capacityTons: null,
    hasTorqueUnits: false,
    modes: ['venta', 'arriendo'],
    keySpecs: [],
    chips: [],
    featuredBanner: false,
  },
  {
    id: 'marca6-novex-b9',
    nombre: '[MARCA 6] Novex', // TODO (marca por definir)
    modelo: 'B9-PRO',
    descripcion:
      'Torque a batería con telemetría integrada y respaldo cloud. Pensada para auditoría de apriete en mina subterránea.',
    categorias: ['bateria'],
    marca: '[MARCA 6]',
    torqueMinNm: 1800,
    torqueMaxNm: 9000,
    driveSize: '1"',
    rpm: '10.0 RPM',
    precision: '±2.5%',
    pesoKg: 8.5,
    imagen: '/assets/product.png',
    disponibleArriendo: false,
    // TODO confirmar con el cliente
    technology: 'bateria',
    group: 'torque',
    capacityTons: null,
    hasTorqueUnits: true,
    modes: ['venta'],
    keySpecs: [],
    chips: [],
    featuredBanner: false,
  },
  {
    id: 'durapac-sdl-296pd',
    nombre: 'Durapac Safety Lock',
    modelo: 'SDL 296PD',
    descripcion:
      'Cilindro hidráulico de levante y sostenimiento con bloqueo mecánico de seguridad y tracción motorizada. Pensado para mantenimiento de componentes pesados en faena.',
    // Para el finder de inicio lo clasificamos como hidraulico (es un
    // cilindro hidraulico); el filtro de tecnologia de /arriendo usa
    // 'cilindro' via el campo technology.
    categorias: ['hidraulico'],
    marca: 'Durapac',
    torqueMinNm: 0,
    torqueMaxNm: 0,
    driveSize: '—',
    rpm: '—',
    precision: '—',
    pesoKg: 0,
    imagen: '/assets/durapac_sdl.png',
    disponibleArriendo: true,
    technology: 'cilindro',
    group: 'levante',
    capacityTons: 200,
    hasTorqueUnits: false,
    modes: ['venta', 'arriendo'],
    keySpecs: [
      { label: 'Capacidad de levante', value: '200 t' },
      { label: 'Modelo', value: 'SDL 296PD' },
      { label: 'Tracción', value: 'Motorizada' },
      { label: 'Seguridad', value: 'Bloqueo mecánico' },
    ],
    chips: [
      { label: 'Bloqueo mecánico seguro', red: true },
      { label: '200 toneladas' },
      { label: 'Tracción motorizada' },
    ],
    featuredBanner: true,
    bannerCopy:
      'Capacidad de levante: 200 Toneladas / Tracción motorizada, Gato hidráulico con bloqueo mecánico seguro, diseñado para el levante eficiente de camiones mineros y maquinaria pesada',
    specs: {
      // TODO [POR DEFINIR]
      carrera: '[POR DEFINIR]',
      presionTrabajo: '[POR DEFINIR]',
      peso: '[POR DEFINIR]',
    },
  },
];

export const MARCAS: Marca[] = ['RAD', 'TorsionX', 'Milwaukee', 'Gedore', 'Durapac', '[MARCA 6]'];
