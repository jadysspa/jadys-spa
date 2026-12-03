import { X } from 'lucide-react';
import BookingFormContent from './BookingFormContent';

export default function BookingModal({ isOpen, onClose, services, settings, selectedServiceId }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          aria-label="Cerrar ventana de pre-cita"
          onClick={onClose}
        >
          <X size={20} />
        </button>
        <BookingFormContent
          services={services}
          settings={settings}
          selectedServiceId={selectedServiceId}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
