import { useEffect, useState } from 'react';
import { CalendarCheck, MessageCircle } from 'lucide-react';
import { apiRequest } from './api';
import Navbar from './components/Navbar';
import HeroCarousel from './components/HeroCarousel';
import ServicesSection from './components/ServicesSection';
import ResultsGallery from './components/ResultsGallery';
import CareAndFaqSection from './components/CareAndFaqSection';
import BookingSection from './components/BookingSection';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [view, setView] = useState('public');
  const [services, setServices] = useState([]);
  const [settings, setSettings] = useState({
    spa_name: "Jady's Spa",
    whatsapp_number: '51934279707',
    open_time: '08:00:00',
    close_time: '21:00:00',
  });
  const [selectedServiceId, setSelectedServiceId] = useState(null);

  async function loadPublicData() {
    try {
      const [servicesData, settingsData] = await Promise.all([
        apiRequest('/services'),
        apiRequest('/settings'),
      ]);
      setServices(servicesData);
      setSettings(settingsData);
    } catch (err) {
      console.warn('No se pudo cargar datos desde la API:', err.message);
    }
  }

  useEffect(() => {
    loadPublicData();
  }, []);

  function scrollToBooking() {
    const el = document.getElementById('reservar-form') || document.getElementById('reservar');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleSelectService(serviceId) {
    setSelectedServiceId(serviceId);
    scrollToBooking();
  }

  const cleanPhone = String(settings.whatsapp_number || '51934279707').replace(/\D/g, '');
  const waFloatUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    "Hola Jady's Spa 🌸, tengo una consulta sobre sus servicios."
  )}`;

  return (
    <>
      <Navbar view={view} onToggleView={setView} onOpenBooking={scrollToBooking} />

      {view === 'public' ? (
        <main className="main-with-sticky-bar">
          <HeroCarousel
            whatsappNumber={settings.whatsapp_number}
            onOpenBooking={scrollToBooking}
          />
          <ServicesSection
            services={services}
            whatsappNumber={settings.whatsapp_number}
            onSelectService={handleSelectService}
          />
          <ResultsGallery />
          <CareAndFaqSection />
          <BookingSection
            services={services}
            settings={settings}
            selectedServiceId={selectedServiceId}
          />
          <footer className="footer">
            <div className="container">
              <strong style={{ fontSize: '1.15rem' }}>Jady's Spa</strong>
              <p style={{ marginTop: '0.35rem', opacity: 0.9 }}>
                Extensiones de Pestañas &amp; Limpiezas Faciales • Atención de 8:00 AM a 9:00 PM
              </p>
            </div>
          </footer>

          {/* Barra fija inferior en móvil que lleva directo al formulario */}
          <div className="mobile-sticky-bar">
            <button type="button" className="btn btn-primary" onClick={scrollToBooking}>
              <CalendarCheck size={18} />
              Separar cita
            </button>
            <a href={waFloatUrl} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
              <MessageCircle size={18} />
              WhatsApp
            </a>
          </div>

          {/* Botón flotante en escritorio */}
          <a
            href={waFloatUrl}
            target="_blank"
            rel="noreferrer"
            className="whatsapp-float"
            aria-label="Escribir por WhatsApp a Jady's Spa"
            title="Chatear por WhatsApp"
          >
            <MessageCircle size={28} />
          </a>
        </main>
      ) : (
        <AdminPanel onServicesUpdated={loadPublicData} />
      )}
    </>
  );
}
