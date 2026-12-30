// Catalogo de marcas oficiales. Se muestra en el BrandCarousel de /compra
// y alimenta el filtro "Filtrar por marca oficial" del panel compartido.
// El id coincide con la etiqueta usada en Product.marca (src/data/products.ts).

import type { Marca } from './products';

export type Brand = {
  id: Marca;      // misma clave que Product.marca
  name: string;   // texto visible
  logo: string | null;
};

export const BRANDS: Brand[] = [
  { id: 'RAD',        name: 'RAD',        logo: '/assets/logo_rad.png' },
  { id: 'TorsionX',   name: 'TorsionX',   logo: '/assets/logo_torsionx.png' },
  { id: 'Durapac',    name: 'Durapac',    logo: '/assets/durapac_logo.png' },
  { id: 'Milwaukee',  name: 'Milwaukee',  logo: '/assets/logo_milwaukee.png' },
  { id: 'Gedore',     name: 'Gedore',     logo: '/assets/logo_gedore.png' },
  // TODO confirmar con el cliente: el texto de la landing habla de 6 marcas
  // lideres mundiales. Queda como placeholder hasta que la definan.
  { id: '[MARCA 6]',  name: '[MARCA 6]',  logo: null },
];
