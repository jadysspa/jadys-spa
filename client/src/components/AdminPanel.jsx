import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  Settings,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../api';

const STATUS_OPTIONS = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'confirmada', label: 'Confirmada' },
  { value: 'completada', label: 'Completada' },
  { value: 'cancelada', label: 'Cancelada' },
];

const todayIso = () => new Date().toISOString().split('T')[0];

const EMPTY_APPT = {
  id: null,
  clientName: '',
  clientPhone: '',
  serviceId: '',
  serviceName: '',
  appointmentDate: todayIso(),
  appointmentTime: '10:00',
  status: 'confirmada',
  notes: '',
};

const EMPTY_SERVICE = {
  id: null,
  name: '',
  category: 'pestanas',
  description: '',
  durationMinutes: 60,
  price: '',
  imageUrl: '',
  isFeatured: false,
  isActive: true,
};

function buildHourSlots(openTime = '08:00', closeTime = '21:00') {
  const start = Number(String(openTime).split(':')[0]) || 8;
  const end = Number(String(closeTime).split(':')[0]) || 21;
  const hours = [];
  for (let h = start; h <= end; h += 1) {
    const value = `${String(h).padStart(2, '0')}:00`;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    hours.push({ hour: h, value, label: `${h12}:00 ${suffix}` });
  }
  return hours;
}

