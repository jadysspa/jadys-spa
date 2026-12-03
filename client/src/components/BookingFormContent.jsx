import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { apiRequest } from '../api';

function generateTimeSlots(openTime = '08:00:00', closeTime = '21:00:00') {
  const startHour = Number(String(openTime).split(':')[0]) || 8;
  const endHour = Number(String(closeTime).split(':')[0]) || 21;
  const slots = [];

  for (let h = startHour; h <= endHour; h += 1) {
    for (const m of [0, 30]) {
      if (h === endHour && m > 0) continue;
      const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const suffix = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 === 0 ? 12 : h % 12;
      const label = `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
      slots.push({ value, label });
    }
  }
  return slots;
}

export default function BookingFormContent({ services, settings, selectedServiceId }) {
  const today = new Date().toISOString().split('T')[0];
  const timeSlots = useMemo(
    () => generateTimeSlots(settings?.open_time, settings?.close_time),
    [settings]
  );

  const [form, setForm] = useState({
    serviceId: selectedServiceId ? String(selectedServiceId) : '',
    appointmentDate: today,
    appointmentTime: '10:00',
    clientName: '',
    clientPhone: '',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [lastBooking, setLastBooking] = useState(null);

  useEffect(() => {
    if (selectedServiceId) {
      setForm((prev) => ({ ...prev, serviceId: String(selectedServiceId) }));
    } else if (!form.serviceId && services.length > 0) {
      setForm((prev) => ({ ...prev, serviceId: String(services[0].id) }));
    }
  }, [selectedServiceId, services]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          serviceId: Number(form.serviceId),
        }),
      });

      setLastBooking(result);
      setForm((prev) => ({
        ...prev,
        clientName: '',
        clientPhone: '',
        notes: '',
      }));

      // Redirección directa a WhatsApp sin pasos intermedios
      const opened = window.open(result.whatsappUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = result.whatsappUrl;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <div>
        <span className="form-step-pill">Completa tus datos aquí abajo</span>
        <h3 style={{ fontSize: '1.7rem', color: 'var(--guinda-dark)', marginTop: '0.35rem' }}>
          Pre-cita rápida
        </h3>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {lastBooking && (
        <div className="alert-success">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={20} />
            <strong>Pre-cita #{lastBooking.appointmentId} registrada. Abriendo WhatsApp...</strong>
          </div>
          <a
            href={lastBooking.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-whatsapp btn-sm"
          >
            <MessageCircle size={16} />
            Si no se abrió, toca aquí para ir a WhatsApp
          </a>
        </div>
      )}

      <div className="field">
        <label htmlFor="serviceId">Servicio que deseas</label>
        <select
          id="serviceId"
          value={form.serviceId}
          onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
          required
        >
          <option value="">Selecciona un servicio</option>
          <optgroup label="Extensiones de Pestañas">
            {services
              .filter((s) => s.category === 'pestanas')
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — S/ {Number(s.price).toFixed(2)} ({s.duration_minutes} min)
                </option>
              ))}
          </optgroup>
          <optgroup label="Limpiezas Faciales">
            {services
              .filter((s) => s.category === 'faciales')
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — S/ {Number(s.price).toFixed(2)} ({s.duration_minutes} min)
                </option>
              ))}
          </optgroup>
          {services.some((s) => s.category === 'otros') && (
            <optgroup label="Otros servicios">
              {services
                .filter((s) => s.category === 'otros')
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — S/ {Number(s.price).toFixed(2)} ({s.duration_minutes} min)
                  </option>
                ))}
            </optgroup>
          )}
        </select>
      </div>

      <div className="form-grid form-grid-2">
        <div className="field">
          <label htmlFor="appointmentDate">Fecha tentativa</label>
          <input
            id="appointmentDate"
            type="date"
            min={today}
            value={form.appointmentDate}
            onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="appointmentTime">Horario (8 AM - 9 PM)</label>
          <select
            id="appointmentTime"
            value={form.appointmentTime}
            onChange={(e) => setForm({ ...form, appointmentTime: e.target.value })}
            required
          >
            {timeSlots.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-grid form-grid-2">
        <div className="field">
          <label htmlFor="clientName">Tu nombre</label>
          <input
            id="clientName"
            type="text"
            placeholder="Ej. María López"
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="clientPhone">Tu WhatsApp / Celular</label>
          <input
            id="clientPhone"
            type="tel"
            placeholder="Ej. 987654321"
            value={form.clientPhone}
            onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="notes">Notas opcionales</label>
        <textarea
          id="notes"
          rows="2"
          placeholder="Ej. Primera vez con extensiones, piel sensible, etc."
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </div>

      <button type="submit" className="btn btn-whatsapp" disabled={submitting}>
        <MessageCircle size={18} />
        {submitting ? 'Guardando y abriendo WhatsApp...' : 'Enviar pre-cita directo a WhatsApp'}
      </button>
    </form>
  );
}
