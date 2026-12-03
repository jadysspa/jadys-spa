import { useState } from 'react';
import { Clock, MessageCircle, CalendarPlus, Sparkles } from 'lucide-react';

const CATEGORY_LABELS = {
  todos: 'Todos',
  pestanas: 'Pestañas',
  faciales: 'Faciales',
};

const FALLBACK_IMAGES = {
  pestanas:
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
  faciales:
    'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
  otros:
    'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=900&q=80',
};

export default function ServicesSection({ services, whatsappNumber, onSelectService }) {
  const [activeCategory, setActiveCategory] = useState('todos');

  const filtered =
    activeCategory === 'todos'
      ? services
      : services.filter((item) => item.category === activeCategory);

  const cleanPhone = String(whatsappNumber || '51934279707').replace(/\D/g, '');

  return (
    <section id="servicios" className="section">
      <div className="container">
        <div className="section-header">
          <p className="section-kicker">Nuestros Tratamientos</p>
          <h2 className="section-title">Elige el cuidado ideal para ti</h2>
          <p className="section-subtitle">
            Trabajamos con materiales hipoalergénicos y protocolos personalizados para cuidar tus
            pestañas naturales y tu piel.
          </p>
        </div>

        <div className="filter-tabs-wrap">
          <div className="filter-tabs" role="tablist" aria-label="Categorías de servicios">
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeCategory === key}
                className={`filter-tab ${activeCategory === key ? 'active' : ''}`}
                onClick={() => setActiveCategory(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="services-grid">
          {filtered.map((service) => {
            const waText = encodeURIComponent(
              `Hola Jady's Spa 🌸, me interesa el servicio *${service.name}* (S/ ${Number(
                service.price
              ).toFixed(2)}). ¿Tienen disponibilidad?`
            );
            const imageSrc =
              service.image_url || FALLBACK_IMAGES[service.category] || FALLBACK_IMAGES.pestanas;

            return (
              <article key={service.id} className="service-card service-card-with-media">
                <div className="service-media">
                  <img src={imageSrc} alt={service.name} loading="lazy" />
                  {Boolean(service.is_featured) && (
                    <span className="featured-badge">
                      <Sparkles size={12} />
                      Más pedido
                    </span>
                  )}
                </div>

                <div className="service-body">
                  <div>
                    <div className="service-top">
                      <span className="category-pill">
                        {service.category === 'pestanas' ? 'Pestañas' : 'Facial'}
                      </span>
                      <span className="service-price">S/ {Number(service.price).toFixed(2)}</span>
                    </div>
                    <h3>{service.name}</h3>
                    <p className="service-desc">{service.description}</p>
                    <div className="service-meta">
                      <Clock size={15} />
                      <span>Duración aprox. {service.duration_minutes} min</span>
                    </div>
                  </div>

                  <div className="service-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectService(service.id)}
                    >
                      <CalendarPlus size={15} />
                      Separar cita
                    </button>
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-sm"
                      title="Consultar por WhatsApp"
                    >
                      <MessageCircle size={15} />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
