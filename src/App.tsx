import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Landing from './Landing';
import EquiposPage from './components/EquiposPage';
import RentalPage from './components/RentalPage/RentalPage';
import PurchasePage from './components/PurchasePage/PurchasePage';
import ScrollToTop from './components/ScrollToTop';
import QuoteDrawer from './components/QuoteDrawer/QuoteDrawer';
import ProductView from './components/ProductView/ProductView';
import { QuoteProvider } from './quote/QuoteContext';
import { UnitsProvider } from './units/UnitsContext';
import { ProductViewProvider } from './components/ProductView/ProductViewContext';

// El panel se carga perezoso para no engordar el bundle de la landing.
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <UnitsProvider>
      <QuoteProvider>
        <ProductViewProvider>
          <div className="jr-root w-full min-w-0 bg-jr-bg text-jr-white font-inter">
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/arriendo" element={<RentalPage />} />
              <Route path="/compra" element={<PurchasePage />} />
              <Route path="/equipos/:slug" element={<EquiposPage />} />
              <Route
                path="/admin/*"
                element={
                  <Suspense fallback={<div className="min-h-screen bg-jr-bg" />}>
                    <AdminApp />
                  </Suspense>
                }
              />
              <Route path="*" element={<Landing />} />
            </Routes>
            <QuoteDrawer />
            <ProductView />
          </div>
        </ProductViewProvider>
      </QuoteProvider>
    </UnitsProvider>
  );
}
