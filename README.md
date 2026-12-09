# Formularios de permisos – TIC'S Medilab

Aplicación web para llenar los formularios de permisos de cada sistema, marcar las casillas con ✓ o ✗, firmar en pantalla (tablet, celular o mouse), descargar el PDF y enviar un informe con el PDF adjunto por correo.

| Pestaña | Qué hace |
|---|---|
| **Ingreso de personal** (inicio) | Ficha MMP-001: datos personales, vinculación (a rol o servicios profesionales / facturación), datos bancarios, servicios (parqueadero con dispositivo, número, fecha y forma de pago automática: rol → descuento en rol, servicios profesionales → pago en ventanilla; ascensor con número y fecha de entrega de tarjeta) y casillas de sistemas que se despliegan: Mi Médico Plus, Avalab, PACS Eden, Registro biométrico (solo a rol) y Controles de acceso. Genera un solo PDF con todo. |
| Mi Médico Plus | Perfiles, secciones y módulos |
| Avalab (Laboratorio) | Grupo y características del usuario |
| PACS (Imagen) | Picture Archiving and Communication System – Eden Admin |
| Control de accesos (ZKTeco) | Puertas SenseFace 2A |
| Reloj biométrico | Registro de asistencia |

Las marcas hechas en la ficha de ingreso son las mismas de cada pestaña: si se necesita el formulario de un solo sistema, se abre su pestaña y se genera.

## Estructura

```
public/                 ← lo que se publica
  index.html            página
  app.js                lógica, firmas y generación del PDF
  data.js               CATÁLOGO de formularios (perfiles, secciones, módulos)
  logo.png
netlify/functions/
  enviar.mjs            envía el correo con el PDF adjunto (Gmail)
netlify.toml            configuración de Netlify
package.json            dependencia: nodemailer
```

## 1. Subir a GitHub

**Opción sin comandos:** cree un repositorio nuevo en https://github.com/new (por ejemplo `permisos-medilab`, privado), pulse *uploading an existing file* y arrastre **el contenido** de esta carpeta (no suba `node_modules`).

**Opción con Git:**
```bash
cd permisos-medilab
git init
git add .
git commit -m "Formularios de permisos TIC'S"
git branch -M main
git remote add origin https://github.com/SU_USUARIO/permisos-medilab.git
git push -u origin main
```

## 2. Conectar con Netlify

1. https://app.netlify.com → **Add new site → Import an existing project → GitHub**.
2. Elija el repositorio. Netlify lee `netlify.toml`, así que no cambie nada: *Publish directory* `public`, *Functions* `netlify/functions`.
3. **Deploy**. Cada vez que cambie algo en GitHub, Netlify vuelve a publicar solo.

> Si ya tiene el sitio `actas-medilab`, puede crear uno nuevo o, en ese sitio, ir a *Site configuration → Build & deploy → Link repository*.

## 3. Activar el envío por correo (Gmail)

El correo sale desde una cuenta Gmail mediante una **contraseña de aplicación** (no es su contraseña normal):

1. En la cuenta de Google que enviará (ej. egparrax@gmail.com) active la **verificación en dos pasos**: https://myaccount.google.com/security
2. Cree una contraseña de aplicación: https://myaccount.google.com/apppasswords → nombre "Netlify permisos" → copie las 16 letras.
3. En Netlify: **Site configuration → Environment variables → Add a variable**:

| Variable | Valor |
|---|---|
| `GMAIL_USER` | egparrax@gmail.com |
| `GMAIL_APP_PASSWORD` | las 16 letras de la contraseña de aplicación |
| `MAIL_TO` | egparrax@gmail.com (puede poner varios separados por coma) |
| `PERMITIR_COPIA` | (opcional) `0` para desactivar el campo "Copia a mi correo personal" |

4. **Deploys → Trigger deploy → Deploy site** para que tome las variables.

Si el correo no se envía, el PDF igual se descarga y la página muestra el motivo.

## 4. Uso

1. Elija el sistema en las pestañas de arriba.
2. Llene información general y colaborador (se conservan al cambiar de pestaña, así puede generar varios formularios para la misma persona). La fecha y hora se ponen solas; el botón **Ahora** las actualiza.
3. Elija la marca en la barra inferior (**✓** habilitar o **✕** quitar) y haga clic en las casillas. Clic de nuevo con la misma marca la borra. "Todos" marca un grupo completo.
4. Escriba los nombres de quien solicita, autoriza y ejecuta, y firme en los recuadros. Si deja un recuadro en blanco, se firma a mano en el papel.
5. **Generar PDF**: descarga el PDF y, si está activado "Enviar por correo", envía el informe a `MAIL_TO` y con copia al correo personal escrito en la barra inferior (hasta 3, separados por coma; se recuerda en el equipo).
6. **Nuevo** limpia colaborador, marcas y firmas; conserva los datos del solicitante.

Privacidad: las firmas y el sello quedan solo en la memoria de la página. Los datos personales y bancarios de la ficha de ingreso se guardan solo mientras la pestaña del navegador esté abierta (sessionStorage) y se borran al cerrarla o con **Nuevo**. Las marcas de permisos y los nombres de solicitante/autoriza se guardan como borrador en el equipo. El correo con el PDF incluye los datos bancarios: envíelo solo a una cuenta de uso interno.

## 5. Agregar o cambiar opciones

Todo está en `public/data.js`:

- Para agregar un perfil o módulo, añada el texto a la lista correspondiente.
- Servicios (parqueadero, ascensor u otros que se agreguen) y las formas de pago están en `window.INGRESO.servicios` y `window.INGRESO.pagos`.
- Bancos, tipos de personal, estados civiles, sistemas de la ficha de ingreso y nombre del Director Médico están en `window.INGRESO`.
- Las puertas del control de accesos están en el formulario `zk`. Hay estos tipos de sección: `grilla` (casillas; `"unico": true` para elegir solo uno), `campos` (datos de texto), `encabezado` (barra con instrucción) y `modulos`.
- La leyenda de las marcas (`Habilitar` / `Quitar / no habilitar`) está en `window.LEYENDA`.

## Probar en su computador (opcional)

```bash
npm install
npx netlify-cli dev      # abre http://localhost:8888 con la función de correo
```
