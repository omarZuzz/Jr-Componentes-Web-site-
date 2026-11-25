export type Certification = {
  id: string;
  logo: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
  logoBrightness?: number;
  padLeft: number;
  gap: number;
  eyebrow: string;
  title: string;
  description: string;
  link: string;
};

export const CERTIFICATIONS: Certification[] = [
  {
    id: 'iso',
    logo: '/assets/iso.png',
    logoAlt: 'Logo ISO 17025',
    logoWidth: 170,
    logoHeight: 191,
    logoBrightness: 1.55,
    padLeft: 41,
    gap: 47,
    eyebrow: 'Trazabilidad',
    title: 'ISO 17025 e ISO 6789:2019',
    description:
      'Calibración trazable en cada equipo y especialistas entrenados para ajuste y mantenimiento normado.',
    link: '#',
  },
  {
    id: 'ccs',
    logo: '/assets/ccs.png',
    logoAlt: 'Sello Cámara de Comercio de Santiago',
    logoWidth: 161,
    logoHeight: 163,
    padLeft: 45,
    gap: 52,
    eyebrow: 'Respaldo gremial',
    title: 'Miembro Cámara de Comercio de Santiago',
    description:
      'Solvencia comercial, cumplimiento ético y seriedad contractual ante licitaciones y contratos marco.',
    link: '#',
  },
];
