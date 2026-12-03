function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hourRaw, minuteRaw] = String(timeStr).split(':');
  const hour = Number(hourRaw);
  const minute = minuteRaw || '00';
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${suffix}`;
}

function buildBookingWhatsAppUrl({
  whatsappNumber,
  clientName,
  clientPhone,
  serviceName,
  date,
  time,
  notes,
}) {
  const cleanNumber = String(whatsappNumber || '51934279707').replace(/\D/g, '');
  const lines = [
    `Hola *Jady's Spa* 🌸, acabo de registrar mi pre-cita en la web:`,
    `• *Nombre:* ${clientName}`,
    `• *Teléfono:* ${clientPhone}`,
    `• *Servicio:* ${serviceName}`,
    `• *Fecha:* ${date}`,
    `• *Hora:* ${formatTime12h(time)}`,
  ];

  if (notes && notes.trim()) {
    lines.push(`• *Notas:* ${notes.trim()}`);
  }

  lines.push('¿Me confirmas disponibilidad? ¡Gracias!');

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

module.exports = { buildBookingWhatsAppUrl, formatTime12h };
