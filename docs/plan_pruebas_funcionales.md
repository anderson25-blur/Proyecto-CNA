# Entregable 11. Plan de pruebas funcionales

Las pruebas automáticas están en:

- `InscripcionPublicaServiceTest`: registro válido con institución seleccionada, celular inválido, duplicado, convocatoria ausente, programa inactivo, institución inactiva, periodo vencido, escape de comodines `LIKE` y lista blanca de ordenamiento.
- `PublicInscripcionControllerTest`: MockMvc sobre la ficha pública. Rechaza DNI, celular e institución faltante, consulta un DNI de 8 dígitos, busca instituciones en el catálogo y crea una inscripción.
- `ReporteExportStrategyTest`: el mismo contrato de datos y metadatos (filtros y fecha de emisión) produce un `.xlsx` (cabecera ZIP `PK`) y un `.pdf` (cabecera `%PDF`); el PDF también se genera cuando no hay filas.

El flujo del catálogo cuenta con pruebas unitarias y de controlador. La cantidad final y el estado de ejecución se confirmarán con el workflow CI de GitHub Actions.

Ejecución: `mvn test` dentro de `backend`. No requiere MySQL porque los colaboradores se simulan y MockMvc se levanta en modo standalone.

## Casos manuales

| ID | Caso | Pasos | Resultado esperado |
| --- | --- | --- | --- |
| CP01 | DNI válido | En `/`, escribir un DNI real de 8 dígitos con el token RENIEC configurado. | Spinner y luego check verde con nombres recuperados. Toast de éxito. |
| CP02 | DNI con formato inválido | Enviar la ficha con DNI `12` y celular `123`. | HTTP 400 y mensajes por campo. La interfaz no navega a la constancia. |
| CP03 | DNI no encontrado | Consultar un DNI de 8 dígitos que RENIEC no reconoce. | Alerta en español. Los nombres siguen editables. |
| CP04 | RENIEC no disponible | Detener la red o usar un token vacío. | Mensaje 502/503, sin caída de la página. |
| CP05 | Inscripción correcta | Validar DNI, seleccionar una institución activa del catálogo ESCALE, completar celular `9########` y elegir un programa activo. | HTTP 201, constancia con código, botón de impresión y emblema. |
| CP06 | Duplicado | Repetir el mismo DNI en la convocatoria activa. | HTTP 409. No se crea una segunda fila. |
| CP07 | Fuera de periodo o sin convocatoria | Cerrar la convocatoria o mover sus fechas. | La ficha informa que no hay convocatoria activa o que está fuera de periodo. |
| CP08 | Login por rol | Entrar con `admin`, `operador` y `consulta`. | Cada uno ve solo su menú. La etiqueta de rol cambia de color. |
| CP09 | Operador | Editar y anular una inscripción. Intentar `DELETE`. | Edición y anulación correctas. El botón eliminar no aparece y el API responde 403. |
| CP10 | Consulta | Abrir inscripciones e intentar editar. Exportar PDF. | No hay botones de edición, anulación ni borrado. La exportación sí descarga. Un `PUT` manual responde 403. |
| CP11 | URL no permitida | Con `operador` o `consulta`, abrir `/admin/usuarios`. | Pantalla 403 Acceso denegado. |
| CP12 | SQLi en búsqueda | Buscar `%_' OR '1'='1` y también `fecha; drop table inscripciones` como `sortBy`. | La búsqueda se trata como texto. El orden inválido responde 422. Las tablas siguen intactas. |
| CP13 | Reportes | Exportar `xlsx` y `pdf` con un filtro. | Archivos descargables. El PDF muestra instituto, CNA y emblema. |
| CP14 | Último administrador | Intentar desactivar o borrar al único admin activo. | HTTP 422. La cuenta permanece. |
| CP15 | Programa con inscripciones | Eliminar un programa que ya fue elegido en una ficha. | No se borra. El mensaje sugiere desactivarlo. |
| CP16 | Dashboard | Entrar con cualquier rol después de registrar fichas. | Total Inscritos, Inscritos Hoy (hora de Lima), Programas Activos y Convocatoria Vigente coinciden con la base; barras, dona y 5 recientes visibles. |
| CP17 | Búsqueda instantánea | Escribir parte de un apellido sin pulsar botones. | La tabla se filtra en menos de medio segundo; **Limpiar** restablece todos los filtros. |
| CP18 | PDF con filtros | Filtrar por programa y exportar PDF. | Cabecera azul marino con escudo, fecha y hora de emisión, línea "Filtros aplicados: Programa: …", filas alternadas y "Total de registros: N" en el pie. |
| CP19 | Constancia imprimible | Registrar una ficha y pulsar **Imprimir constancia**. | La vista de impresión contiene solo la constancia con código, datos, firma y sello. **Nueva inscripción** limpia la ficha. |
| CP21 | Catálogo ESCALE | Buscar por nombre, código modular y localidad; probar niveles básicos, CEBA, CETPRO y educación superior no universitaria. | Se muestran servicios activos de todas las modalidades importadas, el usuario elige un registro y el backend almacena su ID oficial. Los servicios inactivos no se ofrecen para nuevas inscripciones. |
| CP20 | Menú responsivo | Contraer el menú en escritorio y abrirlo en un ancho de teléfono. | En escritorio queda solo con íconos y recuerda la preferencia; en móvil se abre como panel deslizable con fondo oscurecido. |

## Evidencia automática de SQLi

`escapaComodinesLikeAntesDeArmarElPatron` comprueba que `%` y `_` queden prefijados con `\`. `laListaBlancaRechazaOrdenamientosInyectados` rechaza nombres de columna y direcciones que no están en la lista blanca, y acepta `apellidos` mapeado al atributo `postulante.apellidos` sin copiar el texto del cliente dentro del SQL.
