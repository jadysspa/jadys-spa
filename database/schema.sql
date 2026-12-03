-- Base de datos para Jady's Spa
-- Compatible con MySQL 8.0+ y MySQL Workbench

CREATE DATABASE IF NOT EXISTS jadys_spa
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE jadys_spa;

-- 1. Configuracion general del spa
CREATE TABLE IF NOT EXISTS spa_settings (
  id TINYINT UNSIGNED NOT NULL PRIMARY KEY DEFAULT 1,
  spa_name VARCHAR(120) NOT NULL DEFAULT 'Jady''s Spa',
  whatsapp_number VARCHAR(20) NOT NULL DEFAULT '51934279707',
  open_time TIME NOT NULL DEFAULT '08:00:00',
  close_time TIME NOT NULL DEFAULT '21:00:00',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Usuarios administradores del panel
CREATE TABLE IF NOT EXISTS admin_users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Catalogo de servicios (Pestanas y Faciales)
CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category ENUM('pestanas', 'faciales', 'otros') NOT NULL DEFAULT 'pestanas',
  description TEXT,
  duration_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 60,
  price DECIMAL(10, 2) NOT NULL,
  image_url VARCHAR(255) DEFAULT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_services_category_active (category, is_active)
);

-- 4. Citas y pre-citas
CREATE TABLE IF NOT EXISTS appointments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  client_name VARCHAR(120) NOT NULL,
  client_phone VARCHAR(30) NOT NULL,
  service_id INT UNSIGNED DEFAULT NULL,
  service_name_snapshot VARCHAR(120) NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status ENUM('pendiente', 'confirmada', 'completada', 'cancelada') NOT NULL DEFAULT 'pendiente',
  source ENUM('web', 'whatsapp', 'admin') NOT NULL DEFAULT 'web',
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointments_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  INDEX idx_appointments_date_status (appointment_date, status),
  INDEX idx_appointments_phone (client_phone)
);

-- Datos iniciales de configuracion
INSERT INTO spa_settings (id, spa_name, whatsapp_number, open_time, close_time)
VALUES (1, 'Jady''s Spa', '51934279707', '08:00:00', '21:00:00')
ON DUPLICATE KEY UPDATE
  spa_name = VALUES(spa_name),
  whatsapp_number = VALUES(whatsapp_number),
  open_time = VALUES(open_time),
  close_time = VALUES(close_time);

-- Servicios de ejemplo (editables desde el panel admin)
INSERT INTO services (name, category, description, duration_minutes, price, image_url, is_featured, is_active)
VALUES
  ('Extensiones Clásicas (Pelo a Pelo)', 'pestanas', 'Acabado natural y definido, ideal para el día a día sin necesidad de máscara.', 90, 90.00, 'https://images.unsplash.com/photo-1583001931096-959e9a1a6223?auto=format&fit=crop&w=900&q=80', TRUE, TRUE),
  ('Extensiones Efecto Rímel', 'pestanas', 'Mirada intensa y estilizada con mayor cuerpo, simulando el acabado de un rímel perfecto.', 105, 110.00, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80', TRUE, TRUE),
  ('Extensiones Híbridas', 'pestanas', 'Combinación equilibrada entre técnica clásica y volumen suave para un look elegante.', 120, 130.00, 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80', TRUE, TRUE),
  ('Volumen Ruso Suave', 'pestanas', 'Abanicos ligeros artesanales para lograr densidad y suavidad sin dañar tu pestaña natural.', 135, 150.00, 'https://images.unsplash.com/photo-1487412912498-0447578fcca8?auto=format&fit=crop&w=900&q=80', FALSE, TRUE),
  ('Retoque de Extensiones (2-3 semanas)', 'pestanas', 'Mantenimiento y reposición de extensiones para conservar tu diseño impecable.', 60, 65.00, 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=900&q=80', FALSE, TRUE),
  ('Limpieza Facial Profunda', 'faciales', 'Higienización completa, vaporización, extracción suave, alta frecuencia y mascarilla calmante.', 75, 100.00, 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80', TRUE, TRUE),
  ('Facial Hidratación & Glow', 'faciales', 'Tratamiento nutritivo con ácido hialurónico y vitamina C para devolver luminosidad al rostro.', 60, 115.00, 'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=900&q=80', TRUE, TRUE),
  ('Limpieza Facial Express', 'faciales', 'Renovación rápida de poros e hidratación ligera ideal antes de eventos.', 45, 75.00, 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=900&q=80', FALSE, TRUE);
