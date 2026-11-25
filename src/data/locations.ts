export type Location = {
  city: string;
  address: string;
  note: string;
  noteHref?: string;
};

export const LOCATIONS: Location[] = [
  {
    city: 'Antofagasta',
    address: 'Vallenar 958',
    note: 'Casa matriz · Flota activa',
  },
  {
    city: 'Calama',
    address: 'El Abra 1095, Galpón 2',
    note: 'Atención a faenas norte',
  },
  {
    city: 'Santiago',
    address: 'Príncipe de Gales 5921',
    note: 'ventas@jrcomponentes.cl',
    noteHref: 'mailto:ventas@jrcomponentes.cl',
  },
];
