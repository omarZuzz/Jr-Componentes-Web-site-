import { CatalogProvider } from '../Catalog/CatalogContext';
import CatalogFilters from '../Catalog/CatalogFilters';
import ProductGrid from '../Catalog/ProductGrid';

export default function RentalFinder() {
  return (
    <section
      aria-labelledby="rental-finder-title"
      className="px-4"
      style={{ padding: 'calc(40 * var(--u)) 16px calc(32 * var(--u))' }}
    >
      <div className="mx-auto max-w-container flex flex-col gap-u-[28]">
        <h2
          id="rental-finder-title"
          className="m-0 font-antonio font-bold text-white text-umin-[26/50]"
          style={{ lineHeight: 1.1 }}
        >
          FLOTA DISPONIBLE PARA PARADAS DE PLANTA Y FAENA
        </h2>
        <CatalogProvider mode="arriendo">
          <CatalogFilters marcaId="rental-marca" torqueId="rental-torque" />
          <ProductGrid />
        </CatalogProvider>
      </div>
    </section>
  );
}
