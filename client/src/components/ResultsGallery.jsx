import { useState } from 'react';

const GALLERY_ITEMS = [
  {
    id: 1,
    style: 'pestanas',
    tag: 'Efecto Rímel',
    title: 'Mirada definida sin máscara',
    description: 'Mayor intensidad y curvatura natural desde el primer día.',
    image:
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    style: 'pestanas',
    tag: 'Clásicas Pelo a Pelo',
    title: 'Acabado sutil y elegante',
    description: 'Diseño ligero ideal para uso diario y primera aplicación.',
    image:
      'https://images.unsplash.com/photo-1583001931096-959e9a1a6223?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    style: 'pestanas',
    tag: 'Híbridas',
    title: 'Volumen suave y textura',
    description: 'Mezcla perfecta entre fibras clásicas y abanicos ligeros.',
    image:
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    style: 'faciales',
    tag: 'Limpieza Profunda',
    title: 'Rostro fresco y luminoso',
    description: 'Poros limpios, hidratación profunda y piel visiblemente calmada.',
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
  },
];

export default function ResultsGallery() {
  const [filter, setFilter] = useState('todos');

  const items =
    filter === 'todos' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((item) => item.style === filter);

  return (
    <section id="resultados" className="section section-blush">
      <div className="container">
        <div className="section-header">
          <p className="section-kicker">Resultados &amp; Estilos</p>
          <h2 className="section-title">El acabado que luce contigo</h2>
          <p className="section-subtitle">
            Personalizamos el largo, curvatura y protocolo según la forma de tus ojos y las
            necesidades de tu piel.
          </p>
        </div>

        <div className="filter-tabs-wrap">
          <div className="filter-tabs">
            <button
              type="button"
              className={`filter-tab ${filter === 'todos' ? 'active' : ''}`}
              onClick={() => setFilter('todos')}
            >
              Todos
            </button>
            <button
              type="button"
              className={`filter-tab ${filter === 'pestanas' ? 'active' : ''}`}
              onClick={() => setFilter('pestanas')}
            >
              Pestañas
            </button>
            <button
              type="button"
              className={`filter-tab ${filter === 'faciales' ? 'active' : ''}`}
              onClick={() => setFilter('faciales')}
            >
              Faciales
            </button>
          </div>
        </div>

        <div className="gallery-grid">
          {items.map((item) => (
            <article key={item.id} className="gallery-card">
              <div className="gallery-image-wrap">
                <img src={item.image} alt={item.title} loading="lazy" />
                <span className="gallery-tag">{item.tag}</span>
              </div>
              <div className="gallery-caption">
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
