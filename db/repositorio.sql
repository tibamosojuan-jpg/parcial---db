-- ============================================================
-- BASE DE DATOS: db_repositorio
-- Gestiona tesis, autores, tutores, archivos y estados
-- ============================================================

CREATE DATABASE IF NOT EXISTS db_repositorio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_repositorio;

-- Catálogo de estados posibles de una tesis
CREATE TABLE IF NOT EXISTS estado_tesis (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(50) NOT NULL UNIQUE,   -- en_progreso, revisión, aprobada, rechazada, etc.
  descripcion VARCHAR(255)
);

-- Tabla principal de tesis
CREATE TABLE IF NOT EXISTS tesis (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  titulo             VARCHAR(255) NOT NULL,
  resumen            TEXT,
  fecha_inicio       DATE         NOT NULL DEFAULT (CURRENT_DATE),
  fecha_fin_estimada DATE,
  -- IDs de profesor vienen de db_academico (no FK cross-db, se valida en app)
  tutor_principal_id INT          NOT NULL,   -- profesor_id en db_academico
  cotutor_id         INT,                     -- opcional
  estado_id          INT          NOT NULL,
  created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tesis_estado FOREIGN KEY (estado_id) REFERENCES estado_tesis(id)
);

-- Autores de la tesis (estudiantes)
CREATE TABLE IF NOT EXISTS autor (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  cedula     VARCHAR(20)  NOT NULL UNIQUE,
  nombres    VARCHAR(100) NOT NULL,
  apellidos  VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  programa   VARCHAR(150)
);

-- Relación tesis ↔ autores (una tesis puede tener varios autores)
CREATE TABLE IF NOT EXISTS tesis_autor (
  tesis_id   INT NOT NULL,
  autor_id   INT NOT NULL,
  PRIMARY KEY (tesis_id, autor_id),
  CONSTRAINT fk_ta_tesis FOREIGN KEY (tesis_id) REFERENCES tesis(id)  ON DELETE CASCADE,
  CONSTRAINT fk_ta_autor FOREIGN KEY (autor_id) REFERENCES autor(id)
);

-- Archivos adjuntos de la tesis (documento PDF, presentaciones, etc.)
CREATE TABLE IF NOT EXISTS archivo_tesis (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  tesis_id     INT          NOT NULL,
  nombre       VARCHAR(255) NOT NULL,
  ruta         VARCHAR(500) NOT NULL,
  tipo_mime    VARCHAR(100),
  tamanio_kb   INT,
  uploaded_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_at_tesis FOREIGN KEY (tesis_id) REFERENCES tesis(id) ON DELETE CASCADE
);

-- Historial de cambios de estado de la tesis
CREATE TABLE IF NOT EXISTS historial_estado (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  tesis_id     INT          NOT NULL,
  estado_id    INT          NOT NULL,
  observacion  TEXT,
  cambiado_por VARCHAR(100),          -- nombre o id del usuario que hizo el cambio
  fecha        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_he_tesis  FOREIGN KEY (tesis_id)  REFERENCES tesis(id),
  CONSTRAINT fk_he_estado FOREIGN KEY (estado_id) REFERENCES estado_tesis(id)
);

-- ---- datos iniciales ----
INSERT IGNORE INTO estado_tesis (nombre, descripcion) VALUES
  ('en_progreso', 'La tesis se encuentra en desarrollo activo'),
  ('en_revision', 'La tesis fue enviada y está siendo revisada'),
  ('aprobada',    'La tesis fue aprobada por el comité'),
  ('rechazada',   'La tesis fue rechazada; requiere correcciones mayores'),
  ('suspendida',  'El proceso está temporalmente suspendido');