export default function AdminPanel({ onServicesUpdated }) {
  const [token, setToken] = useState(() => localStorage.getItem('jadys_admin_token') || '');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('agenda');
  const [agendaDate, setAgendaDate] = useState(todayIso);
  const [appointments, setAppointments] = useState([]);
  const [allTodayAppointments, setAllTodayAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [spaSettings, setSpaSettings] = useState({
    spaName: "Jady's Spa",
    whatsappNumber: '51934279707',
    openTime: '08:00',
    closeTime: '21:00',
  });

  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [search, setSearch] = useState('');

  const [apptForm, setApptForm] = useState(null);
  const [serviceForm, setServiceForm] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const today = todayIso();

  async function loadData() {
    if (!token) return;
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (filterDate) params.set('date', filterDate);
      if (search.trim()) params.set('search', search.trim());

      const [apptsData, todayData, servicesData, settingsData] = await Promise.all([
        apiRequest(`/admin/appointments?${params.toString()}`),
        apiRequest(`/admin/appointments?date=${today}`),
        apiRequest('/admin/services'),
        apiRequest('/admin/settings'),
      ]);

      setAppointments(apptsData);
      setAllTodayAppointments(todayData);
      setServices(servicesData);
      setSpaSettings({
        spaName: settingsData.spa_name || "Jady's Spa",
        whatsappNumber: settingsData.whatsapp_number || '51934279707',
        openTime: settingsData.open_time || '08:00',
        closeTime: settingsData.close_time || '21:00',
      });
    } catch (err) {
      if (
        err.message.toLowerCase().includes('sesión') ||
        err.message.toLowerCase().includes('autorizado')
      ) {
        handleLogout();
      } else {
        setFeedback(err.message);
      }
    }
  }

  useEffect(() => {
    loadData();
  }, [token, filterStatus, filterDate]);

  const agendaAppointments = useMemo(() => {
    return appointments.filter(
      (a) => a.appointment_date === agendaDate && a.status !== 'cancelada'
    );
  }, [appointments, agendaDate]);

  const hourSlots = useMemo(
    () => buildHourSlots(spaSettings.openTime, spaSettings.closeTime),
    [spaSettings.openTime, spaSettings.closeTime]
  );

  const summary = useMemo(() => {
    const activeToday = allTodayAppointments.filter((a) => a.status !== 'cancelada');
    const pendingCount = allTodayAppointments.filter((a) => a.status === 'pendiente').length;
    const estRevenue = allTodayAppointments
      .filter((a) => a.status === 'confirmada' || a.status === 'completada')
      .reduce((sum, a) => sum + Number(a.service_price || 0), 0);

    return {
      todayTotal: activeToday.length,
      pendingCount,
      estRevenue,
    };
  }, [allTodayAppointments]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm),
      });
      localStorage.setItem('jadys_admin_token', data.token);
      setToken(data.token);
    } catch (err) {
      setLoginError(err.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem('jadys_admin_token');
    setToken('');
    setAppointments([]);
  }

  function openNewApptModal(presetDate = today, presetTime = '10:00') {
    setTab('citas');
    setApptForm({
      ...EMPTY_APPT,
      appointmentDate: presetDate,
      appointmentTime: presetTime,
      serviceId: services[0]?.id ? String(services[0].id) : '',
    });
  }

  async function handleSaveAppt(e) {
    e.preventDefault();
    setFeedback('');
    try {
      if (apptForm.id) {
        await apiRequest(`/admin/appointments/${apptForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(apptForm),
        });
      } else {
        await apiRequest('/admin/appointments', {
          method: 'POST',
          body: JSON.stringify(apptForm),
        });
      }
      setApptForm(null);
      await loadData();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleQuickStatus(appt, status) {
    try {
      await apiRequest(`/admin/appointments/${appt.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      await loadData();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleDeleteAppt(id) {
    if (!window.confirm('¿Eliminar esta cita definitivamente?')) return;
    try {
      await apiRequest(`/admin/appointments/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleSaveService(e) {
    e.preventDefault();
    setFeedback('');
    try {
      if (serviceForm.id) {
        await apiRequest(`/admin/services/${serviceForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(serviceForm),
        });
      } else {
        await apiRequest('/admin/services', {
          method: 'POST',
          body: JSON.stringify(serviceForm),
        });
      }
      setServiceForm(null);
      await loadData();
      onServicesUpdated?.();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleDeleteService(id) {
    if (!window.confirm('¿Eliminar este servicio del catálogo?')) return;
    try {
      await apiRequest(`/admin/services/${id}`, { method: 'DELETE' });
      await loadData();
      onServicesUpdated?.();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setFeedback('');
    setSuccessMsg('');
    try {
      await apiRequest('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(spaSettings),
      });
      setSuccessMsg('Configuración guardada correctamente.');
      onServicesUpdated?.();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  if (!token) {
    return (
      <section className="admin-shell">
        <div className="container" style={{ maxWidth: '430px' }}>
          <div className="form-card">
            <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>
              Panel Jady's Spa
            </h2>
            <p className="section-subtitle" style={{ marginBottom: '1.25rem' }}>
              Ingresa para gestionar tu agenda, citas y servicios desde tu celular o computadora.
            </p>

            {loginError && (
              <div className="alert-error" style={{ marginBottom: '1rem' }}>
                {loginError}
              </div>
            )}

            <form className="form-grid" onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="username">Usuario</label>
                <input
                  id="username"
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="password">Contraseña</label>
                <input
                  id="password"
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Ingresar al panel
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-shell">
      <div className="container">
        <div className="admin-header">
          <div>
            <h2 className="section-title" style={{ fontSize: '2.05rem', marginBottom: 0 }}>
              Gestión de {spaSettings.spaName}
            </h2>
            <p className="section-subtitle">Agenda del día, citas y catálogo.</p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            <LogOut size={15} />
            Salir
          </button>
        </div>

        {/* Resumen rápido de hoy */}
        <div className="admin-kpi-grid">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Citas hoy</span>
            <strong className="admin-kpi-value">{summary.todayTotal}</strong>
          </div>
          <button
            type="button"
            className="admin-kpi-card admin-kpi-btn"
            onClick={() => {
              setFilterStatus('pendiente');
              setFilterDate('');
              setTab('citas');
            }}
          >
            <span className="admin-kpi-label">Por confirmar</span>
            <strong className="admin-kpi-value" style={{ color: '#9a5b00' }}>
              {summary.pendingCount}
            </strong>
          </button>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Ingreso est. hoy</span>
            <strong className="admin-kpi-value">S/ {summary.estRevenue.toFixed(0)}</strong>
          </div>
        </div>

        {/* Pestañas de navegación limpias */}
        <div className="admin-tabs-bar">
          <button
            type="button"
            className={`filter-tab ${tab === 'agenda' ? 'active' : ''}`}
            onClick={() => setTab('agenda')}
          >
            <CalendarClock size={15} />
            Agenda
          </button>
          <button
            type="button"
            className={`filter-tab ${tab === 'citas' ? 'active' : ''}`}
            onClick={() => setTab('citas')}
          >
            <Clock size={15} />
            Citas ({appointments.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${tab === 'servicios' ? 'active' : ''}`}
            onClick={() => setTab('servicios')}
          >
            Servicios ({services.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${tab === 'ajustes' ? 'active' : ''}`}
            onClick={() => setTab('ajustes')}
          >
            <Settings size={15} />
            Ajustes
          </button>
        </div>

        {feedback && (
          <div className="alert-error" style={{ marginBottom: '1rem' }}>
            {feedback}
          </div>
        )}

        {/* TAB 1: AGENDA POR HORAS */}
        {tab === 'agenda' && (
          <div className="admin-card">
            <div className="agenda-toolbar">
              <div className="field" style={{ flex: '1 1 180px' }}>
                <label>Ver horario del día</label>
                <input
                  type="date"
                  value={agendaDate}
                  onChange={(e) => setAgendaDate(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openNewApptModal(agendaDate, '10:00')}
              >
                <Plus size={16} />
                Nueva cita
              </button>
            </div>

            <div className="agenda-timeline">
              {hourSlots.map((slot) => {
                const slotAppts = agendaAppointments.filter(
                  (a) => Number(String(a.appointment_time).split(':')[0]) === slot.hour
                );

                return (
                  <div key={slot.value} className="agenda-row">
                    <div className="agenda-hour">{slot.label}</div>
                    <div className="agenda-slot-content">
                      {slotAppts.length === 0 ? (
                        <button
                          type="button"
                          className="agenda-free-btn"
                          onClick={() => openNewApptModal(agendaDate, slot.value)}
                        >
                          <span>Disponible</span>
                          <span className="agenda-add-hint">+ Agendar</span>
                        </button>
                      ) : (
                        slotAppts.map((appt) => (
                          <div key={appt.id} className="agenda-booked-card">
                            <div>
                              <strong>
                                {appt.appointment_time} — {appt.client_name}
                              </strong>
                              <div className="agenda-service-sub">{appt.service_name_snapshot}</div>
                            </div>
                            <span className={`status-badge status-${appt.status}`}>
                              {appt.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: LISTA DE CITAS */}
        {tab === 'citas' && (
          <div className="admin-card">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1.25rem',
                alignItems: 'flex-end',
              }}
            >
              <div className="field" style={{ flex: '1 1 160px' }}>
                <label>Buscar clienta</label>
                <input
                  type="text"
                  placeholder="Nombre o teléfono..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadData()}
                />
              </div>
              <div className="field" style={{ flex: '1 1 140px' }}>
                <label>Fecha</label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                />
              </div>
              <div className="field" style={{ flex: '1 1 140px' }}>
                <label>Estado</label>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  <option value="">Todos</option>
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>
                Filtrar
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openNewApptModal(today, '10:00')}
              >
                <Plus size={16} />
                Nueva cita
              </button>
            </div>

            {apptForm && (
              <form onSubmit={handleSaveAppt} className="form-grid admin-inline-form">
                <h3 style={{ fontSize: '1.45rem', color: 'var(--guinda-dark)' }}>
                  {apptForm.id ? 'Editar cita' : 'Registrar nueva cita'}
                </h3>
                <div className="form-grid form-grid-2">
                  <div className="field">
                    <label>Nombre de clienta</label>
                    <input
                      type="text"
                      value={apptForm.clientName}
                      onChange={(e) => setApptForm({ ...apptForm, clientName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Teléfono / WhatsApp</label>
                    <input
                      type="text"
                      value={apptForm.clientPhone}
                      onChange={(e) => setApptForm({ ...apptForm, clientPhone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Servicio</label>
                    <select
                      value={apptForm.serviceId}
                      onChange={(e) => setApptForm({ ...apptForm, serviceId: e.target.value })}
                    >
                      <option value="">Personalizado</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Estado</label>
                    <select
                      value={apptForm.status}
                      onChange={(e) => setApptForm({ ...apptForm, status: e.target.value })}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Fecha</label>
                    <input
                      type="date"
                      value={apptForm.appointmentDate}
                      onChange={(e) =>
                        setApptForm({ ...apptForm, appointmentDate: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Hora</label>
                    <input
                      type="time"
                      value={apptForm.appointmentTime}
                      onChange={(e) =>
                        setApptForm({ ...apptForm, appointmentTime: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Notas</label>
                  <input
                    type="text"
                    value={apptForm.notes || ''}
                    onChange={(e) => setApptForm({ ...apptForm, notes: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Guardar cita
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setApptForm(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="appointment-list">
              {appointments.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem' }}>
                  No hay citas registradas con estos filtros.
                </p>
              ) : (
                appointments.map((appt) => {
                  const cleanClientPhone = String(appt.client_phone || '').replace(/\D/g, '');
                  const waClient = `https://wa.me/${
                    cleanClientPhone.length === 9 ? `51${cleanClientPhone}` : cleanClientPhone
                  }?text=${encodeURIComponent(
                    `Hola ${appt.client_name} 🌸, te escribimos de ${spaSettings.spaName} sobre tu cita de ${appt.service_name_snapshot} el ${appt.appointment_date} a las ${appt.appointment_time}.`
                  )}`;

                  return (
                    <div key={appt.id} className="appointment-item">
                      <div className="appointment-item-top">
                        <div>
                          <strong style={{ fontSize: '1.05rem', color: 'var(--guinda-dark)' }}>
                            {appt.client_name}
                          </strong>{' '}
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                            • {appt.client_phone}
                          </span>
                          <div style={{ fontSize: '0.92rem', marginTop: '0.2rem' }}>
                            {appt.service_name_snapshot} •{' '}
                            <strong>{appt.appointment_date}</strong> ({appt.appointment_time})
                          </div>
                          {appt.notes && (
                            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                              Nota: {appt.notes}
                            </div>
                          )}
                        </div>

                        <select
                          aria-label={`Estado de cita de ${appt.client_name}`}
                          className={`status-select status-${appt.status}`}
                          value={appt.status}
                          onChange={(e) => handleQuickStatus(appt, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st.value} value={st.value}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="appointment-item-actions">
                        <a
                          href={waClient}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-whatsapp btn-sm"
                        >
                          <MessageCircle size={14} />
                          WhatsApp
                        </a>

                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            setApptForm({
                              id: appt.id,
                              clientName: appt.client_name,
                              clientPhone: appt.client_phone,
                              serviceId: appt.service_id ? String(appt.service_id) : '',
                              serviceName: appt.service_name_snapshot,
                              appointmentDate: appt.appointment_date,
                              appointmentTime: appt.appointment_time,
                              status: appt.status,
                              notes: appt.notes || '',
                            })
                          }
                        >
                          <Pencil size={14} />
                          Editar
                        </button>

                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDeleteAppt(appt.id)}
                        >
                          <Trash2 size={14} />
                          Eliminar
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SERVICIOS */}
        {tab === 'servicios' && (
          <div className="admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.5rem', color: 'var(--guinda-dark)' }}>
                Catálogo de Servicios
              </h3>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setServiceForm(EMPTY_SERVICE)}
              >
                <Plus size={16} />
                Nuevo servicio
              </button>
            </div>

            {serviceForm && (
              <form onSubmit={handleSaveService} className="form-grid admin-inline-form">
                <div className="form-grid form-grid-2">
                  <div className="field">
                    <label>Nombre</label>
                    <input
                      type="text"
                      value={serviceForm.name}
                      onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Categoría</label>
                    <select
                      value={serviceForm.category}
                      onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    >
                      <option value="pestanas">Extensiones de Pestañas</option>
                      <option value="faciales">Limpiezas Faciales</option>
                      <option value="otros">Otros</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Duración (min)</label>
                    <input
                      type="number"
                      min="15"
                      value={serviceForm.durationMinutes}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, durationMinutes: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Precio (S/)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={serviceForm.price}
                      onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="field">
                  <label>URL de imagen (opcional)</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={serviceForm.imageUrl || ''}
                    onChange={(e) => setServiceForm({ ...serviceForm, imageUrl: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Descripción</label>
                  <textarea
                    rows="2"
                    value={serviceForm.description}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, description: e.target.value })
                    }
                  />
                </div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(serviceForm.isFeatured)}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, isFeatured: e.target.checked })
                    }
                  />
                  Destacar como "Más pedido"
                </label>
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Guardar servicio
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setServiceForm(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="appointment-list">
              {services.map((s) => (
                <div key={s.id} className="appointment-item">
                  <div className="appointment-item-top">
                    <div>
                      <strong>{s.name}</strong> • S/ {Number(s.price).toFixed(2)} (
                      {s.duration_minutes} min){' '}
                      {Boolean(s.is_featured) && (
                        <span className="category-pill" style={{ marginLeft: '0.35rem' }}>
                          Más pedido
                        </span>
                      )}
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        {s.description}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          setServiceForm({
                            id: s.id,
                            name: s.name,
                            category: s.category,
                            description: s.description || '',
                            durationMinutes: s.duration_minutes,
                            price: s.price,
                            imageUrl: s.image_url || '',
                            isFeatured: Boolean(s.is_featured),
                            isActive: Boolean(s.is_active),
                          })
                        }
                      >
                        <Pencil size={14} />
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDeleteService(s.id)}
                      >
                        <Trash2 size={14} />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: AJUSTES DEL SPA */}
        {tab === 'ajustes' && (
          <div className="admin-card" style={{ maxWidth: '540px' }}>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--guinda-dark)', marginBottom: '0.75rem' }}>
              Configuración del Spa
            </h3>
            {successMsg && (
              <div className="alert-success" style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} />
                  <span>{successMsg}</span>
                </div>
              </div>
            )}
            <form className="form-grid" onSubmit={handleSaveSettings}>
              <div className="field">
                <label>Nombre del Spa</label>
                <input
                  type="text"
                  value={spaSettings.spaName}
                  onChange={(e) => setSpaSettings({ ...spaSettings, spaName: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label>Número de WhatsApp (con código de país, ej. 51934279707)</label>
                <input
                  type="text"
                  value={spaSettings.whatsappNumber}
                  onChange={(e) =>
                    setSpaSettings({ ...spaSettings, whatsappNumber: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label>Hora de apertura</label>
                  <input
                    type="time"
                    value={spaSettings.openTime}
                    onChange={(e) => setSpaSettings({ ...spaSettings, openTime: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label>Hora de cierre</label>
                  <input
                    type="time"
                    value={spaSettings.closeTime}
                    onChange={(e) => setSpaSettings({ ...spaSettings, closeTime: e.target.value })}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Guardar configuración
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
