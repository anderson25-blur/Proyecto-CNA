-- Migración manual V2: catálogo de instituciones educativas de ESCALE.
-- Antes de ejecutar: realizar un respaldo de la base de datos cna_inscripciones.
-- Ejecutar una sola vez sobre una base existente. No elimina ni modifica el texto
-- histórico de postulantes.colegio.

USE cna_inscripciones;

CREATE TABLE instituciones_educativas (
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
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

ALTER TABLE postulantes
    ADD COLUMN institucion_educativa_id BIGINT NULL AFTER colegio,
    ADD KEY idx_postulante_institucion (institucion_educativa_id),
    ADD CONSTRAINT fk_postulante_institucion
        FOREIGN KEY (institucion_educativa_id)
        REFERENCES instituciones_educativas (id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT;

-- Los registros históricos conservan su columna colegio y quedan con
-- institucion_educativa_id = NULL hasta que se asocien a un registro oficial.
