import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, CalendarHeart } from 'lucide-react';

const SLIDES = [
  {
    badge: "Jady's Spa • Pestañas & Faciales",
    title: 'Realza tu mirada con diseño personalizado',
    description:
      'Extensiones pelo a pelo, efecto rímel, híbridas y volumen suave adaptadas a la forma de tus ojos.',
    image:
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1400&q=80',
  },
  {
    badge: 'Cuidado Facial Profesional',
    title: 'Piel luminosa, limpia y renovada desde la primera sesión',
    description:
      'Limpiezas faciales profundas e hidratación intensiva en un ambiente cálido, tranquilo y pensado para ti.',
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=80',
  },
  {
    badge: 'Atención de 8:00 AM a 9:00 PM',
    title: 'Reserva fácil en segundos y confirma por WhatsApp',
    description:
      'Elige tu tratamiento, separa tu horario favorito y coordina directamente con nosotras sin complicaciones.',
    image:
      'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=1400&q=80',
  },
];

export default function HeroCarousel({ whatsappNumber, onOpenBooking }) {
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [current]);

  const goPrev = () => setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setCurrent((prev) => (prev + 1) % SLIDES.length);

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  }

  const slide = SLIDES[current];
  const cleanPhone = String(whatsappNumber || '51934279707').replace(/\D/g, '');
  const waDirect = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    "Hola Jady's Spa 🌸, quisiera consultar por sus servicios y horarios disponibles."
  )}`;

  return (
    <section id="inicio" className="hero">
      <div className="container">
        <div
          className="carousel"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="carousel-slide"
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="carousel-overlay" />
            <div className="carousel-content">
              <span className="hero-badge">{slide.badge}</span>
              <h1>{slide.title}</h1>
              <p>{slide.description}</p>
              <div className="hero-cta-group">
                <button type="button" className="btn btn-primary" onClick={onOpenBooking}>
                  <CalendarHeart size={18} />
                  Separar mi pre-cita
                </button>
                <a
                  href={waDirect}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-whatsapp"
                >
                  <MessageCircle size={18} />
                  Consultar por WhatsApp
                </a>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="carousel-arrow prev"
            aria-label="Imagen anterior"
            onClick={goPrev}
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            className="carousel-arrow next"
            aria-label="Siguiente imagen"
            onClick={goNext}
          >
            <ChevronRight size={20} />
          </button>

          <div className="carousel-dots">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Ir al slide ${idx + 1}`}
                className={`carousel-dot ${idx === current ? 'active' : ''}`}
                onClick={() => setCurrent(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
