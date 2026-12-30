import { useEffect } from 'react';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import QuoteForm from '../QuoteForm/QuoteForm';
import WhatsAppFab from '../WhatsAppFab';
import { CatalogProvider } from '../Catalog/CatalogContext';
import CatalogFilters from '../Catalog/CatalogFilters';
import ProductGrid from '../Catalog/ProductGrid';
import PurchaseHero from './PurchaseHero';
import BrandCarousel from './BrandCarousel';

const TITLE = 'Compra de equipos de torque con stock en Chile | JR Componentes';
const DESCRIPTION =
  'Catálogo maestro transaccional con respaldo oficial de las 6 marcas líderes mundiales, fichas técnicas descargables y retiro/despacho directo desde Antofagasta, Calama y Santiago.';

export default function PurchasePage() {
  useEffect(() => {
    const prevTitle = document.title;
    const metaEl =
      document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const prevDesc = metaEl?.getAttribute('content') ?? null;
    document.title = TITLE;
    if (metaEl) metaEl.setAttribute('content', DESCRIPTION);
    return () => {
      document.title = prevTitle;
      if (metaEl && prevDesc !== null) metaEl.setAttribute('content', prevDesc);
    };
  }, []);

  return (
    <>
      <Header />
      <div style={{ background: '#202020' }}>
        <main>
          <PurchaseHero />
          <CatalogProvider mode="venta">
            <BrandCarousel />
            <section
              aria-label="Catálogo de compra"
              className="px-4"
              style={{ padding: 'calc(16 * var(--u)) 16px calc(40 * var(--u))' }}
            >
              <div className="mx-auto max-w-container flex flex-col gap-u-[28]">
                <CatalogFilters marcaId="purchase-marca" torqueId="purchase-torque" />
                <ProductGrid />
              </div>
            </section>
          </CatalogProvider>
          <QuoteForm />
        </main>
        <Footer />
      </div>
      <WhatsAppFab />
    </>
  );
}
