# Entregable 10a. Manual técnico

## 1. Arquitectura

El sistema usa arquitectura en capas:

`controller` recibe HTTP y valida el DTO. `service` aplica las reglas y depende solo de interfaces. `repository` accede a MySQL con Spring Data JPA. `mapper` convierte entidades a DTO, de modo que la API no expone el modelo JPA. `client` aísla RENIEC. `export` genera reportes. `security` emite y valida el JWT. `exception` unifica las respuestas de error.

El diagrama está en `docs/arquitectura_capas.mmd`.

### SOLID

| Principio | Dónde se cumple |
| --- | --- |
| SRP | El controlador no contiene reglas ni SQL. Cada mapper tiene una sola traducción. `GlobalExceptionHandler` concentra el JSON de error. |
| OCP | `ReporteExportStrategy` permite agregar un formato nuevo sin modificar a los existentes. `ReporteExportFactory` elige la implementación. |
| LSP | `DecolectaReniecClient` puede sustituirse por otra clase que implemente `IdentityProviderClient` y lance `ExternalServiceException`. Las estrategias de reporte lanzan `ExportException`. |
| ISP | Hay una interfaz por capacidad: inscripción pública, inscripción administrativa, programas, convocatorias, usuarios, identidad y autenticación. |
| DIP | Controladores y servicios reciben interfaces por constructor. No hay `@Autowired` en atributos. |

## 2. Controles contra inyección SQL

