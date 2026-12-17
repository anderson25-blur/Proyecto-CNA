# Sistema Web de Inscripción y Registro de Postulantes al CNA — IESTP "Andrés Avelino Cáceres Dorregaray"

Aplicación web para inscribir postulantes al Centro de Nivelación Académica del IESTP "Andrés Avelino Cáceres Dorregaray". La ficha pública consulta la identidad por DNI y utiliza un catálogo oficial de servicios educativos de ESCALE. El panel administrativo gestiona inscripciones, programas, convocatorias y usuarios según el rol.

**Aplicación desplegada:** <https://app-cna-c5e477.azurewebsites.net>

## Stack tecnológico

- **Frontend:** React 18, Vite 6, JavaScript y Tailwind CSS.
- **Backend:** Java 17 en Azure y Java 21 en desarrollo/imagen Docker, Spring Boot 3.4.
- **Arquitectura:** capas (\x60controller\x60, \x60service\x60, \x60repository\x60, \x60entity\x60), DTO, mappers y principios SOLID. La exportación a Excel y PDF usa Strategy.
- **Base de datos:** MySQL 8, JPA y migraciones versionadas con Flyway.
- **Seguridad:** Spring Security, JWT, BCrypt y RBAC (\x60ROLE_ADMIN\x60, \x60ROLE_OPERADOR\x60, \x60ROLE_CONSULTA\x60).
- **Identidad:** API RENIEC a través de Decolecta. La URL y el token solo se leen de variables de entorno.
- **Catálogo de procedencia:** Padrón de Servicios Educativos de ESCALE, con todos los niveles y modalidades publicados: educación básica, EBA, EBE, CETPRO y educación superior no universitaria.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| \x60backend/\x60 | API Spring Boot, seguridad, reportes, Flyway y pruebas. |
| \x60frontend/\x60 | Ficha pública con autocomplete y panel administrativo. |
| \x60docs/\x60 | Requerimientos, diagramas, manuales, modelo de datos y plan de pruebas. |
| \x60tools/\x60 | Importador del ZIP oficial de ESCALE a SQL idempotente. |
| \x60.github/workflows/\x60 | CI de backend/frontend/Docker y despliegue manual a Azure. |

## Ejecución local con Docker Compose

Requiere Docker Desktop con Compose:

\x60\x60\x60powershell
docker compose up --build -d
docker compose logs -f app
\x60\x60\x60

Abra <http://localhost:8080>. La aplicación inicia MySQL, ejecuta las migraciones Flyway y carga los datos iniciales de programas, convocatoria y usuarios. Las credenciales del archivo \x60compose.yaml\x60 son exclusivamente de desarrollo local; no deben reutilizarse en Azure ni en otro entorno compartido.

Para detener la aplicación sin borrar la base local:

\x60\x60\x60powershell
docker compose down
\x60\x60\x60

No agregue \x60-v\x60 a ese comando salvo que realmente desee eliminar el volumen local de MySQL.

## Cargar el catálogo oficial ESCALE

La tabla del catálogo se crea con la migración \x60V2__catalogo_instituciones_educativas.sql\x60, pero los registros oficiales deben importarse desde el ZIP publicado por ESCALE.

1. Descargue el padrón desde <https://escale.minedu.gob.pe/listadosrie/>. La versión inicial documentada es \x60Padron_web_20261203.zip\x60.
2. Instale las librerías del importador:

\x60\x60\x60powershell
py -m pip install openpyxl dbfread
\x60\x60\x60

3. Genere el SQL idempotente:

\x60\x60\x60powershell
py tools/import_escalepadron.py .\Padron_web_20261203.zip --output .\catalogo_escalepadron.sql --fecha-padron 2026-12-03
\x60\x60\x60

4. Revise y ejecute el archivo SQL contra la base CNA:

\x60\x60\x60powershell
Get-Content .\catalogo_escalepadron.sql | docker compose exec -T mysql mysql -ucna -pcna-local-password cna_inscripciones
\x60\x60\x60

Detalles, reglas de integridad y actualización del padrón: \x60docs/catalogo_instituciones_educativas.md\x60.

## Ejecución en desarrollo sin Docker

