-- Entregable 9. Esquema MySQL 8 del sistema de inscripciones del CNA.
-- Las contraseñas son hashes BCrypt de las cuentas de demostración.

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
  celular VARCHAR(9) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_postulante_dni (dni)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS programas_estudio (
  id BIGINT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  descripcion VARCHAR(400) NULL,
  estado BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_programa_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS convocatorias (
  id BIGINT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  estado VARCHAR(20) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT NOT NULL AUTO_INCREMENT,
  usuario VARCHAR(40) NOT NULL,
  password VARCHAR(80) NOT NULL,
  rol VARCHAR(30) NOT NULL,
  estado BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_usuario_usuario (usuario)
) ENGINE=InnoDB;

INSERT INTO programas_estudio (nombre, descripcion, estado)
SELECT 'Computación e Informática',
       'Formación tecnológica en desarrollo de software, redes y soporte de sistemas de información.',
       TRUE
WHERE NOT EXISTS (SELECT 1 FROM programas_estudio WHERE nombre = 'Computación e Informática');

INSERT INTO programas_estudio (nombre, descripcion, estado)
SELECT 'Administración de Empresas',
       'Gestión organizacional, emprendimiento y procesos administrativos para el sector productivo.',
       TRUE
WHERE NOT EXISTS (SELECT 1 FROM programas_estudio WHERE nombre = 'Administración de Empresas');

INSERT INTO programas_estudio (nombre, descripcion, estado)
SELECT 'Enfermería Técnica',
       'Cuidado integral de la persona, promoción de la salud y apoyo asistencial en servicios de salud.',
       TRUE
WHERE NOT EXISTS (SELECT 1 FROM programas_estudio WHERE nombre = 'Enfermería Técnica');

INSERT INTO programas_estudio (nombre, descripcion, estado)
SELECT 'Contabilidad',
       'Registro contable, tributación y análisis financiero para organizaciones públicas y privadas.',
       TRUE
WHERE NOT EXISTS (SELECT 1 FROM programas_estudio WHERE nombre = 'Contabilidad');

INSERT INTO programas_estudio (nombre, descripcion, estado)
SELECT 'Mecánica Automotriz',
       'Diagnóstico, mantenimiento y reparación de sistemas automotrices.',
       TRUE
WHERE NOT EXISTS (SELECT 1 FROM programas_estudio WHERE nombre = 'Mecánica Automotriz');

INSERT INTO convocatorias (nombre, fecha_inicio, fecha_fin, estado)
SELECT 'CNA 2026-I', '2026-01-05', '2027-03-31', 'ACTIVA'
WHERE NOT EXISTS (SELECT 1 FROM convocatorias WHERE nombre = 'CNA 2026-I');

INSERT INTO usuarios (usuario, password, rol, estado)
SELECT 'admin', '$2a$10$wFsx/5HhGDhWiycDCsbXKuVtntGWPY.JxgdFAxcUQnpN8o.dfvJvC', 'ROLE_ADMIN', TRUE
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE usuario = 'admin');

INSERT INTO usuarios (usuario, password, rol, estado)
SELECT 'operador', '$2a$10$NjlNF5KDj4EtnmF5Wo8.U.0OYiMY77EKt4a5PyrFZYVoM78/m3ZMa', 'ROLE_OPERADOR', TRUE
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE usuario = 'operador');

INSERT INTO usuarios (usuario, password, rol, estado)
SELECT 'consulta', '$2a$10$0GAXnzrgmm.VAdfCojTJV.ixKde1TZO3e9qCrwoCW8QNlbsR0Jecy', 'ROLE_CONSULTA', TRUE
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE usuario = 'consulta');
