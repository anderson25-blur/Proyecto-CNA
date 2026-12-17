# Catálogo de servicios educativos ESCALE

## Alcance

El catálogo conserva los servicios educativos incluidos en el Padrón de Servicios Educativos del MINEDU: educación básica, Educación Básica Alternativa, Educación Básica Especial, educación técnico-productiva y educación superior no universitaria (pedagógica, artística y tecnológica). No se restringe la búsqueda por nivel o modalidad.

El formulario público permite buscar por nombre, código modular, código de local, distrito o provincia. La búsqueda devuelve hasta 15 coincidencias activas para que el usuario seleccione un registro identificado; el backend recibe el ID de la institución, no el texto libre.

## Fuente y versión

Fuente oficial: [Padrón de Servicios Educativos — ESCALE](https://escale.minedu.gob.pe/listadosrie/).

Versión usada para la primera carga: `Padron_web_20261203.zip`, con servicios y programas educativos actualizados al 3 de diciembre de 2026 y publicado el 10 de diciembre de 2026. ESCALE indica que los datos de ubicación del servicio provienen de las DRE/GRE y UGEL. Debe mantenerse la fecha de actualización visible en la documentación cuando se realicen nuevas cargas.

## Pasos de instalación

1. Realice una copia de seguridad de la base de datos CNA.
2. Descargue el ZIP desde la página oficial de ESCALE.
3. Ejecute la migración Flyway al iniciar la versión actualizada. Para una base preexistente, la aplicación establece una línea base en versión 1 y ejecuta la V2; para una base nueva ejecuta V1 y V2.
4. Instale las dependencias del importador:

```powershell
py -m pip install openpyxl dbfread
```

5. Genere el SQL de carga:

```powershell
py tools/import_escalepadron.py .\Padron_web_20261203.zip --output .\catalogo_escalepadron.sql --fecha-padron 2026-12-03
```

6. Revise el SQL generado y ejecútelo contra la base CNA:

```powershell
mysql --default-character-set=utf8mb4 -u cna -p cna_inscripciones < .\catalogo_escalepadron.sql
```

El archivo generado usa `INSERT ... ON DUPLICATE KEY UPDATE` con la clave natural código modular + anexo + código de local, por lo que se puede volver a ejecutar para actualizar registros sin cambiar los IDs vinculados a postulantes.

## Reglas de integridad

- El código modular, el anexo y el código de local identifican cada servicio/local del catálogo.
- Los códigos se conservan como texto para no perder ceros iniciales.
- Solo los servicios marcados como activos en el padrón se muestran como opción seleccionable.
- Los servicios inactivos se conservan en la tabla para trazabilidad, pero no aparecen en la búsqueda pública.
- Los registros históricos conservan `postulantes.colegio`; la nueva FK `institucion_educativa_id` es nullable para no romper datos preexistentes.
- Las nuevas inscripciones guardan el ID oficial y sincronizan el nombre en la columna histórica `colegio`.

## Actualización del padrón

Descargue una nueva versión desde ESCALE, genere otro SQL y ejecútelo de la misma manera. Compruebe previamente los nombres de columnas si el formato oficial cambia. No elimine los registros antiguos: marque como inactivos los servicios que ya no estén activos mediante el padrón publicado, manteniendo los vínculos históricos.
