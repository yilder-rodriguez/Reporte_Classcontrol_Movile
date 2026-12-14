# Reportes ClassControl para Android e iOS

Este proyecto empaqueta la aplicación web existente de `Reporte_Classcontrol` usando Capacitor. El ZIP `Reporte_Classcontrol-main.zip` y el clon local `~/Reporte_Classcontrol` contienen la misma versión de los archivos de la aplicación. El código web se copia a `www/`; la carpeta del repositorio web original no se modifica.

El repositorio web publica la página [yilder-rodriguez.github.io/Reporte_Classcontrol](https://yilder-rodriguez.github.io/Reporte_Classcontrol/) cuando se suben cambios a la rama `main`. Esa publicación actualiza el sitio web. Una app Android o iOS que ya está instalada lleva sus propios archivos web empaquetados; para que reciba cambios de interfaz hay que sincronizar y volver a generar/instalar una versión de la app.

## Mantener la app móvil al día

1. Edita el sistema web y sube los cambios a la rama `main` del repositorio. GitHub Pages publicará la web cuando reciba el push.
2. Para obtener ese código y compilar el APK actualizado, desde este proyecto móvil ejecuta:

   ```bash
   npm run android:apk
   ```

   El comando descarga la última versión confirmada de `main` desde GitHub, la copia a `www/`, sincroniza Capacitor y compila el APK. Necesita conexión a internet y Git.

Para sincronizar sin compilar, ejecuta `npm run cap:sync`.

Para probar cambios de un clon local que todavía no has subido a GitHub:

```bash
CLASSCONTROL_WEB_SOURCE=/ruta/a/Reporte_Classcontrol npm run cap:sync
```

El script copia `index.html`, `assets/`, `js/` y `style/`, y luego añade la integración móvil de acceso biométrico. Puedes cambiar el repositorio o la rama mediante `CLASSCONTROL_WEB_REPO` y `CLASSCONTROL_WEB_BRANCH`. `www/` es una copia empaquetada; no edites ahí a mano porque la siguiente sincronización la reemplaza.

## Preparar Android

Requiere Node.js 24 o superior, Android Studio y Android SDK. Este proyecto compila con Android API 37 y puede instalarse en teléfonos desde Android 8 (API 26). La primera vez, en esta carpeta:

```bash
npm install
npm run setup:android
```

### Si IntelliJ dice `npm: orden no encontrada`

En este equipo, el Node.js 24 que incluye IntelliJ está aquí. En una terminal Bash nueva, agrega esa carpeta al `PATH`:

```bash
export PATH="/home/yilder/.cache/JetBrains/IntelliJIdea2026.3/acp-agents/.runtimes/node/24.22.1/bin:$PATH"
node --version
npm --version
```

Para conservarlo al abrir nuevas terminales, agrega la línea `export PATH=...` a `~/.bashrc` y abre una terminal nueva. Si esa carpeta no existe en otro computador, instala Node.js 24 o superior allí.

`setup:android` se ejecuta una sola vez: crea el proyecto Android y sincroniza la web.

Para generar un APK de depuración después de actualizar el sistema web:

```bash
npm run android:apk
```

El archivo queda en `android/app/build/outputs/apk/debug/app-debug.apk`. Para ejecutar en un emulador o dispositivo, o para generar el AAB firmado que se publica en Google Play, abre Android Studio con `npm run android` y configura allí el dispositivo y la firma.

El acceso con huella es opcional: en el inicio de sesión marca **Guardar acceso seguro y habilitar huella en este dispositivo** y entra con correo y contraseña. El teléfono pedirá confirmar la protección biométrica; después aparecerá **Entrar con huella**. Las credenciales se guardan en el almacén seguro nativo (Android Keystore / iOS Keychain), no en `localStorage`. La función requiere una huella o biometría configurada en el teléfono. Puedes quitarla desde **Quitar acceso guardado**. En web, este control no aparece.

### Instalar Android Studio y el SDK en Linux

1. Descarga Android Studio para Linux desde [la página oficial](https://developer.android.com/studio/install). Extrae el `.tar.gz` en una carpeta de aplicaciones de tu usuario. Por ejemplo, desde Descargas:

   ```bash
   mkdir -p ~/Aplicaciones
   tar -xzf ~/Descargas/android-studio-*-linux.tar.gz -C ~/Aplicaciones
   ~/Aplicaciones/android-studio/bin/studio.sh
   ```

   Si el nombre descargado no coincide con el patrón, reemplázalo por el nombre real del archivo. En el asistente elige **Standard** y acepta las licencias para que instale los componentes iniciales.

2. En Android Studio abre **Tools → SDK Manager**. En **SDK Platforms**, marca **Android API 37**. En **SDK Tools**, marca **Android SDK Build-Tools**, **Android SDK Platform-Tools** y **Android SDK Command-line Tools (latest)**. Pulsa **Apply**, acepta las licencias y espera a que terminen las descargas. Android exige una plataforma para compilar, más las herramientas de compilación y `adb`. [Detalles del SDK Manager](https://developer.android.com/studio/intro/update#sdk-manager)

3. En la misma ventana copia el valor de **Android SDK Location**. En la terminal del proyecto, si Android Studio no creó `android/local.properties`, indícale esa ruta (el valor de ejemplo es el predeterminado habitual; cámbialo si el tuyo es distinto):

   ```bash
   printf 'sdk.dir=%s/Android/Sdk\n' "$HOME" > android/local.properties
   ```

4. En IntelliJ, abre **Settings → Build, Execution, Deployment → Build Tools → Gradle** y selecciona el **Gradle JDK** incluido con Android Studio (*Embedded JDK*). Aplica el cambio. El proyecto usa una versión reciente de Gradle y Android Gradle Plugin.

5. En la terminal del proyecto genera el APK:

   ```bash
   npm run android:apk
   ```

   La primera compilación descarga Gradle y dependencias, por eso necesita internet y puede tardar varios minutos.

### Instalar ese APK en un teléfono Android

1. En Android Studio, abre **SDK Manager** e instala Android SDK Platform y Android SDK Build-Tools. Conecta el teléfono por USB y activa **Opciones de desarrollador → Depuración por USB**; acepta el aviso de autorización que aparezca en el teléfono.
2. Genera el APK con `npm run android:apk`.
3. Instálalo por USB desde la carpeta móvil:

   ```bash
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

   También puedes copiar `app-debug.apk` al teléfono y abrirlo desde Archivos. Android pedirá autorizar la instalación para esa aplicación de archivos.

El APK de depuración sirve para instalar y probar. Para compartirlo ampliamente o publicarlo en Google Play, genera una compilación firmada de lanzamiento desde Android Studio.

## Preparar iOS

El proyecto nativo ya está creado en `ios/` y el plugin de huella/Face ID quedó conectado. Incluye el ícono y la pantalla de inicio de ClassControl, y el texto de permiso que iOS muestra la primera vez que se usa Face ID. En un Mac, instala Node.js 24 o superior y Xcode 27; luego, desde este proyecto:

```bash
npm install
npm run ios
```

`npm run ios` sincroniza los archivos web y abre `ios/App/App.xcodeproj` en Xcode. Selecciona un simulador o iPhone, el equipo de firma y pulsa **Run**. Face ID se muestra en dispositivos que lo soportan; Touch ID y la huella se nombran según el tipo biométrico disponible. El botón biométrico aparece después de iniciar sesión y elegir guardar el acceso en ese dispositivo. Para distribuir la app se configura la firma y el archivo de publicación desde Xcode. La carpeta iOS puede prepararse aquí en Linux, pero compilarla, instalarla en un iPhone y firmarla requiere macOS y Xcode.

### Compilar iOS sin tener una Mac

Este repositorio incluye el flujo `.github/workflows/ios-cloud-build.yml`, que usa un Mac con Xcode 27 de GitHub Actions y guarda una compilación para el **simulador de iPhone** como artefacto. Después de subir estos cambios a `main` del repositorio móvil, abre **Actions → Compilar iOS en la nube → Run workflow**. Cuando termine, descarga el artefacto de esa ejecución. Esta compilación permite verificar y probar el proyecto en un simulador compatible; no se puede instalar en iPhones físicos. Para compartir la app con otras personas por TestFlight o como IPA instalable se necesita firma y distribución con una cuenta Apple Developer y App Store Connect.

## Datos y conexión

La app conserva la configuración pública actual de Supabase en `www/js/config.js`, como en el sitio web original. Las políticas RLS y las Edge Functions de Supabase siguen siendo necesarias. Bootstrap, Supabase JS, ExcelJS y PptxGenJS se cargan desde CDN, así que el inicio de sesión, las consultas y esas bibliotecas necesitan conexión a internet.

Los datos y cambios hechos directamente en Supabase se reflejan cuando la app consulta el servidor. El comando de sincronización descarga la última versión de `main`, pero una app ya instalada no se actualiza sola: los cambios de HTML/CSS/JavaScript requieren generar e instalar un APK nuevo (`npm run android:apk`).
