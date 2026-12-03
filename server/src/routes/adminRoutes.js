const express = require('express');
const pool = require('../config/db');
const { requireAdminAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAdminAuth);

const VALID_STATUSES = ['pendiente', 'confirmada', 'completada', 'cancelada'];
const VALID_CATEGORIES = ['pestanas', 'faciales', 'otros'];

// --- GESTION DE CITAS ---

router.get('/appointments', async (req, res) => {
  try {
    const { date, status, search } = req.query;
    let query = `
      SELECT a.id, a.client_name, a.client_phone, a.service_id, a.service_name_snapshot,
             DATE_FORMAT(a.appointment_date, '%Y-%m-%d') AS appointment_date,
             TIME_FORMAT(a.appointment_time, '%H:%i') AS appointment_time,
             a.status, a.source, a.notes, a.created_at,
             COALESCE(s.price, 0) AS service_price,
             COALESCE(s.duration_minutes, 60) AS duration_minutes
      FROM appointments a
      LEFT JOIN services s ON s.id = a.service_id
      WHERE 1 = 1
    `;
    const params = [];

    if (date) {
      query += ' AND a.appointment_date = ?';
      params.push(date);
    }
    if (status && VALID_STATUSES.includes(status)) {
      query += ' AND a.status = ?';
      params.push(status);
    }
    if (search && search.trim()) {
      query +=
        ' AND (a.client_name LIKE ? OR a.client_phone LIKE ? OR a.service_name_snapshot LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    query += ' ORDER BY appointment_date ASC, appointment_time ASC, id DESC';
    const [rows] = await pool.query(query, params);
    return res.json(rows);
  } catch (err) {
    console.error('Error al listar citas admin:', err);
    return res.status(500).json({ error: 'No se pudieron cargar las citas.' });
  }
});

router.post('/appointments', async (req, res) => {
  try {
    const {
      clientName,
      clientPhone,
      serviceId,
      serviceName,
      appointmentDate,
      appointmentTime,
      status = 'confirmada',
      notes,
    } = req.body;

    if (!clientName || !clientPhone || !appointmentDate || !appointmentTime) {
      return res.status(400).json({
        error: 'Nombre, teléfono, fecha y hora son obligatorios.',
      });
    }

    let resolvedServiceId = null;
    let resolvedServiceName = serviceName ? serviceName.trim() : 'Servicio personalizado';

    if (serviceId) {
      const [services] = await pool.query('SELECT id, name FROM services WHERE id = ?', [serviceId]);
      if (services.length > 0) {
        resolvedServiceId = services[0].id;
        resolvedServiceName = services[0].name;
      }
    }

    const safeStatus = VALID_STATUSES.includes(status) ? status : 'confirmada';

    const [result] = await pool.query(
      `INSERT INTO appointments
        (client_name, client_phone, service_id, service_name_snapshot, appointment_date, appointment_time, status, source, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'admin', ?)`,
      [
        clientName.trim(),
        clientPhone.trim(),
        resolvedServiceId,
        resolvedServiceName,
        appointmentDate,
        appointmentTime,
        safeStatus,
        notes ? notes.trim() : null,
      ]
    );

    return res.status(201).json({ id: result.insertId, message: 'Cita creada correctamente.' });
  } catch (err) {
    console.error('Error al crear cita admin:', err);
    return res.status(500).json({ error: 'No se pudo crear la cita.' });
  }
});

router.put('/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      clientName,
      clientPhone,
      serviceId,
      serviceName,
      appointmentDate,
      appointmentTime,
      status,
      notes,
    } = req.body;

    const [existing] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Cita no encontrada.' });
    }

    const current = existing[0];
    let resolvedServiceId = current.service_id;
    let resolvedServiceName = serviceName ? serviceName.trim() : current.service_name_snapshot;

    if (serviceId && Number(serviceId) !== Number(current.service_id)) {
      const [services] = await pool.query('SELECT id, name FROM services WHERE id = ?', [serviceId]);
      if (services.length > 0) {
        resolvedServiceId = services[0].id;
        resolvedServiceName = services[0].name;
      }
    }

    const nextStatus = status && VALID_STATUSES.includes(status) ? status : current.status;

    await pool.query(
      `UPDATE appointments
       SET client_name = ?,
           client_phone = ?,
           service_id = ?,
           service_name_snapshot = ?,
           appointment_date = ?,
           appointment_time = ?,
           status = ?,
           notes = ?
       WHERE id = ?`,
      [
        clientName ? clientName.trim() : current.client_name,
        clientPhone ? clientPhone.trim() : current.client_phone,
        resolvedServiceId,
        resolvedServiceName,
        appointmentDate || current.appointment_date,
        appointmentTime || current.appointment_time,
        nextStatus,
        notes !== undefined ? (notes ? notes.trim() : null) : current.notes,
        id,
      ]
    );

    return res.json({ message: 'Cita actualizada correctamente.' });
  } catch (err) {
    console.error('Error al actualizar cita:', err);
    return res.status(500).json({ error: 'No se pudo actualizar la cita.' });
  }
});

