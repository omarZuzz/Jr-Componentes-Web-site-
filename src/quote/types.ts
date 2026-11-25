export type Modality = 'arriendo' | 'compra' | 'servicio';
export type Branch = 'antofagasta' | 'calama' | 'santiago';

// Solo guardamos la identidad del producto; el nombre, el rango de torque
// y el subtítulo se derivan desde src/data/products.ts al renderizar.
// Dejamos la puerta abierta a una cantidad futura sin implementarla.
export type QuoteItem = { key: string; productId: string };

export const MODALITY_LABEL: Record<Modality, string> = {
  arriendo: 'Arriendo por días / meses',
  compra: 'Compra directa',
  servicio: 'Calibración / servicio',
};

export const BRANCH_LABEL: Record<Branch, string> = {
  antofagasta: 'Antofagasta',
  calama: 'Calama',
  santiago: 'Santiago',
};

export const MODALITIES: Modality[] = ['arriendo', 'compra', 'servicio'];
export const BRANCHES: Branch[] = ['antofagasta', 'calama', 'santiago'];
