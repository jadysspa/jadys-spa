import { Calendar, Clock, Sparkles } from 'lucide-react';
import BookingFormContent from './BookingFormContent';

export default function BookingSection({ services, settings, selectedServiceId }) {
  return (
    <section id="reservar" className="section section-blush">
      <div className="container">
        <div className="booking-wrapper">
          <div className="booking-info-card">
            <p className="hero-badge" style={{ marginBottom: '0.6rem' }}>
              Pre-cita rápida
            </p>
            <h3>Separa tu espacio en Jady's Spa</h3>
            <p style={{ color: '#f9e6ea', fontSize: '0.95rem' }}>
              Registra tus datos en un minuto y envía tu solicitud directo a nuestro WhatsApp para
              confirmar tu horario al instante.
            </p>

            <ul className="booking-info-list">
              <li>
                <Clock size={18} style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>
                  <strong>Horario de atención:</strong> Todos los días de 8:00 AM a 9:00 PM.
                </span>
              </li>
              <li>
                <Sparkles size={18} style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>
                  <strong>Atención personalizada:</strong> Te asesoramos según la forma de tus ojos o
                  tipo de piel.
                </span>
              </li>
              <li>
                <Calendar size={18} style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>
                  <strong>Sin complicaciones:</strong> Si prefieres preguntar antes, escríbenos por
                  WhatsApp.
                </span>
              </li>
            </ul>
          </div>

          <div id="reservar-form" className="form-card">
            <BookingFormContent
              services={services}
              settings={settings}
              selectedServiceId={selectedServiceId}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
