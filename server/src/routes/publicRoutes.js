const express = require('express');
const pool = require('../config/db');
const { buildBookingWhatsAppUrl } = require('../utils/whatsapp');

const router = express.Router();

// Obtener configuracion publica del spa
router.get('/settings', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT spa_name, whatsapp_number, open_time, close_time FROM spa_settings WHERE id = 1'
    );
    const settings = rows[0] || {
      spa_name: "Jady's Spa",
      whatsapp_number: process.env.WHATSAPP_NUMBER || '51934279707',
      open_time: '08:00:00',
      close_time: '21:00:00',
    };
    return res.json(settings);
  } catch (err) {
    console.error('Error al obtener configuracion:', err);
    return res.status(500).json({ error: 'No se pudo cargar la configuración del spa.' });
  }
});

// Listar servicios activos para la vitrina
router.get('/services', async (req, res) => {
  try {
    const { category } = req.query;
    let query =
      'SELECT id, name, category, description, duration_minutes, price, image_url, is_featured FROM services WHERE is_active = TRUE';
    const params = [];

    if (category && ['pestanas', 'faciales', 'otros'].includes(category)) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY is_featured DESC, category ASC, id ASC';
    const [rows] = await pool.query(query, params);
    return res.json(rows);
  } catch (err) {
    console.error('Error al listar servicios:', err);
    return res.status(500).json({ error: 'No se pudieron cargar los servicios.' });
  }
});

// Registrar una pre-cita desde la web y devolver enlace prellenado de WhatsApp
router.post('/appointments', async (req, res) => {
  try {
    const { clientName, clientPhone, serviceId, appointmentDate, appointmentTime, notes } =
      req.body;

    if (!clientName || !clientPhone || !serviceId || !appointmentDate || !appointmentTime) {
      return res.status(400).json({
        error: 'Por favor completa tu nombre, teléfono, servicio, fecha y hora.',
      });
    }

    const [services] = await pool.query(
      'SELECT id, name FROM services WHERE id = ? AND is_active = TRUE',
      [serviceId]
    );

    if (services.length === 0) {
      return res.status(404).json({ error: 'El servicio seleccionado no está disponible.' });
    }

    const service = services[0];
    const [result] = await pool.query(
      `INSERT INTO appointments
        (client_name, client_phone, service_id, service_name_snapshot, appointment_date, appointment_time, status, source, notes)
       VALUES (?, ?, ?, ?, ?, ?, 'pendiente', 'web', ?)`,
      [
        clientName.trim(),
        clientPhone.trim(),
        service.id,
        service.name,
        appointmentDate,
        appointmentTime,
        notes ? notes.trim() : null,
      ]
    );

    const [settingsRows] = await pool.query(
      'SELECT whatsapp_number FROM spa_settings WHERE id = 1'
    );
    const whatsappNumber =
      settingsRows[0]?.whatsapp_number || process.env.WHATSAPP_NUMBER || '51934279707';

    const whatsappUrl = buildBookingWhatsAppUrl({
      whatsappNumber,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      serviceName: service.name,
      date: appointmentDate,
      time: appointmentTime,
      notes,
    });

    return res.status(201).json({
      message: 'Pre-cita registrada con éxito.',
      appointmentId: result.insertId,
      whatsappUrl,
    });
  } catch (err) {
    console.error('Error al crear pre-cita:', err);
    return res.status(500).json({ error: 'No se pudo registrar la pre-cita.' });
  }
});

module.exports = router;
