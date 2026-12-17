# Entregable 10b. Manual de usuario

## 1. Ficha pública

1. Abra la raíz del sitio. La cabecera muestra el escudo, la insignia animada de la convocatoria (`CNA 2026-I`) y el botón **Acceso Administrativo**.
2. La columna izquierda presenta la ilustración del campus, los beneficios, el stepper de tres pasos y la tarjeta de canales de atención.
3. En la ficha escriba su DNI en el campo grande. El contador `0/8` indica cuántos dígitos faltan.
4. Al completar los 8 dígitos el sistema consulta RENIEC. Mientras tanto, los campos de nombres muestran una animación de carga.
5. Si RENIEC responde, aparece el sello verde **Verificado RENIEC** y los nombres y apellidos quedan bloqueados (ícono de candado). El stepper marca los dos primeros pasos.
6. Si la consulta falla, verá una alerta roja con el motivo. Revise el DNI e inténtelo nuevamente; el registro público requiere validar la identidad.
7. Busque la institución de procedencia por nombre, código modular o localidad. Escriba al menos dos caracteres y elija una coincidencia del catálogo oficial ESCALE. El catálogo incluye servicios de educación básica, técnico-productiva y superior no universitaria. Después complete el celular de WhatsApp (el prefijo `+51` ya está puesto; escriba 9 dígitos que empiecen con 9) y el programa. El selector indica cuántos programas hay disponibles.
8. Pulse **Registrar inscripción**. Verá una animación de confeti y la constancia digital.
9. En la constancia use **Imprimir constancia**: la impresión muestra solo el documento, con espacio para firma y sello. Conserve el código `CNA-######`.
10. **Nueva inscripción** limpia la ficha y deja el cursor en el DNI para el siguiente postulante.

No puede inscribir el mismo DNI dos veces en la convocatoria activa. El sistema le indicará el conflicto.

## 2. Inicio de sesión del personal

1. Pulse **Acceso Administrativo** o entre a `/login`.
2. Escriba usuario y contraseña. El ícono del ojo muestra u oculta la contraseña. En la tarjeta **Cuentas de demostración** puede pulsar una cuenta para rellenar el formulario.
3. El sistema abre el dashboard. La barra superior muestra el título de la página, la ruta, la fecha, sus iniciales y una etiqueta de color según el rol.
4. El menú lateral oscuro solo lista las páginas de su rol; la página actual se marca con una barra dorada. En escritorio, **Contraer** reduce el menú a íconos y la preferencia se recuerda. En el teléfono, el menú se abre como panel deslizable con el botón de menú.

Cuentas de demostración:

| Usuario | Contraseña | Qué puede hacer |
| --- | --- | --- |
| admin | AdminCna2026* | Todo el panel, incluido borrar inscripciones y administrar catálogos. |
| operador | OperadorCna2026* | Dashboard e inscripciones: ver, editar, anular y exportar. |
| consulta | ConsultaCna2026* | Dashboard e inscripciones en solo lectura, más exportación. |

## 3. Dashboard

Las cuatro tarjetas muestran **Total Inscritos**, **Inscritos Hoy** (según la hora de Lima), **Programas Activos** y **Convocatoria Vigente**. El gráfico de barras compara los inscritos por programa y la dona muestra la distribución por estado, con el total al centro. Debajo aparecen las cinco inscripciones más recientes. Si todavía no hay fichas, cada bloque lo indica con un mensaje en lugar de un gráfico vacío.

## 4. Inscripciones

1. La búsqueda es instantánea: escriba un DNI, nombre o apellido y la tabla se actualiza sola.
2. Combine los filtros de programa, estado y convocatoria. **Limpiar** los restablece.
3. Pulse los encabezados **Postulante**, **DNI**, **Estado** o **Fecha** para ordenar; un segundo clic invierte el orden.
4. La tabla muestra código, iniciales del postulante, DNI, programa, estado con color y fecha. Al pie verá el rango mostrado, el total y la paginación.
5. El ícono de ojo abre el **detalle**. Desde ahí puede ver la constancia o pasar a editar.
6. Si su rol lo permite, el lápiz edita nombres, apellidos, institución educativa (seleccionada del catálogo), celular, programa y estado (`REGISTRADA` o `VERIFICADA`). El DNI no cambia. Una ficha anulada no se edita.
7. Anular pide confirmación y deja la ficha en `ANULADA`.
8. Solo el administrador ve el ícono de eliminar (papelera), que borra el registro de forma definitiva tras confirmar.
9. **Excel** (verde) y **PDF** (granate) descargan el reporte con los filtros activos. El PDF tiene cabecera azul marino con el escudo, la fecha y hora de emisión, la línea de filtros aplicados, filas alternadas y el total de registros en el pie de cada página.

Si un usuario de consulta intenta una modificación, el backend responde que no tiene permiso y la interfaz muestra el mensaje. Si escribe a mano `/admin/programas`, `/admin/convocatorias` o `/admin/usuarios`, verá la página **Acceso restringido** (403).

## 5. Programas, convocatorias y usuarios

Estas pantallas solo aparecen para el administrador.

- **Programas:** alta, edición y baja. El interruptor de la tabla activa o desactiva el programa al instante. Si el programa ya tiene inscripciones, no se elimina; desactívelo para que no salga en la ficha pública.
- **Convocatorias:** nombre, fechas de inicio y fin (con la duración calculada) y el interruptor **Convocatoria activa**. Al activar una, las otras se cierran. La fecha de fin no puede ser anterior al inicio.
- **Usuarios:** usuario, contraseña (con botón para mostrarla), rol elegido en tarjetas con su descripción y el interruptor **Cuenta activa**. Al editar, deje la contraseña en blanco si no desea cambiarla. El sistema no permite quitar al último administrador activo.

## 6. Cierre de sesión

Use **Salir** en la barra superior. La sesión del navegador se descarta y volverá al login.
