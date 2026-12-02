// Ruta /equipos/:slug: abre el ProductView para el producto indicado y, al
// cerrar, vuelve a /. Si no existe (o aun se esta cargando el catalogo),
// deja que el ProductView gestione su propio render y el 404 se maneja
// despues (fase posterior con meta description por producto).

import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useProductView } from './ProductView/ProductViewContext';
import { useProducts } from '../lib/hooks/useLandingData';
import Landing from '../Landing';

export default function EquiposPage() {
  const { slug } = useParams<{ slug: string }>();
  const { openProduct, closeProduct } = useProductView();
  const { data: products = [], isLoading } = useProducts();

  // Abre el ProductView cuando conocemos el producto. El cierre y la
  // navegacion a / los maneja el propio contexto (closeProduct).
  useEffect(() => {
    if (!slug || isLoading) return;
    const found = products.find((p) => p.id === slug);
    if (found) openProduct(found.id);
  }, [slug, isLoading, products, openProduct]);

  // Titulo y meta por producto (cuando se carga).
  useEffect(() => {
    if (!slug) return;
    const found = products.find((p) => p.id === slug);
    if (!found) return;
    const original = document.title;
    document.title = `${found.nombre} ${found.modelo} · JR Componentes`;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const prevDesc = meta?.getAttribute('content') ?? '';
    if (meta) meta.setAttribute('content', found.descripcion);
    return () => {
      document.title = original;
      if (meta) meta.setAttribute('content', prevDesc);
    };
  }, [slug, products]);

  // Renderizamos la landing debajo del dialog para que al cerrar quede la
  // pagina lista sin pantalla en blanco.
  return <Landing />;
  // nota: closeProduct queda disponible para el ProductView via contexto
  void closeProduct;
}
