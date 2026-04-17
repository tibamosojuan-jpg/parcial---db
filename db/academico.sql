-- ============================================================
-- BASE DE DATOS: db_academico
-- Gestiona profesores, títulos académicos y estado institucional
-- ============================================================

CREATE DATABASE IF NOT EXISTS db_academico
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_academico;

-- Tabla de títulos académicos (catálogo)
CREATE TABLE IF NOT EXISTS titulo_academico (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL UNIQUE,   -- Ej: Pregrado, Especialización, Maestría, Doctorado
  nivel      TINYINT NOT NULL                -- 1=Pregrado, 2=Esp, 3=Maestría, 4=Doctorado
);

-- Tabla principal de profesores
CREATE TABLE IF NOT EXISTS profesor (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  cedula           VARCHAR(20)  NOT NULL UNIQUE,
  nombres          VARCHAR(100) NOT NULL,
  apellidos        VARCHAR(100) NOT NULL,
  email            VARCHAR(150) NOT NULL UNIQUE,
  telefono         VARCHAR(20),
  fecha_vinculacion DATE         NOT NULL DEFAULT (CURRENT_DATE),
  estado           ENUM('activo','inactivo','pensionado') NOT NULL DEFAULT 'activo',
  created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Relación profesor ↔ títulos académicos (un profesor puede tener varios títulos)
CREATE TABLE IF NOT EXISTS profesor_titulo (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  profesor_id       INT          NOT NULL,
  titulo_id         INT          NOT NULL,
  institucion       VARCHAR(150) NOT NULL,
  anio_obtencion    YEAR         NOT NULL,
  CONSTRAINT fk_pt_profesor FOREIGN KEY (profesor_id) REFERENCES profesor(id)   ON DELETE CASCADE,
  CONSTRAINT fk_pt_titulo   FOREIGN KEY (titulo_id)   REFERENCES titulo_academico(id),
  UNIQUE KEY uq_profesor_titulo (profesor_id, titulo_id, institucion)
);

-- ---- datos iniciales ----
INSERT IGNORE INTO titulo_academico (nombre, nivel) VALUES
  ('Pregrado',        1),
  ('Especialización', 2),
  ('Maestría',        3),
  ('Doctorado',       4);
