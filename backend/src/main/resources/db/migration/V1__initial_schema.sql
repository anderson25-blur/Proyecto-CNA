-- CNA initial relational schema. Applied to empty databases by Flyway.
CREATE TABLE postulantes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    dni CHAR(8) NOT NULL,
    nombres VARCHAR(120) NOT NULL,
    apellidos VARCHAR(120) NOT NULL,
    colegio VARCHAR(180) NOT NULL,
    celular VARCHAR(9) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_postulante_dni (dni)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE programas_estudio (
    id BIGINT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL,
    descripcion VARCHAR(400) NULL,
    estado BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_programa_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE convocatorias (
    id BIGINT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado VARCHAR(20) NOT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE inscripciones (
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

CREATE TABLE usuarios (
    id BIGINT NOT NULL AUTO_INCREMENT,
    usuario VARCHAR(40) NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol VARCHAR(30) NOT NULL,
    estado BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_usuario_usuario (usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