- No hay `createNativeQuery`, ni `String.format`, ni concatenación para armar SQL o JPQL.
- Los filtros dinámicos viven en `InscripcionSpecification` y usan la Criteria API. El texto viaja como parámetro del `like`.
- Antes de construir el patrón se escapan `%`, `_` y `\`.
- `sortBy` solo acepta `fecha`, `estado`, `dni` y `apellidos`. Cualquier otro valor, incluido un intento de inyección, responde `422`.
- Los DTO validan DNI (`^\d{8}$`) y celular (`^9\d{8}$`) antes de llegar al servicio.

## 3. Seguridad

- Spring Security stateless, JWT firmado con HMAC y contraseñas con BCrypt.
- `@EnableMethodSecurity` y `@PreAuthorize` en los métodos de administración.
- Las rutas de páginas, assets, `POST /api/auth/login` y `/api/public/**` son públicas.
- El resto de `/api/**` exige autenticación. Programas, convocatorias, usuarios y el borrado físico exigen `ROLE_ADMIN`.
- `SpaForwardController` devuelve `index.html` para `/login`, `/acceso-denegado` y `/admin/**`. No intercepta `/api/**` ni archivos con extensión.

## 4. Variables de entorno

Copie `.env.example` a `.env`. El archivo real ya está ignorado por Git.

| Variable | Uso |
| --- | --- |
| `RENIEC_API_URL` | URL con el marcador `{dni}`. No se escribe en el código. |
| `RENIEC_API_TOKEN` | Token Bearer. Solo en el entorno local o en el secreto del despliegue. |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Conexión MySQL 8. |
| `JWT_SECRET` | Clave HMAC de al menos 32 bytes. |
| `JWT_EXPIRATION_MS` | Vigencia del token. Por defecto, 8 horas. |
| `CORS_ORIGINS` | Orígenes permitidos, separados por coma. |
| `SERVER_PORT` | Puerto del backend. Por defecto, 8080. |

Spring Boot no lee `.env` por sí solo. Antes de arrancar el backend:

```bash
set -a
source .env
set +a
```

## 5. Base de datos local

```bash
docker run --name cna-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=cna_inscripciones \
  -e MYSQL_USER=cna \
  -e MYSQL_PASSWORD=cna \
  -p 3306:3306 -d mysql:8.4
```

Puede aplicar `docs/schema_mysql.sql` o dejar que Hibernate, con `ddl-auto: update`, cree el esquema y que `DataInitializer` cargue los datos de forma idempotente. En un entorno controlado conviene ejecutar el script y cambiar `ddl-auto` a `validate`.

La convocatoria sembrada se llama `CNA 2026-I` y permanece abierta hasta el 31 de marzo de 2027 para que la ficha pública pueda demostrarse después del cierre calendario del primer semestre.

## 6. Ejecución en desarrollo

Terminal 1, desde `cna-inscripciones/backend`, con las variables ya cargadas:

```bash
mvn spring-boot:run
```

Terminal 2, desde `cna-inscripciones/frontend`:

```bash
npm install
npm run dev
```

La ficha pública queda en `http://localhost:5173`. Vite reenvía `/api` al puerto 8080.

## 7. Verificación

```bash
cd backend && mvn test && mvn clean package -DskipTests
cd frontend && npm install && npm run build
```

## 8. Imagen Docker

El `Dockerfile` de la raíz compila el frontend, copia `dist` a `backend/src/main/resources/static` y empaqueta el JAR sobre un JRE 21. Para Azure (Java 17) se compila con `-Djava.version=17`; el código no usa APIs posteriores a Java 17.

```bash
docker build -t cna-inscripciones .
docker run --env-file .env -p 8080:8080 --network host cna-inscripciones
```

En ese modo el mismo origen sirve la SPA y la API. `--network host` es solo un ejemplo para alcanzar un MySQL publicado en el host; ajústelo a la red real. No incluya `.env` en la imagen: el `dockerignore` lo excluye.

## 9. Cuentas iniciales

| Usuario | Contraseña | Rol |
| --- | --- | --- |
| admin | AdminCna2026* | ROLE_ADMIN |
| operador | OperadorCna2026* | ROLE_OPERADOR |
| consulta | ConsultaCna2026* | ROLE_CONSULTA |

Son credenciales de demostración académica. Cámbielas antes de cualquier uso fuera del aula.

## 10. Respuestas de error

El cuerpo JSON tiene `status`, `error`, `message`, `path`, `timestamp` y, cuando aplica, `fieldErrors`. Los códigos usados son 400 (validación), 401 (credenciales), 403 (rol), 404 (no encontrado), 409 (duplicado), 422 (regla de negocio) y 502/503 (RENIEC).

## 11. Frontend y sistema visual

- **Librerías:** `lucide-react` (íconos), `framer-motion` (transiciones, drawer y modales), `recharts` (barras con degradado y dona), `sonner` (toasts), `canvas-confetti` (celebración al registrar), `clsx` + `tailwind-merge` mediante `src/utils/cn.js`.
- **Tipografías:** Outfit 500–800 para títulos, Plus Jakarta Sans 400–700 para texto y JetBrains Mono para DNI, códigos, fechas y cifras, con `font-variant-numeric: tabular-nums` (clase `num`).
- **Paleta (Tailwind):** `navy` `#0B1F3A` / `navy-mid` `#122D54` / `navy-royal` `#1D4ED8`; `gold` `#D97706` / `gold-soft` `#F59E0B` / `gold-pale` `#FEF3C7`; superficies `mist` `#F8FAFC` y blanco con borde `line` `#E2E8F0`; semánticos emerald, sky, amber y red.
- **Recursos locales** en `frontend/public/images`: `logo-cna.svg`, `hero-campus.svg`, `login-bg.svg`, `pattern-grid.svg`, `empty-state.svg` y `forbidden-403.svg`. Los íconos de WhatsApp, Excel, PDF y el sello "Verificado RENIEC" son componentes SVG en `components/common/Icons.jsx`. El PDF usa `backend/src/main/resources/images/logo-cna.png`, generado desde el SVG con `rsvg-convert -w 256 -h 256`.
- **Componentes compartidos:** `Modal`, `ConfirmModal`, `ConstanciaModal` (con reglas `@media print` sobre `#constancia-print`), `DataTable`, `EmptyState`, `Tooltip`, `Switch`, `PageHeader`, `StatCard` y `StatusBadge`. El hook `useCrudResource` concentra la carga, el guardado, el cambio de estado y el borrado de programas, convocatorias y usuarios; `useDebouncedValue` da la búsqueda instantánea.
- **Bundle:** `vite.config.js` separa `react`, `motion`, `charts` y `ui` en chunks (`manualChunks`), por lo que el build no emite advertencias de tamaño.

## 12. Despliegue en Azure

Todo vive en el grupo dedicado `rg-cna-inscripciones` de la suscripción **Azure for Students**. La política de la suscripción solo permite ciertas regiones y la única con MySQL Flexible B1ms disponible fue **chilecentral**. No se modifica ningún otro recurso de la cuenta.

| Recurso | Nombre | Configuración |
| --- | --- | --- |
| MySQL Flexible Server | `mysql-cna-c5e477` | MySQL 8.0, `Standard_B1ms` (Burstable), 20 GB, base `cna_db`, regla de firewall `AllowAzureServices` (0.0.0.0) y TLS obligatorio. |
| App Service Plan | `asp-cna-inscripciones` | Linux, B1. |
| Web App | `app-cna-c5e477` | Runtime `JAVA|17-java17`. URL: `https://app-cna-c5e477.azurewebsites.net`. |

**Configuración de la aplicación** (nombres; los valores reales solo existen en Azure y en `.azure-deploy.local`, ignorado por Git):

`SPRING_DATASOURCE_URL` (`jdbc:mysql://mysql-cna-c5e477.mysql.database.azure.com:3306/cna_db?useSSL=true&requireSSL=true&sslMode=REQUIRED&serverTimezone=America/Lima`), `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `RENIEC_API_URL`, `RENIEC_API_TOKEN`, `JWT_SECRET` (64+ caracteres), `SERVER_PORT=8080` y `WEBSITES_PORT=8080`. El comando de inicio es `java -jar /home/site/wwwroot/app.jar --server.port=8080`, para que el contenedor escuche donde App Service enruta el tráfico.

**Pasos de redespliegue:**

```bash
az account show --query name -o tsv          # debe decir "Azure for Students"
cd frontend && npm install && npm run build
rm -rf ../backend/src/main/resources/static/* && cp -r dist/. ../backend/src/main/resources/static/
cd ../backend && mvn -DskipTests -Djava.version=17 clean package
az webapp deploy -g rg-cna-inscripciones -n app-cna-c5e477 \
  --src-path target/cna-inscripciones.jar --type jar
az webapp log tail -g rg-cna-inscripciones -n app-cna-c5e477
```

**Conexión desde DBeaver:** host `mysql-cna-c5e477.mysql.database.azure.com`, puerto 3306, base `cna_db`, usuario `cnaadmin`, contraseña la de `.azure-deploy.local`, SSL obligatorio (`useSSL=true`, `requireSSL=true`). Antes agregue su IP pública: `az mysql flexible-server firewall-rule create -g rg-cna-inscripciones -n mysql-cna-c5e477 --rule-name MiIP --start-ip-address <IP> --end-ip-address <IP>`.

**Ahorro de créditos:**

```bash
az webapp stop  -g rg-cna-inscripciones -n app-cna-c5e477
az mysql flexible-server stop  -g rg-cna-inscripciones -n mysql-cna-c5e477
# reanudar
az mysql flexible-server start -g rg-cna-inscripciones -n mysql-cna-c5e477
az webapp start -g rg-cna-inscripciones -n app-cna-c5e477
```

Azure reinicia automáticamente un MySQL Flexible detenido después de 30 días.

## 13. Lista de verificación de la rúbrica

| Criterio | Evidencia |
| --- | --- |
| RF01 consulta DNI RENIEC | `GET /api/public/identidad/{dni}` → `DecolectaReniecClient`; sello "Verificado RENIEC" y nombres bloqueados en la ficha. |
| RF02 registro en convocatoria activa | `InscripcionPublicaServiceImpl` valida convocatoria vigente y programa activo; constancia `CNA-######`. |
| RF03 duplicados | `UNIQUE(postulante_id, convocatoria_id)` + `DuplicateResourceException` → 409. |
| RF04 bandeja administrativa | Búsqueda instantánea, filtros, orden por lista blanca, paginación, detalle, edición, anulación y borrado solo ADMIN. |
| RF05 catálogos y usuarios | CRUD de programas, convocatorias y usuarios con `ROLE_ADMIN`; protección del último administrador. |
| RF06 dashboard y reportes | 4 KPI, barras, dona, recientes; Excel y PDF con filtros, fecha de emisión y total. |
| Arquitectura en capas | `controller`, `service` (interfaces + `impl`), `repository`, `entity`, `dto`, `mapper`, `client`, `export`, `security`, `exception`, `config`. |
| SOLID | Tabla de la sección 1; Strategy + Factory para reportes; cliente RENIEC intercambiable; inyección por constructor. |
| Anti-SQLi | Criteria API, escape de comodines, lista blanca de orden; `search=' OR '1'='1` responde 200 sin filtrar datos ajenos. |
| Seguridad y RBAC | JWT + BCrypt, `@PreAuthorize`, rutas protegidas en React; `/api/admin/usuarios` 200 para admin y 403 para operador y consulta. |
| Modelo de datos | Exactamente 5 entidades: `Postulante`, `ProgramaEstudio`, `Convocatoria`, `Inscripcion`, `Usuario`. |
| Stack | React 18 + Vite en JavaScript (0 archivos `.ts`/`.tsx`), Tailwind, Spring Boot 3.4, MySQL 8. |
| Secretos | `.env` y `.azure-deploy.local` ignorados; el token RENIEC solo existe en variables de entorno. |
| Despliegue | Azure App Service + MySQL Flexible en `rg-cna-inscripciones`. |
