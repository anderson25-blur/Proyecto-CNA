# Entregable 10a. Manual técnico

## 1. Arquitectura

El sistema usa arquitectura en capas:

\x60controller\x60 recibe HTTP y valida el DTO. \x60service\x60 aplica las reglas y depende solo de interfaces. \x60repository\x60 accede a MySQL con Spring Data JPA. \x60mapper\x60 convierte entidades a DTO, de modo que la API no expone el modelo JPA. \x60client\x60 aísla RENIEC. \x60export\x60 genera reportes. \x60security\x60 emite y valida el JWT. \x60exception\x60 unifica las respuestas de error. El catálogo se implementa mediante \x60InstitucionEducativa\x60, su repositorio, servicio y endpoint público de búsqueda.

El diagrama está en \x60docs/arquitectura_capas.mmd\x60.

### SOLID

| Principio | Dónde se cumple |
| --- | --- |
| SRP | El controlador no contiene reglas ni SQL. Cada mapper tiene una sola traducción. \x60GlobalExceptionHandler\x60 concentra el JSON de error. |
| OCP | \x60ReporteExportStrategy\x60 permite agregar un formato nuevo sin modificar a los existentes. \x60ReporteExportFactory\x60 elige la implementación. |
| LSP | \x60DecolectaReniecClient\x60 puede sustituirse por otra clase que implemente \x60IdentityProviderClient\x60 y lance \x60ExternalServiceException\x60. Las estrategias de reporte lanzan \x60ExportException\x60. |
| ISP | Hay una interfaz por capacidad: inscripción pública, inscripción administrativa, instituciones educativas, programas, convocatorias, usuarios, identidad y autenticación. |
| DIP | Controladores y servicios reciben interfaces por constructor. No hay \x60@Autowired\x60 en atributos. |

## 2. Controles contra inyección SQL

- No hay \x60createNativeQuery\x60, ni \x60String.format\x60, ni concatenación para armar SQL o JPQL.
- Los filtros dinámicos de inscripciones viven en \x60InscripcionSpecification\x60 y usan Criteria API.
- La búsqueda del catálogo usa JPQL parametrizado con \x60@Param\x60; no concatena el término del usuario.
- \x60sortBy\x60 solo acepta \x60fecha\x60, \x60estado\x60, \x60dni\x60 y \x60apellidos\x60. Cualquier otro valor, incluido un intento de inyección, responde \x60422\x60.
- Los DTO validan DNI (\x60^\\d{8}$\x60) y celular (\x609\\d{8}$\x60) antes de llegar al servicio.

## 3. Seguridad

