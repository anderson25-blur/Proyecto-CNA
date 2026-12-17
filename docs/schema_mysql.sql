-- Esquema MySQL 8 del Sistema Web de Inscripción CNA.
-- Para una base nueva se recomienda iniciar la aplicación y dejar que Flyway
-- ejecute V1__initial_schema.sql y V2__catalogo_instituciones_educativas.sql.
-- Este archivo es una referencia DDL consolidada equivalente.

CREATE DATABASE IF NOT EXISTS cna_inscripciones
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cna_inscripciones;

CREATE TABLE IF NOT EXISTS postulantes (
  id BIGINT NOT NULL AUTO_INCREMENT,
  dni CHAR(8) NOT NULL,
  nombres VARCHAR(120) NOT NULL,
  apellidos VARCHAR(120) NOT NULL,
  colegio VARCHAR(180) NOT NULL,
  institucion_educativa_id BIGINT NULL,
  celular VARCHAR(9) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_postulante_dni (dni),
  KEY idx_postulante_institucion (institucion_educativa_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS instituciones_educativas (
  id BIGINT NOT NULL AUTO_INCREMENT,
  codigo_modular VARCHAR(7) NOT NULL,
  anexo VARCHAR(2) NOT NULL DEFAULT '0',
  codigo_local VARCHAR(6) NOT NULL,
  codigo_institucion VARCHAR(20) NULL,
  nombre VARCHAR(250) NOT NULL,
  nivel_modalidad VARCHAR(100) NULL,
  forma_atencion VARCHAR(100) NULL,
  tipo_gestion VARCHAR(100) NULL,
  dependencia VARCHAR(100) NULL,
  estado_padron VARCHAR(30) NULL,
  direccion VARCHAR(250) NULL,
  localidad VARCHAR(150) NULL,
  centro_poblado VARCHAR(150) NULL,
  area_geografica VARCHAR(60) NULL,
  departamento VARCHAR(100) NULL,
  provincia VARCHAR(100) NULL,
  distrito VARCHAR(100) NULL,
  ubigeo VARCHAR(6) NULL,
  ugel VARCHAR(150) NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_institucion_servicio_local (codigo_modular, anexo, codigo_local),
  KEY idx_institucion_nombre (nombre),
  KEY idx_institucion_ubicacion (departamento, provincia, distrito)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE postulantes
  ADD CONSTRAINT fk_postulante_institucion
  FOREIGN KEY (institucion_educativa_id)
  REFERENCES instituciones_educativas (id)
  ON UPDATE RESTRICT
  ON DELETE RESTRICT;

CREATE TABLE IF NOT EXISTS programas_estudio (
  id BIGINT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  descripcion VARCHAR(400) NULL,
  estado BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_programa_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS convocatorias (
  id BIGINT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  estado VARCHAR(20) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inscripciones (
  id BIGINT NOT NULL AUTO_INCREMENT,
  fecha DATETIME NOT NULL,
  estado VARCHAR(20) NOT NULL,
  postulante_id BIGINT NOT NULL,
  programa_id BIGINT NOT NULL,
  convocatoria_id BIGINT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_inscripcion_postulante_convocatoria (postulante_id, convocatoria_id),
  CONSTRAINT fk_inscripcion_postulante FOREIGN KEY (postulante_id) REFERENCES postulantes (id),
  CONSTRAINT fk_inscripcion_programa FOREIGN KEY (programa_id) REFERENCES programas_estudio (id),
  CONSTRAINT fk_inscripcion_convocatoria FOREIGN KEY (convocatoria_id) REFERENCES convocatorias (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT NOT NULL AUTO_INCREMENT,
  usuario VARCHAR(40) NOT NULL,
  password VARCHAR(255) NOT NULL,
  rol VARCHAR(30) NOT NULL,
  estado BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_usuario_usuario (usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
