# Entregable 1. Requerimientos

Sistema web de inscripción y registro de postulantes al Centro de Nivelación Académica (CNA) del Instituto de Educación Superior Tecnológico Público "Andrés Avelino Cáceres Dorregaray".

## 1. Objetivo

Permitir que un postulante registre su ficha en la convocatoria vigente, con apoyo de la consulta de identidad por DNI, y que el personal del CNA administre esas inscripciones según su rol.

## 2. Actores

| Actor | Descripción |
| --- | --- |
| Postulante | Persona que completa la ficha pública sin cuenta de usuario. |
| Administrador | Personal con control total del catálogo, los usuarios y las inscripciones. |
| Operador | Personal que atiende inscripciones: consulta, edición, anulación y reportes. |
| Consulta | Personal de solo lectura, con acceso a dashboard, búsqueda y exportación. |
| RENIEC (Decolecta) | Servicio externo que devuelve la identidad asociada a un DNI. |

## 3. Requerimientos funcionales

### RF01. Consulta de identidad por DNI

El postulante ingresa un DNI de 8 dígitos. El backend consulta RENIEC mediante `RestClient`, con el token en el encabezado `Authorization`. Si la respuesta es válida, la ficha muestra nombres y apellidos y un mensaje de identidad recuperada. Si el servicio responde 400, 404, 502 o 503, el sistema muestra un mensaje claro en español y permite completar los nombres de forma manual.

### RF02. Registro de inscripción en la convocatoria activa

La ficha pública solicita DNI, nombres, apellidos, una institución educativa seleccionada del catálogo oficial ESCALE, celular y programa de estudio. Solo se acepta un celular de 9 dígitos que empiece en 9. El registro se asocia a la convocatoria en estado `ACTIVA` y dentro de su rango de fechas. El estado inicial de la inscripción es `REGISTRADA`. Al finalizar se muestra una constancia digital imprimible con el emblema institucional y el código `CNA-######`.

### RF03. Control de duplicados

Un postulante no puede tener más de una inscripción en la misma convocatoria. La restricción se aplica en la regla de negocio y en la clave única `(postulante_id, convocatoria_id)`. Un segundo intento responde `409 Conflicto`.

### RF04. Bandeja administrativa de inscripciones

El personal autenticado puede listar, buscar y filtrar inscripciones por texto (DNI, nombres, apellidos o institución educativa), programa, convocatoria y estado. El ordenamiento solo acepta `fecha`, `estado`, `dni` y `apellidos`. Según el rol se puede ver el detalle, editar datos, anular o eliminar físicamente.

### RF05. Catálogos y usuarios

El administrador crea, edita y elimina programas de estudio, convocatorias y usuarios. Al activar una convocatoria, las demás pasan a `CERRADA`. No se puede dejar el sistema sin un administrador activo. Operador y consulta no ven estas pantallas.

### RF07. Catálogo oficial de servicios educativos

El sistema importa el Padrón de Servicios Educativos de ESCALE e incluye todos los servicios publicados: educación básica, Educación Básica Alternativa, Educación Básica Especial, educación técnico-productiva y educación superior no universitaria (pedagógica, artística y tecnológica). El buscador consulta por nombre, código modular, código de local, distrito o provincia y presenta coincidencias activas para selección. El backend guarda la referencia mediante `institucion_educativa_id`, no el texto ingresado.

### RF06. Dashboard y reportes

El dashboard muestra cuatro indicadores (Total Inscritos, Inscritos Hoy en hora de Lima, Programas Activos y Convocatoria Vigente), un gráfico de barras por programa, un gráfico de dona por estado y la lista de las cinco inscripciones más recientes. Los tres roles pueden exportar el resultado filtrado a Excel (`.xlsx`) y PDF (`.pdf`). El reporte incluye la fecha y hora de emisión, la descripción de los filtros aplicados y el total de registros.

## 4. Requerimientos no funcionales

| ID | Categoría | Criterio |
| --- | --- | --- |
| RNF01 | Seguridad | Sesión stateless con JWT, contraseñas con BCrypt y CSRF desactivado por no usar cookies de sesión. |
| RNF02 | RBAC | Tres roles (`ROLE_ADMIN`, `ROLE_OPERADOR`, `ROLE_CONSULTA`) aplicados en el menú, en las rutas del frontend y con `@PreAuthorize` en el backend. Una mutación no autorizada responde `403`. |
| RNF03 | Anti-SQLi | Sin concatenación de SQL o JPQL. Filtros con `Specification` y parámetros de Criteria API. Comodines `LIKE` escapados. `sortBy` contra lista blanca. |
| RNF04 | Validación | Jakarta Bean Validation en todos los DTO de entrada, incluido el patrón del DNI y del celular. |
| RNF05 | SOLID | Capas desacopladas, mappers dedicados, Strategy de exportación, clientes intercambiables e inyección por constructor. |
| RNF06 | Usabilidad | Interfaz en español, responsiva, con skeletons de carga, toasts, estados vacíos ilustrados y mensajes de error comprensibles. La ficha pública guía el proceso con un stepper de tres pasos que avanza solo, sello "Verificado RENIEC" y constancia imprimible. Paleta institucional azul marino y dorado; tipografías Outfit, Plus Jakarta Sans y JetBrains Mono con cifras tabulares. |
| RNF09 | Zona horaria | La JVM fija `America/Lima` al arrancar, de modo que las fechas de inscripción y el indicador "Inscritos Hoy" no dependen de la zona del servidor (Azure usa UTC). |
| RNF07 | Integridad | Integridad referencial en MySQL 8, migraciones versionadas Flyway y datos iniciales idempotentes. |
| RNF08 | Privacidad de secretos | URL y token de RENIEC solo por variables de entorno. `.env` permanece fuera de Git. |

## 5. Reglas de acceso

| Acción | Administrador | Operador | Consulta | Postulante |
| --- | --- | --- | --- | --- |
| Ficha pública y consulta DNI | Sí | Sí | Sí | Sí |
| Dashboard, búsqueda y exportación | Sí | Sí | Sí | No |
| Editar y anular inscripción | Sí | Sí | No | No |
| Eliminar inscripción | Sí | No | No | No |
| Programas, convocatorias y usuarios | Sí | No | No | No |

## 6. Fuera de alcance

El despliegue en Azure se documenta en la sección 11 del manual técnico. No se almacena un indicador persistente de verificación RENIEC: la constancia registra la ficha, y la verificación visual ocurre en el momento de la consulta.
