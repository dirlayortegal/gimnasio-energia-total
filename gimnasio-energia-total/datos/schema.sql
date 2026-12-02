-- Esquema de la base de datos del Gimnasio Energía Total (SQLite)
-- Seguridad: NO existe ninguna columna para datos de pago (tarjetas, cuentas).
CREATE TABLE IF NOT EXISTS socios (
  documento TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  plan TEXT NOT NULL CHECK (plan IN ('mensual','trimestral','anual')),
  fecha_inicio TEXT NOT NULL,
  fecha_vencimiento TEXT NOT NULL,
  ultima_asistencia TEXT,
  telefono TEXT
);
CREATE TABLE IF NOT EXISTS asistencias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  documento TEXT NOT NULL REFERENCES socios(documento),
  fecha TEXT NOT NULL,
  hora INTEGER NOT NULL,
  canal TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS clases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  cupo INTEGER NOT NULL,
  hora TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reservas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  documento TEXT NOT NULL REFERENCES socios(documento),
  clase_id INTEGER NOT NULL REFERENCES clases(id),
  fecha TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('confirmada','espera')),
  creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (documento, clase_id, fecha)
);
CREATE TABLE IF NOT EXISTS pagos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  documento TEXT NOT NULL REFERENCES socios(documento),
  plan TEXT NOT NULL,
  monto REAL NOT NULL,
  descuento_pct REAL NOT NULL DEFAULT 0,
  fecha TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('inscripcion','renovacion'))
);
INSERT OR IGNORE INTO clases (nombre,cupo,hora) VALUES
 ('Spinning',20,'18:00'),('Yoga',15,'07:00'),('Funcional',12,'19:30'),('Zumba',25,'17:00');
