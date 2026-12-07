# Reportes Misioneros — Iglesia Refugio de Jehová

Sistema para que los grupos misioneros reporten sus visitas a las filiales (El Sauce, El Pital, La Tekera…) desde el celular, incluso sin señal.

## Páginas

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Inicio de sesión |
| `grupo.html` | Encargados de grupo: nuevo reporte, historial, PDF, WhatsApp y asistencia del equipo |
| `admin.html` | Administrador: resumen con gráficas, reportes con filtros, PDF/Excel, grupos, filiales, usuarios y ajustes |
| `configurar.html` | Configuración inicial (se usa una sola vez) |
| `app.js` / `informes.js` | Conexión a Firebase, sesión, PDF, Excel y WhatsApp |
| `sw.js` | Permite abrir la app sin conexión |

Las páginas viejas (`dashboard-admin.html`, `reporte-grupo.html`, `reportes-misiones.html`) solo redirigen a las nuevas.
Los archivos anteriores quedaron en `_archivo_antiguo/` (no se publican).

## Pasos para publicar (una sola vez)

Hazlos en este orden y sin dejar pasar mucho tiempo entre el paso 2 y el paso 4.

1. **Activar el inicio de sesión con contraseña en Firebase**
   Entra a https://console.firebase.google.com → proyecto **reporte2027** → *Authentication* → *Comenzar* →
   pestaña *Sign-in method* → *Correo electrónico/contraseña* → **Habilitar** → Guardar.
   (Los usuarios no necesitan correo real; el sistema lo maneja por dentro.)

2. **Publicar la página y las reglas de seguridad**
   En PowerShell, dentro de esta carpeta:
   ```
   firebase deploy --project reporte2027 --only "hosting,firestore:rules"
   ```
   o ejecuta `deploy.ps1`.

3. **Abrir** `https://reporte2027.web.app/configurar.html`

4. **Crear las cuentas** con el botón *Crear cuentas y terminar*. Ya vienen llenas con los mismos usuarios y contraseñas de antes:

   | Usuario | Contraseña | Grupo |
   |---|---|---|
   | administrador | admin2026 | Administrador |
   | pastor_denis | denis2027 | Grupo N°1 |
   | pastor_cesar | cesar2027 | Grupo N°2 |
   | damaris_mayora | damaris2027 | Grupo N°3 |

5. Entra al panel. Los reportes anteriores se actualizan solos la primera vez que abres el panel.

## Probar sin internet (modo demostración)

Abre `index.html?demo=1`. Usa los mismos usuarios y contraseñas de la tabla de arriba.
Los datos de prueba se guardan solo en ese navegador. Para salir del modo demo abre `index.html?demo=0`.

## Qué incluye cada reporte

- Filial, fecha, tipo de actividad, predicador, tema y cita bíblica
- Asistencia (adultos y niños) y ofrenda recolectada
- Personas nuevas y decisiones de fe (primera vez, aceptó a Cristo, reconciliación, quiere bautizarse) con teléfono para seguimiento
- Asistencia del equipo, actividad realizada, próxima visita (fecha y actividad), visitas a hermanos y observaciones
- Peticiones de oración, que pasan a la **lista de oración** del grupo y del administrador
- Hasta 3 fotos (se reducen solas)

El encargado puede **corregir** su reporte durante 24 horas, mientras no esté revisado. El administrador marca cada
reporte como **revisado** y puede dejar un comentario que el grupo ve.

En el panel: gráficas por mes, agenda de próximas visitas, avisos (reportes sin revisar, grupos sin reportar, filiales
sin visita), **informe mensual** en PDF comparado con el mes anterior, PDF consolidado y **Excel** con varias hojas.

## Avisos al celular

En el panel, **Ajustes → Avisos al celular**, el administrador elige cómo recibir un mensaje automático cada vez que un
grupo envía su reporte: Telegram (con un bot propio), notificación con la app ntfy, o WhatsApp por CallMeBot. El
mensaje lo envía el teléfono del grupo cuando el reporte llega al sistema; si reportó sin señal, sale al volver la conexión.

## Seguridad

- Las contraseñas ya no están en el código. Las maneja Firebase Authentication.
- Cada encargado solo puede ver, crear y eliminar reportes de su grupo.
- Solo el administrador cambia grupos, filiales, usuarios y contraseñas.
- Para poder cambiar contraseñas de otros desde el panel (sin pagar el plan Blaze), el sistema guarda una copia de la
  contraseña de cada encargado en la colección `credenciales`, que **solo el administrador puede leer**.

## Sin señal en la filial

El reporte se guarda en el teléfono y se envía solo cuando vuelve la conexión. En la lista aparece como
"Pendiente de envío" hasta que llega al sistema. Lo que se va escribiendo en el formulario también se guarda como borrador.