- Spring Security stateless, JWT firmado con HMAC y contraseñas con BCrypt.
- \x60@EnableMethodSecurity\x60 y \x60@PreAuthorize\x60 en los métodos de administración.
- Las rutas de páginas, assets, \x60POST /api/auth/login\x60 y \x60/api/public/**\x60 son públicas.
- El resto de \x60/api/**\x60 exige autenticación. Programas, convocatorias, usuarios y el borrado físico exigen \x60ROLE_ADMIN\x60.
- El endpoint \x60GET /api/public/instituciones?termino=\x60 entrega solo registros activos y limita la búsqueda a 15 resultados.
- \x60SpaForwardController\x60 devuelve \x60index.html\x60 para \x60/login\x60, \x60/acceso-denegado\x60 y \x60/admin/**\x60. No intercepta \x60/api/**\x60 ni archivos con extensión.

## 4. Variables de entorno

Copie \x60.env.example\x60 a \x60.env\x60. El archivo real ya está ignorado por Git.

| Variable | Uso |
| --- | --- |
| \x60RENIEC_API_URL\x60 | URL con el marcador \x60{dni}\x60. No se escribe en el código. |
| \x60RENIEC_API_TOKEN\x60 | Token Bearer. Solo en el entorno local o en el secreto del despliegue. |
| \x60DB_URL\x60, \x60DB_USERNAME\x60, \x60DB_PASSWORD\x60 | Conexión MySQL 8. |
| \x60JWT_SECRET\x60 | Clave HMAC de al menos 32 bytes. |
| \x60JWT_EXPIRATION_MS\x60 | Vigencia del token. Por defecto, 8 horas. |
| \x60CORS_ORIGINS\x60 | Orígenes permitidos, separados por coma. |
| \x60SERVER_PORT\x60 | Puerto del backend. Por defecto, 8080. |

Spring Boot no lee \x60.env\x60 por sí solo. Antes de arrancar el backend:

\x60\x60\x60bash
set -a
source .env
set +a
\x60\x60\x60

## 5. Base de datos y migraciones

En desarrollo local puede crear MySQL con:

\x60\x60\x60bash
docker run --name cna-mysql \\
  -e MYSQL_ROOT_PASSWORD=root \\
  -e MYSQL_DATABASE=cna_inscripciones \\
  -e MYSQL_USER=cna \\
  -e MYSQL_PASSWORD=cna \\
  -p 3306:3306 -d mysql:8.4
\x60\x60\x60

El esquema se administra con Flyway y no con generación automática de Hibernate:

| Migración | Contenido |
| --- | --- |
| \x60V1__initial_schema.sql\x60 | Tablas iniciales de postulantes, programas, convocatorias, inscripciones y usuarios. |
| \x60V2__catalogo_instituciones_educativas.sql\x60 | Catálogo de servicios ESCALE e incorporación de \x60postulantes.institucion_educativa_id\x60. |

En una base nueva Flyway aplica V1 y V2. En una base ya existente y sin historial Flyway, \x60baseline-on-migrate=true\x60 registra la versión 1 como línea base y aplica V2 sin volver a crear las tablas existentes. Hibernate usa \x60ddl-auto: validate\x60 para comprobar el modelo.

Antes de desplegar sobre una base existente, realice un respaldo. La migración conserva \x60postulantes.colegio\x60 y agrega una FK nullable, de modo que los registros históricos no se pierden. Las nuevas inscripciones guardan el ID de la institución del catálogo y sincronizan su nombre en el campo histórico \x60colegio\x60.

El DDL consolidado está en \x60docs/schema_mysql.sql\x60.

### Importación del padrón ESCALE

El catálogo contempla todos los servicios del padrón: educación básica, EBA, EBE, técnico-productiva (CETPRO) y educación superior no universitaria (pedagógica, artística y tecnológica). No se filtra por nivel/modalidad; solo se ofrecen para nuevas inscripciones los servicios cuyo estado en el padrón sea activo.

Fuente: Padrón de Servicios Educativos de ESCALE. La versión inicial documentada es \x60Padron_web_20261203.zip\x60, actualizada al 3 de diciembre de 2026.

Instale dependencias y genere un archivo SQL desde el ZIP oficial:

\x60\x60\x60powershell
py -m pip install openpyxl dbfread
py tools/import_escalepadron.py .\\Padron_web_20261203.zip --output .\\catalogo_escalepadron.sql --fecha-padron 2026-12-03
\x60\x60\x60

Revise el SQL y ejecútelo con una cuenta que tenga permiso de escritura sobre \x60instituciones_educativas\x60. El importador usa \x60INSERT ... ON DUPLICATE KEY UPDATE\x60 con la clave natural código modular + anexo + código de local, lo que permite actualizar datos sin cambiar los IDs de catálogo referenciados por postulantes. Guía completa: \x60docs/catalogo_instituciones_educativas.md\x60.

## 6. Ejecución en desarrollo

Terminal 1, desde \x60cna-inscripciones/backend\x60, con las variables ya cargadas:

\x60\x60\x60bash
mvn spring-boot:run
\x60\x60\x60

Terminal 2, desde \x60cna-inscripciones/frontend\x60:

\x60\x60\x60bash
npm ci
npm run dev
\x60\x60\x60

La ficha pública queda en \x60http://localhost:5173\x60. Vite reenvía \x60/api\x60 al puerto 8080.

## 7. Verificación

\x60\x60\x60bash
mvn -B -f backend/pom.xml verify
cd frontend && npm ci && npm run build
docker build -t cna-inscripciones .
\x60\x60\x60

El workflow \x60.github/workflows/ci.yml\x60 ejecuta pruebas Maven, build de Vite y build de Docker al actualizar la rama o abrir un Pull Request hacia \x60main\x60.

## 8. Docker

El \x60Dockerfile\x60 de la raíz usa Node 22 para compilar React, Maven/Temurin 21 para empaquetar Spring Boot y Temurin JRE 21 para ejecutar el JAR. \x60compose.yaml\x60 levanta MySQL 8.4 y la aplicación en el puerto 8080:

\x60\x60\x60powershell
docker compose up --build -d
docker compose logs -f app
\x60\x60\x60

Abra \x60http://localhost:8080\x60. Los datos persisten en el volumen \x60cna_mysql_data\x60. Para detener sin borrar datos:

\x60\x60\x60powershell
docker compose down
\x60\x60\x60

No incluya variables o credenciales reales en la imagen. Los valores del Compose son exclusivos para desarrollo local.

## 9. Cuentas iniciales

| Usuario | Contraseña | Rol |
| --- | --- | --- |
| admin | AdminCna2026* | ROLE_ADMIN |
| operador | OperadorCna2026* | ROLE_OPERADOR |
| consulta | ConsultaCna2026* | ROLE_CONSULTA |

Son credenciales de demostración académica. Cámbielas antes de cualquier uso fuera del aula.

## 10. Respuestas de error

El cuerpo JSON tiene \x60status\x60, \x60error\x60, \x60message\x60, \x60path\x60, \x60timestamp\x60 y, cuando aplica, \x60fieldErrors\x60. Los códigos usados son 400 (validación), 401 (credenciales), 403 (rol), 404 (no encontrado), 409 (duplicado), 422 (regla de negocio) y 502/503 (RENIEC).

## 11. Frontend y sistema visual

- **Librerías:** \x60lucide-react\x60 (íconos), \x60framer-motion\x60 (transiciones, drawer y modales), \x60recharts\x60 (barras con degradado y dona), \x60sonner\x60 (toasts), \x60canvas-confetti\x60 (celebración al registrar), \x60clsx\x60 + \x60tailwind-merge\x60 mediante \x60src/utils/cn.js\x60.
- **Tipografías:** Outfit 500–800 para títulos, Plus Jakarta Sans 400–700 para texto y JetBrains Mono para DNI, códigos, fechas y cifras.
- **Paleta (Tailwind):** \x60navy\x60 \x60#0B1F3A\x60 / \x60navy-mid\x60 \x60#122D54\x60 / \x60navy-royal\x60 \x60#1D4ED8\x60; \x60gold\x60 \x60#D97706\x60 / \x60gold-soft\x60 \x60#F59E0B\x60 / \x60gold-pale\x60 \x60#FEF3C7\x60; superficies \x60mist\x60 \x60#F8FAFC\x60 y blanco con borde \x60line\x60 \x60#E2E8F0\x60.
- **Componentes compartidos:** \x60Modal\x60, \x60ConfirmModal\x60, \x60ConstanciaModal\x60, \x60InstitutionAutocomplete\x60, \x60DataTable\x60, \x60EmptyState\x60, \x60Tooltip\x60, \x60Switch\x60, \x60PageHeader\x60, \x60StatCard\x60 y \x60StatusBadge\x60.

## 12. Despliegue en Azure

Todo vive en el grupo dedicado \x60rg-cna-inscripciones\x60 de la suscripción **Azure for Students**. La política de la suscripción solo permite ciertas regiones y la única con MySQL Flexible B1ms disponible fue **chilecentral**.

| Recurso | Nombre | Configuración |
| --- | --- | --- |
| MySQL Flexible Server | \x60mysql-cna-c5e477\x60 | MySQL 8.0, \x60Standard_B1ms\x60 (Burstable), 20 GB, base \x60cna_db\x60 y TLS obligatorio. |
| App Service Plan | \x60asp-cna-inscripciones\x60 | Linux, B1. |
| Web App | \x60app-cna-c5e477\x60 | Runtime \x60JAVA|17-java17\x60. URL: \x60https://app-cna-c5e477.azurewebsites.net\x60. |

**Configuración de la aplicación** (los valores reales solo existen en Azure y en \x60.azure-deploy.local\x60, ignorado por Git):

\x60SPRING_DATASOURCE_URL\x60 (conexión TLS a MySQL Flexible), \x60SPRING_DATASOURCE_USERNAME\x60, \x60SPRING_DATASOURCE_PASSWORD\x60, \x60RENIEC_API_URL\x60, \x60RENIEC_API_TOKEN\x60, \x60JWT_SECRET\x60 (64+ caracteres), \x60SERVER_PORT=8080\x60 y \x60WEBSITES_PORT=8080\x60.

### Redespliegue manual

Antes de actualizar un entorno con datos reales, exporte un respaldo de la base MySQL y confirme los valores de configuración de App Service.

\x60\x60\x60bash
az account show --query name -o tsv
cd frontend && npm ci && npm run build
mkdir -p ../backend/src/main/resources/static
cp -R dist/. ../backend/src/main/resources/static/
cd ../backend && mvn -Djava.version=17 clean package
az webapp deploy -g rg-cna-inscripciones -n app-cna-c5e477 \\
  --src-path target/cna-inscripciones.jar --type jar
az webapp log tail -g rg-cna-inscripciones -n app-cna-c5e477
\x60\x60\x60

Al arrancar la nueva versión, Flyway detecta el esquema existente, establece la línea base 1 y ejecuta la migración V2. Revise los logs de inicio para confirmar que la migración terminó correctamente.

### Despliegue manual desde GitHub Actions

El workflow \x60.github/workflows/deploy-azure.yml\x60 solo permite desplegar cuando se ejecuta manualmente desde \x60main\x60. Requiere configurar en GitHub:

- Variable de repositorio \x60AZURE_WEBAPP_NAME\x60.
- Secret \x60AZURE_WEBAPP_PUBLISH_PROFILE\x60 con el perfil de publicación del App Service.

El workflow compila para Java 17, integra el build React en el JAR y publica el paquete. No crea recursos Azure. No active el despliegue hasta revisar el Pull Request, contar con respaldo y verificar la configuración de la aplicación.

**Conexión desde DBeaver:** host \x60mysql-cna-c5e477.mysql.database.azure.com\x60, puerto 3306, base \x60cna_db\x60, usuario \x60cnaadmin\x60, contraseña la de \x60.azure-deploy.local\x60, SSL obligatorio.

**Ahorro de créditos:**

\x60\x60\x60bash
az webapp stop  -g rg-cna-inscripciones -n app-cna-c5e477
az mysql flexible-server stop  -g rg-cna-inscripciones -n mysql-cna-c5e477
# reanudar
az mysql flexible-server start -g rg-cna-inscripciones -n mysql-cna-c5e477
az webapp start -g rg-cna-inscripciones -n app-cna-c5e477
\x60\x60\x60

Azure reinicia automáticamente un MySQL Flexible detenido después de 30 días.

## 13. Lista de verificación de la rúbrica

| Criterio | Evidencia |
| --- | --- |
| RF01 consulta DNI RENIEC | \x60GET /api/public/identidad/{dni}\x60 → \x60DecolectaReniecClient\x60; sello "Verificado RENIEC". |
| RF02 registro en convocatoria activa | \x60InscripcionPublicaServiceImpl\x60 valida convocatoria, programa e institución activa; constancia \x60CNA-######\x60. |
| RF03 duplicados | \x60UNIQUE(postulante_id, convocatoria_id)\x60 + \x60DuplicateResourceException\x60 → 409. |
| RF04 bandeja administrativa | Búsqueda, filtros, paginación, detalle, edición y anulación. |
| RF05 catálogos y usuarios | CRUD de programas, convocatorias y usuarios con \x60ROLE_ADMIN\x60. |
| RF06 dashboard y reportes | 4 KPI, barras, dona, recientes; Excel y PDF con filtros. |
| RF07 catálogo ESCALE | \x60GET /api/public/instituciones\x60, entidad relacionada con postulantes, importación idempotente y servicios activos de todos los niveles y modalidades. |
| Arquitectura en capas | \x60controller\x60, \x60service\x60, \x60repository\x60, \x60entity\x60, \x60dto\x60, \x60mapper\x60, \x60client\x60, \x60export\x60, \x60security\x60, \x60exception\x60. |
| Modelo de datos | Seis entidades principales: \x60InstitucionEducativa\x60, \x60Postulante\x60, \x60ProgramaEstudio\x60, \x60Convocatoria\x60, \x60Inscripcion\x60, \x60Usuario\x60. |
| CI / CD | GitHub Actions valida Maven, Vite y Docker; despliegue Azure manual desde \x60main\x60. |
