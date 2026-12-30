import { useEffect } from 'react';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import QuoteForm from '../QuoteForm/QuoteForm';
import WhatsAppFab from '../WhatsAppFab';
import RentalHero from './RentalHero';
import RentalFinder from './RentalFinder';
import RentalSteps from './RentalSteps';

const TITLE = 'Arriendo de equipos de torque y levante hidráulico | JR Componentes';
const DESCRIPTION =
  'Evita detenciones millonarias y tiempos de importación. Arrendamos equipos certificados bajo ISO 17025 por días, semanas o proyecto completo, con despacho directo desde Antofagasta, Calama y Santiago.';

export default function RentalPage() {
  // Titulo + meta description. Se restauran al desmontar para no contaminar
  // otras rutas que no definan los suyos.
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
      {/* Fondo liso #202020 (sin lower_bg) segun brief. */}
      <div style={{ background: '#202020' }}>
        <main>
          <RentalHero />
          <RentalFinder />
          <RentalSteps />
          <QuoteForm />
        </main>
        <Footer />
      </div>
      <WhatsAppFab />
    </>
  );
}
