// 4 pasos del flujo de arriendo. El panel editara este mismo arreglo
// (Textos y ajustes → Pasos de arriendo) cuando se implemente.
export type RentalStep = {
  n: number;
  title: string;
  body: string;
};

export const RENTAL_STEPS: RentalStep[] = [
  {
    n: 1,
    title: 'SOLICITUD Y VALIDACIÓN TÉCNICA',
    body:
      'Revisamos tu requerimiento de torque o tonelaje, tipo de unión crítica y plazo de parada de planta para recomendar el kit óptimo.',
  },
  {
    n: 2,
    title: 'VERIFICACIÓN Y CERTIFICADO ISO 17025',
    body:
      'Inspeccionamos mecánicamente el equipo, validamos baterías/mangueras y emitimos certificado de calibración vigente.',
  },
  {
    n: 3,
    title: 'ENTREGA O DESPACHO A FAENA',
    body:
      'Retiro express en Antofagasta, Calama o Santiago, o coordinación logística directa hacia tu faena minera o industrial.',
  },
  {
    n: 4,
    title: 'SOPORTE TÉCNICO CONTINUO',
    body:
      'Acompañamiento telefónico o en terreno durante todo el proyecto, con reposición rápida ante cualquier eventualidad.',
  },
];
