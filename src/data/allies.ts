export type Ally = {
  id: string;
  logo: string;
  logoAlt: string;
  logoWidth: number;
  title: string;
  description: string;
  cta: string;
  href: string;
};

export const ALLIES: Ally[] = [
  {
    id: 'rad',
    logo: '/assets/logo_rad.png',
    logoAlt: 'RAD Torque Systems',
    logoWidth: 200,
    title: 'Distribuidores Oficiales RAD',
    description:
      'Conoce la nueva serie inalámbrica B-RAD Xtreme. Ciclos hasta un 55% más rápidos en terreno y rangos de torque de hasta 15.000 Nm, entregados con certificado de calibración ISO 17025. Stock disponible hoy.',
    cta: 'Ver potencia RAD',
    href: '#',
  },
  {
    id: 'torsionx',
    logo: '/assets/logo_torsionx.png',
    logoAlt: 'TorsionX',
    logoWidth: 182,
    title: 'TorsionX y Sistemas Hidráulicos',
    description:
      'Dominamos las bridas de alta presión y los espacios confinados. Soluciones hidráulicas de perfil ultrabajo y cuadrante que superan los 44.095 Nm de fuerza operando hasta a 10.000 PSI.',
    cta: 'Ver equipos en acción',
    href: '#',
  },
  {
    id: 'milwaukee',
    logo: '/assets/logo_milwaukee.png',
    logoAlt: 'Milwaukee',
    logoWidth: 238,
    title: 'Servicio Autorizado Milwaukee',
    description:
      'Protegemos tu inversión. Como Centro de Servicio Autorizado Milwaukee, ejecutamos garantías, mantenimientos preventivos y reparaciones exclusivas con repuestos originales.',
    cta: 'Conocer el laboratorio',
    href: '#',
  },
  {
    id: 'gedore',
    logo: '/assets/logo_gedore.png',
    logoAlt: 'Gedore',
    logoWidth: 220,
    title: 'Especialistas Certificados Gedore',
    description:
      'La potencia sin control es un riesgo. Nuestros especialistas cuentan con certificación directa de la fábrica para el ajuste, mantenimiento y calibración de torquímetros bajo la estricta norma internacional ABNT NBR ISO 6789:2019.',
    cta: 'Ver proceso de calibración',
    href: '#',
  },
];