router.delete('/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM appointments WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Cita no encontrada.' });
    }
    return res.json({ message: 'Cita eliminada correctamente.' });
  } catch (err) {
    console.error('Error al eliminar cita:', err);
    return res.status(500).json({ error: 'No se pudo eliminar la cita.' });
  }
});

// --- GESTION DE SERVICIOS ---

router.get('/services', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, category, description, duration_minutes, price, image_url, is_featured, is_active FROM services ORDER BY category ASC, id ASC'
    );
    return res.json(rows);
  } catch (err) {
    console.error('Error al listar servicios admin:', err);
    return res.status(500).json({ error: 'No se pudieron cargar los servicios.' });
  }
});

router.post('/services', async (req, res) => {
  try {
    const {
      name,
      category = 'pestanas',
      description,
      durationMinutes = 60,
      price,
      imageUrl,
      isFeatured = false,
    } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Nombre y precio del servicio son obligatorios.' });
    }

    const safeCategory = VALID_CATEGORIES.includes(category) ? category : 'pestanas';
    const [result] = await pool.query(
      `INSERT INTO services (name, category, description, duration_minutes, price, image_url, is_featured, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        name.trim(),
        safeCategory,
        description ? description.trim() : '',
        Number(durationMinutes) || 60,
        Number(price),
        imageUrl ? imageUrl.trim() : null,
        Boolean(isFeatured),
      ]
    );

    return res.status(201).json({ id: result.insertId, message: 'Servicio creado.' });
  } catch (err) {
    console.error('Error al crear servicio:', err);
    return res.status(500).json({ error: 'No se pudo crear el servicio.' });
  }
});

router.put('/services/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, description, durationMinutes, price, imageUrl, isFeatured, isActive } =
      req.body;

    const [existing] = await pool.query('SELECT * FROM services WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Servicio no encontrado.' });
    }

    const current = existing[0];
    const safeCategory =
      category && VALID_CATEGORIES.includes(category) ? category : current.category;

    await pool.query(
      `UPDATE services
       SET name = ?, category = ?, description = ?, duration_minutes = ?, price = ?, image_url = ?, is_featured = ?, is_active = ?
       WHERE id = ?`,
      [
        name ? name.trim() : current.name,
        safeCategory,
        description !== undefined ? description.trim() : current.description,
        durationMinutes !== undefined ? Number(durationMinutes) : current.duration_minutes,
        price !== undefined ? Number(price) : current.price,
        imageUrl !== undefined ? (imageUrl ? imageUrl.trim() : null) : current.image_url,
        isFeatured !== undefined ? Boolean(isFeatured) : current.is_featured,
        isActive !== undefined ? Boolean(isActive) : current.is_active,
        id,
      ]
    );

    return res.json({ message: 'Servicio actualizado.' });
  } catch (err) {
    console.error('Error al actualizar servicio:', err);
    return res.status(500).json({ error: 'No se pudo actualizar el servicio.' });
  }
});

router.delete('/services/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM services WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Servicio no encontrado.' });
    }
    return res.json({ message: 'Servicio eliminado.' });
  } catch (err) {
    console.error('Error al eliminar servicio:', err);
    return res.status(500).json({ error: 'No se pudo eliminar el servicio.' });
  }
});

// --- CONFIGURACION DEL SPA (WHATSAPP Y HORARIO) ---

router.get('/settings', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT spa_name, whatsapp_number, TIME_FORMAT(open_time, "%H:%i") AS open_time, TIME_FORMAT(close_time, "%H:%i") AS close_time FROM spa_settings WHERE id = 1'
    );
    return res.json(
      rows[0] || {
        spa_name: "Jady's Spa",
        whatsapp_number: '51934279707',
        open_time: '08:00',
        close_time: '21:00',
      }
    );
  } catch (err) {
    console.error('Error al obtener settings admin:', err);
    return res.status(500).json({ error: 'No se pudo cargar la configuración.' });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const { spaName, whatsappNumber, openTime, closeTime } = req.body;
    const cleanPhone = String(whatsappNumber || '51934279707').replace(/\D/g, '');
    await pool.query(
      `UPDATE spa_settings
       SET spa_name = ?, whatsapp_number = ?, open_time = ?, close_time = ?
       WHERE id = 1`,
      [
        spaName ? spaName.trim() : "Jady's Spa",
        cleanPhone || '51934279707',
        openTime || '08:00',
        closeTime || '21:00',
      ]
    );
    return res.json({ message: 'Configuración actualizada correctamente.' });
  } catch (err) {
    console.error('Error al actualizar settings:', err);
    return res.status(500).json({ error: 'No se pudo guardar la configuración.' });
  }
});

module.exports = router;
