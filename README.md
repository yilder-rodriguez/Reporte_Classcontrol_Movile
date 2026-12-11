# Reportes ClassControl para Android e iOS

Este proyecto empaqueta la aplicación web existente de `Reporte_Classcontrol` usando Capacitor. El ZIP `Reporte_Classcontrol-main.zip` y el clon local `~/Reporte_Classcontrol` contienen la misma versión de los archivos de la aplicación. El código web se copia a `www/`; la carpeta del repositorio web original no se modifica.

El repositorio web publica la página [yilder-rodriguez.github.io/Reporte_Classcontrol](https://yilder-rodriguez.github.io/Reporte_Classcontrol/) cuando se suben cambios a la rama `main`. Esa publicación actualiza el sitio web. Una app Android o iOS que ya está instalada lleva sus propios archivos web empaquetados; para que reciba cambios de interfaz hay que sincronizar y volver a generar/instalar una versión de la app.

## Mantener la app móvil al día

Con ambos repositorios clonados como carpetas hermanas:

```text
~/Reporte_Classcontrol/
~/Reporte_Classcontrol_Movile/
```

### Cada vez que cambies el sistema web

1. Edita y prueba el sistema en `~/Reporte_Classcontrol`, como haces normalmente.
2. Cuando los cambios estén listos, súbelos al repositorio web. El flujo de GitHub Pages publicará el sitio al recibir cambios en `main`.
3. Desde este proyecto móvil ejecuta:

```bash
npm run cap:sync
```

Ese único comando vuelve a copiar los archivos actuales del clon web a `www/` y ejecuta `cap sync` para actualizar los proyectos nativos que ya hayas creado. Por defecto busca `../Reporte_Classcontrol` junto al proyecto móvil.

Si el clon web está en otra ruta, indícala al sincronizar:

```bash
CLASSCONTROL_WEB_SOURCE=/ruta/a/Reporte_Classcontrol npm run cap:sync
```

El script actualiza `www/` con `index.html`, `assets/`, `js/` y `style/`, y luego copia esos archivos a las plataformas nativas.

`www/` contiene una copia para empaquetar. No edites ahí a mano: los siguientes `npm run cap:sync` la reemplazan con lo que haya en el repositorio web.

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

La preparación del proyecto iOS requiere macOS, Xcode y CocoaPods. En un Mac, la primera vez:

```bash
npm install
npm run setup:ios
```

`setup:ios` se ejecuta una sola vez en el Mac: crea el proyecto iOS y sincroniza la web. Después de cada cambio web, ejecuta `npm run ios` para sincronizar y abrir Xcode. Xcode se usa para ejecutar, firmar y archivar la app para distribución. Este proyecto está en Linux, así que la compilación y firma de iOS deben hacerse desde un Mac.

## Datos y conexión

La app conserva la configuración pública actual de Supabase en `www/js/config.js`, como en el sitio web original. Las políticas RLS y las Edge Functions de Supabase siguen siendo necesarias. Bootstrap, Supabase JS, ExcelJS y PptxGenJS se cargan desde CDN, así que el inicio de sesión, las consultas y esas bibliotecas necesitan conexión a internet.

Los datos y cambios hechos directamente en Supabase se reflejan cuando la app consulta el servidor. En cambio, un cambio de código HTML/CSS/JavaScript necesita una nueva compilación (`npm run android:apk` en Android) para distribuir una versión actualizada a los dispositivos. Ese comando ya ejecuta `cap sync`.
