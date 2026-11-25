import type { Product } from '../data/products';
import type { Branch, Modality, QuoteItem } from './types';
import { BRANCH_LABEL, MODALITY_LABEL } from './types';

export const WSP_PHONE = '56931148732';

export function buildWhatsAppUrl(
  items: QuoteItem[],
  modality: Modality | null,
  branch: Branch | null,
  products: Product[],
): string {
  const lines: string[] = ['Hola, quisiera cotizar con JR Componentes.'];
  if (items.length > 0) {
    lines.push('', 'Equipos / servicios seleccionados:');
    for (const it of items) {
      const p = products.find((x) => x.id === it.productId);
      if (!p) continue;
      lines.push(`• ${p.nombre} ${p.modelo}`);
    }
  }
  if (modality) lines.push('', `Modalidad: ${MODALITY_LABEL[modality]}`);
  if (branch) lines.push(`Sucursal: ${BRANCH_LABEL[branch]}`);
  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${WSP_PHONE}?text=${text}`;
}