1. Cree la base \x60cna_inscripciones\x60 en MySQL 8.
2. Copie la plantilla y complete los valores reales. No suba ese archivo al repositorio.

\x60\x60\x60bash
cp .env.example .env
\x60\x60\x60

3. Cargue las variables y arranque el backend:

\x60\x60\x60bash
set -a && source .env && set +a
cd backend && mvn spring-boot:run
\x60\x60\x60

4. En otra terminal, arranque el frontend:

\x60\x60\x60bash
cd frontend && npm ci && npm run dev
\x60\x60\x60

5. Abra \x60http://localhost:5173\x60. Vite reenvía \x60/api\x60 al puerto 8080.

\x60.env.example\x60 solo trae marcadores. \x60RENIEC_API_TOKEN\x60, \x60DB_PASSWORD\x60 y \x60JWT_SECRET\x60 se definen en el entorno, nunca en el código.

## Migraciones de base de datos

- \x60V1__initial_schema.sql\x60: esquema base de CNA.
- \x60V2__catalogo_instituciones_educativas.sql\x60: tabla de servicios ESCALE y FK opcional de procedencia en postulantes.
- En una base existente sin historial Flyway se establece la línea base en versión 1 y se ejecuta V2.
- En una base nueva Flyway ejecuta V1 y V2.
- Hibernate trabaja con \x60ddl-auto: validate\x60; no se usa \x60update\x60 en producción.

Antes de desplegar en una base existente realice un respaldo. Los postulantes históricos conservan el texto de \x60colegio\x60; la nueva FK es nullable para no perder información.

## Verificación

\x60\x60\x60bash
mvn -B -f backend/pom.xml verify
cd frontend && npm ci && npm run build
docker build -t cna-inscripciones .
\x60\x60\x60

GitHub Actions ejecuta estas tres comprobaciones al abrir/actualizar un Pull Request hacia \x60main\x60.

## Despliegue Azure

El workflow \x60.github/workflows/deploy-azure.yml\x60 es manual y solo despliega desde \x60main\x60. Para habilitarlo, configura en GitHub:

- Repository variable \x60AZURE_WEBAPP_NAME\x60: nombre del App Service existente.
- Repository secret \x60AZURE_WEBAPP_PUBLISH_PROFILE\x60: perfil de publicación descargado desde Azure.

El workflow compila para Java 17, incorpora el build de React al JAR y publica el paquete. No crea recursos Azure ni modifica la base por fuera de las migraciones Flyway. Antes de ejecutar un despliegue, realiza un respaldo de MySQL y verifica las variables de conexión, RENIEC y JWT configuradas en App Service.

## Entregables en \x60docs/\x60

| N.º | Entregable | Archivo |
| --- | --- | --- |
| 1 | Requerimientos RF01–RF07 | \x60docs/requerimientos.md\x60 |
| 2 | Casos de uso | \x60docs/casos_de_uso.mmd\x60 |
| 3 | Diagrama de clases | \x60docs/diagrama_clases.mmd\x60 |
| 4 | Arquitectura en capas | \x60docs/arquitectura_capas.mmd\x60 |
| 5 | Modelo entidad-relación | \x60docs/modelo_er.mmd\x60 |
| 6 | Aplicación web | \x60frontend/\x60 |
| 7 | API en capas, SOLID y exportación | \x60backend/\x60 |
| 8 | RBAC y protección contra inyección SQL | \x60backend/src/main/java/pe/edu/aacd/cna/security/\x60, \x60InscripcionSpecification\x60 |
| 9 | DDL MySQL 8 y migraciones | \x60docs/schema_mysql.sql\x60, \x60backend/src/main/resources/db/migration/\x60 |
| 10 | Manuales técnicos y de usuario | \x60docs/manual_tecnico.md\x60, \x60docs/manual_usuario.md\x60 |
| 11 | Plan de pruebas funcionales | \x60docs/plan_pruebas_funcionales.md\x60 |
| 12 | Catálogo ESCALE y proceso de carga | \x60docs/catalogo_instituciones_educativas.md\x60, \x60tools/import_escalepadron.py\x60 |
| 13 | CI, Docker y despliegue manual Azure | \x60.github/workflows/\x60, \x60Dockerfile\x60, \x60compose.yaml\x60 |
