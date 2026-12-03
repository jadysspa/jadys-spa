import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Star } from 'lucide-react';

const PREP_TIPS = [
  'Venir con el rostro y ojos completamente limpios, sin rímel ni delineador.',
  'Evita usar rímel a prueba de agua 24 horas antes de tu aplicación de pestañas.',
  'Si usas lentes de contacto, tráelos en su estuche para retirarlos durante la sesión.',
  'Evita bebidas con mucha cafeína justo antes para que tus párpados estén relajados.',
];

const AFTERCARE_TIPS = [
  'No mojar las pestañas ni exponerse a vapor/sauna durante las primeras 24 horas.',
  'Límpialas diariamente con espuma limpiadora libre de aceites para mejor retención.',
  'Cepíllalas suavemente con tu cepillito limpio solo cuando estén secas.',
  'Programa tu retoque cada 2 a 3 semanas para mantener el diseño siempre parejo.',
];

const FAQS = [
  {
    q: '¿Las extensiones dañan mis pestañas naturales?',
    a: 'No. Aplicamos cada fibra aislando la pestaña natural y respetando su peso y ciclo de crecimiento.',
  },
  {
    q: '¿Cuánto dura el efecto de las extensiones?',
    a: 'Con los cuidados diarios adecuados, lucen impecables entre 3 y 4 semanas, recomendando un retoque a las 2 o 3 semanas.',
  },
  {
    q: '¿Duele la limpieza facial profunda?',
    a: 'Trabajamos con vaporización previa y protocolos suaves para que sea una experiencia cómoda y relajante.',
  },
  {
    q: '¿Cómo confirmo mi cita después de llenar el formulario?',
    a: 'Al enviar tu pre-cita se abre WhatsApp con tus datos listos para confirmar el horario directamente con Jady\'s Spa.',
  },
];

const REVIEWS = [
  {
    name: 'Valeria M.',
    service: 'Efecto Rímel',
    text: 'Super delicada la atención, me quedaron naturales y comodísimas. Cero ardor.',
  },
  {
    name: 'Camila R.',
    service: 'Limpieza Facial Profunda',
    text: 'Salí con la piel súper suave y luminosa. El ambiente es cálido y muy limpio.',
  },
  {
    name: 'Andrea P.',
    service: 'Extensiones Híbridas',
    text: 'Me encantó poder separar mi horario desde el celular y coordinar rápido por WhatsApp.',
  },
];

export default function CareAndFaqSection() {
  const [careTab, setCareTab] = useState('prep');
  const [openFaq, setOpenFaq] = useState(0);

  const tips = careTab === 'prep' ? PREP_TIPS : AFTERCARE_TIPS;

  return (
    <section id="cuidados" className="section">
      <div className="container">
        <div className="section-header">
          <p className="section-kicker">Guía para clientas</p>
          <h2 className="section-title">Cuidados &amp; Preguntas Frecuentes</h2>
          <p className="section-subtitle">
            Todo lo que necesitas saber antes y después de tu visita para que tus resultados duren
            más tiempo.
          </p>
        </div>

        <div className="care-faq-grid">
          <div className="care-card">
            <h3 style={{ fontSize: '1.65rem', color: 'var(--guinda-dark)' }}>
              Recomendaciones rápidas
            </h3>
            <div className="care-tabs">
              <button
                type="button"
                className={`filter-tab ${careTab === 'prep' ? 'active' : ''}`}
                onClick={() => setCareTab('prep')}
              >
                Antes de tu cita
              </button>
              <button
                type="button"
                className={`filter-tab ${careTab === 'after' ? 'active' : ''}`}
                onClick={() => setCareTab('after')}
              >
                Cuidados posteriores
              </button>
            </div>
            <ul className="care-list">
              {tips.map((tip, idx) => (
                <li key={idx}>
                  <CheckCircle2 size={18} className="care-icon" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="faq-card">
            <h3 style={{ fontSize: '1.65rem', color: 'var(--guinda-dark)' }}>
              Dudas frecuentes
            </h3>
            <div className="faq-list">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="faq-item">
                    <button
                      type="button"
                      className="faq-question"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                    {isOpen && <div className="faq-answer">{item.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="reviews-grid">
          {REVIEWS.map((rev, idx) => (
            <article key={idx} className="review-card">
              <div className="review-stars" aria-label="5 estrellas">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={15} fill="currentColor" />
                ))}
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>“{rev.text}”</p>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                <strong>{rev.name}</strong> • {rev.service}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
