import Header from './components/Header/Header';
import Hero from './components/Hero';
import WhatsAppFab from './components/WhatsAppFab';
import ModeBanners from './components/ModeBanners/ModeBanners';
import EquipmentFinder from './components/EquipmentFinder/EquipmentFinder';
import FeaturedProductBanner from './components/FeaturedProductBanner/FeaturedProductBanner';
import CertificationSection from './components/CertificationSection/CertificationSection';
import AlliesSection from './components/AlliesSection/AlliesSection';
import VideoReel from './components/VideoReel/VideoReel';
import CasesSection from './components/CasesSection/CasesSection';
import QuoteForm from './components/QuoteForm/QuoteForm';
import Footer from './components/Footer/Footer';

export default function Landing() {
  return (
    <>
      <Header />
      <div className="jr-lower">
        <main>
          <Hero />
          <ModeBanners />
          <EquipmentFinder />
          <FeaturedProductBanner productId="durapac-sdl-296pd" />
          <CertificationSection />
          <AlliesSection />
          <VideoReel />
          <CasesSection />
          <QuoteForm />
        </main>
        <Footer />
      </div>
      <WhatsAppFab />
    </>
  );
}
