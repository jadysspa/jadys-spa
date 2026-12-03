import { CalendarCheck, Lock, Sparkles } from 'lucide-react';

export default function Navbar({ view, onToggleView, onOpenBooking }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#inicio" className="brand" onClick={() => view === 'admin' && onToggleView('public')}>
          <span className="brand-mark">J</span>
          <span className="brand-name">Jady's Spa</span>
        </a>

        {view === 'public' && (
          <nav className="nav-links" aria-label="Navegación principal">
            <a href="#inicio">Inicio</a>
            <a href="#servicios">Servicios</a>
            <a href="#resultados">Resultados</a>
            <a href="#cuidados">Cuidados &amp; FAQ</a>
            <a href="#reservar">Pre-cita</a>
          </nav>
        )}

        <div className="nav-actions">
          {view === 'public' ? (
            <>
              <button type="button" className="btn btn-primary btn-sm" onClick={onOpenBooking}>
                <CalendarCheck size={16} />
                Separar cita
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onToggleView('admin')}
                title="Panel de administración"
              >
                <Lock size={15} />
                Admin
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onToggleView('public')}
            >
              <Sparkles size={15} />
              Ver página pública
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
