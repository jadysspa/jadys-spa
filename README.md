# Jady's Spa — Web de Servicios, Pre-citas por WhatsApp y Panel Admin

Proyecto full-stack desarrollado con **React + Vite**, **Node.js + Express** y **MySQL**.

## Estructura del proyecto

- `database/schema.sql` — Script SQL para **MySQL Workbench** (crea la base `jadys_spa`, tablas y servicios de ejemplo).
- `server/` — API REST en **Node.js + Express** conectada a MySQL (`mysql2`).
- `client/` — Aplicación web responsive en **React** (vitrina en tonos palo rosa y guinda + formulario de pre-cita con enlace automático a WhatsApp + panel de administración móvil).

## Puesta en marcha

1. **Base de datos (MySQL Workbench):**
   - Abre [database/schema.sql](database/schema.sql) en MySQL Workbench y ejecútalo para crear la base `jadys_spa` y las tablas (`spa_settings`, `admin_users`, `services`, `appointments`).

2. **Backend (`server/`):**
   - Copia `server/.env.example` a `server/.env` y coloca tu contraseña de MySQL (`DB_PASSWORD`).
   - En terminal dentro de `server/`:
     ```bash
     npm install
     npm run dev
     ```
   - Al iniciar por primera vez, se crea el usuario administrador inicial (`jadys` / `JadysSpa2026!`, configurable en `.env`).

3. **Frontend (`client/`):**
   - En terminal dentro de `client/`:
     ```bash
     npm install
     npm run dev
     ```
   - Abre `http://localhost:5173` en tu navegador.
