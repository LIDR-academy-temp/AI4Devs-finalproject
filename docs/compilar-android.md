# Compilar e instalar DaSpot en Android (Windows, en local)

Guía paso a paso para cualquier persona o agente (Claude Code, Codex, otro modelo) que tenga que compilar la app y meterla en el móvil. Está escrita a partir de compilaciones reales en este PC. Sigue los pasos **en orden** y **no te saltes ninguno**.

- **Última compilación comprobada:** 2026-11-17 (release con expo-secure-store y datetimepicker, Galaxy S25; Gradle 7 min la primera vez y menos de 1,5 min las siguientes).
- **Si algo falla,** busca primero en la sección 9 y en `docs/problemas-resueltos/`.

---

## 0. Resumen (para quien ya lo ha hecho otras veces)

En **PowerShell** (Windows PowerShell 5.1), uno detrás de otro:

```powershell
# 0. Comprobar el código en el proyecto
cd C:\Users\torog\Documents\daspot\dspot-app
npx tsc --noEmit; $env:CI = '1'; npx expo lint; npm test

# 1. Copiar el proyecto fuera de Documentos
robocopy C:\Users\torog\Documents\daspot\dspot-app C:\Users\torog\daspot-compilar /MIR /XD .git node_modules\.cache android\app\build android\build android\.gradle /NFL /NDL /NJH /NJS
# Códigos de salida de robocopy 0 a 7 = bien; 8 o más = error.

# 2. Generar la carpeta android/ en la copia
cd C:\Users\torog\daspot-compilar
$env:CI = '1'; npx expo prebuild --platform android --no-install

# 3. Parar demonios de Gradle de compilaciones anteriores
cd C:\Users\torog\daspot-compilar\android
.\gradlew.bat --stop

# 4. Compilar la release (o assembleDebug para la de desarrollo)
.\gradlew.bat app:assembleRelease -x lint -x test --configure-on-demand --build-cache -PreactNativeArchitectures=arm64-v8a

# 5. Instalar en el móvil conectado por USB
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r C:\Users\torog\daspot-compilar\android\app\build\outputs\apk\release\app-release.apk
```

Resultado: la app **DaSpot** (`com.daspot.app`) instalada en el móvil, **sin cable ni PC**, con los datos que ya tenía.

---

## 1. Qué se compila y cuál elegir

| | **Release** (`assembleRelease`) | **Desarrollo** (`assembleDebug`, "development build" o "dev client") |
| --- | --- | --- |
| Para qué | Usar la app de verdad, **sin cable ni PC** | Programar: los cambios de JavaScript llegan al momento, sin recompilar |
| El JavaScript | **Va dentro del APK** (bundle de Hermes compilado con `hermesc`) | Lo sirve **Metro** desde el PC; sin Metro, la app no abre |
| Cuándo recompilar | Cada vez que quieras llevar al móvil lo último | Solo con cambios **nativos**: módulos nuevos, permisos, `app.json`, `plugins/`, iconos de la app, parches de `patches/` |
| APK | `android\app\build\outputs\apk\release\app-release.apk` | `android\app\build\outputs\apk\debug\app-debug.apk` |
| Duración (este PC) | 5–15 min (la primera tras un `prebuild`, más) | unos 4 min con caché |

- Las dos se firman con la **misma clave de depuración** (`android\app\debug.keystore`, hallazgo S4 de seguridad). Por eso una **sustituye a la otra sin perder datos**: `adb install -r` actualiza la app y conserva su base de datos.
- **Las variables `EXPO_PUBLIC_…` de `.env.local`** (hoy `EXPO_PUBLIC_MAPILLARY_TOKEN`) se **meten en el bundle al compilar la release**. Si `.env.local` no está en la copia, la release funciona pero sin fotos de Mapillary.
- Nombre del paquete: `com.daspot.app`. Versión: `1.0.0`, `versionCode 1` (en `app.json`).

---

## 2. Requisitos del PC (ya instalados en este)

| Pieza | Dónde / versión | Cómo comprobarlo |
| --- | --- | --- |
| Windows 11 con **rutas largas** activadas | `LongPathsEnabled = 1` (ADR-0009) | `Get-ItemProperty HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem LongPathsEnabled` |
| Node.js | v24.16.0 (`C:\Program Files\nodejs`) | `node --version` |
| npm | 11.16.0 | `npm --version` |
| JDK | **21** (Eclipse Adoptium, `C:\Program Files\Eclipse Adoptium\jdk-21.0.10.7-hotspot`), en `JAVA_HOME` | `& "$env:JAVA_HOME\bin\java.exe" -version` |
| Android SDK | `%LOCALAPPDATA%\Android\Sdk` (`C:\Users\torog\AppData\Local\Android\Sdk`) | `Test-Path "$env:LOCALAPPDATA\Android\Sdk"` |
| Plataforma de Android | `platforms\android-37` | `Get-ChildItem "$env:LOCALAPPDATA\Android\Sdk\platforms" -Name` |
| Build tools | 36.0.0 y 37.0.0 | `Get-ChildItem "$env:LOCALAPPDATA\Android\Sdk\build-tools" -Name` |
| NDK | 27.1.12297006 | `Get-ChildItem "$env:LOCALAPPDATA\Android\Sdk\ndk" -Name` |
| CMake | **4.1.2** (`Sdk\cmake\4.1.2`, ADR-0009) | `Test-Path "$env:LOCALAPPDATA\Android\Sdk\cmake\4.1.2"` |
| Gradle | 9.4.1, lo descarga solo el *wrapper* (`gradlew.bat`) | — |
| `adb` | `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe`. **No está en el PATH** de las consolas de los agentes: usa siempre la ruta completa | `& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" version` |

No hace falta Android Studio abierto, ni EAS, ni cuenta de Expo. **No uses `eas build`** (compila en la nube con una cuenta) sin que el usuario lo pida.

---

## 3. Carpetas

| Carpeta | Qué es |
| --- | --- |
| `C:\Users\torog\Documents\daspot\dspot-app` | **El proyecto** (repositorio git; se trabaja en una rama por desarrollo desde `develop`, regla H3, ADR-0126). Aquí se edita el código. **Aquí NO se compila lo nativo.** |
| `C:\Users\torog\daspot-compilar` | **Copia para compilar**, fuera de Documentos. Sin `.git`. Se sobrescribe en cada compilación con `robocopy /MIR`: **no edites nada aquí**, se pierde. |
| `…\daspot-compilar\android\` | Proyecto nativo de Android **generado** por `npx expo prebuild` (CNG). No está en git (`.gitignore`: `/android`). **Nunca se edita a mano**: lo nativo se configura en `app.json` y `plugins/`. |
| `…\daspot-compilar\android\app\build\outputs\apk\release\app-release.apk` | APK de la release |
| `…\daspot-compilar\android\app\build\outputs\apk\debug\app-debug.apk` | APK de desarrollo |
| `…\dspot-app\.env.local` | Token de Mapillary. **Fuera de git.** No enseñes nunca su contenido. `robocopy` lo copia a la copia. |
| `…\dspot-app\patches\` | Parche de `expo-image` (`patch-package`). Ya va aplicado dentro de `node_modules`, que `robocopy` copia tal cual. |
| `…\dspot-app\plugins\` | Plugins de configuración nativa: `withCmakeRutasLargas.js` (escribe `android\local.properties`) y `withConsultasAndroid.js` (`<queries>` del manifiesto). |

### Por qué se compila en una copia (P9)

El **Acceso controlado a carpetas** de Windows Defender protege `Documentos` y bloquea `hermesc.exe` y `java.exe`. Dentro de Documentos, Gradle falla con "Acceso denegado", `NoSuchFileException … .salive` o `hermesc` sin poder escribir el bundle (evento 1123 de Defender). **No toques los ajustes de seguridad de Windows**: se compila en `C:\Users\torog\daspot-compilar`.

---

## 4. Paso a paso: versión release (sin cable)

Abre **PowerShell** (no `cmd`). Cada paso dice qué debe salir.

### Paso 0. Comprobar el código en el proyecto

```powershell
cd C:\Users\torog\Documents\daspot\dspot-app
npx tsc --noEmit
$env:CI = '1'; npx expo lint
npm test
```

- **Debe salir:** `tsc` sin nada, `lint` sin errores (solo las líneas `env: load .env.local`) y `ℹ fail 0` en las pruebas.
- Si algo falla, **no compiles**: arréglalo antes (o pregunta al usuario).
- `$env:CI = '1'` evita que `expo lint` se quede esperando una respuesta (P10).

### Paso 1. Sincronizar la copia con robocopy

```powershell
robocopy C:\Users\torog\Documents\daspot\dspot-app C:\Users\torog\daspot-compilar /MIR /XD .git node_modules\.cache android\app\build android\build android\.gradle /NFL /NDL /NJH /NJS
```

- **Qué hace:** deja `daspot-compilar` idéntica al proyecto (`/MIR`: copia lo nuevo o cambiado y **borra en la copia lo que ya no existe en el proyecto**).
- **Qué excluye (`/XD`):**
  - `.git`: la copia no necesita historia;
  - `node_modules\.cache`: cachés de Metro y Babel;
  - `android\app\build`, `android\build`, `android\.gradle`: resultados de compilaciones anteriores **de la copia**, que así no se pisan.
- **Cuidado (P10):** `/XD android` (sin ruta) excluiría **todas** las carpetas `android`, también las de `node_modules\*\android`, y la compilación fallaría. Usa las rutas de arriba tal cual.
- **Código de salida:** robocopy **no** sigue la norma de "0 = bien".
  - **0 a 7 = correcto** (1: copió ficheros; 2: había extras; 3: las dos cosas…).
  - **8 o más = error.**
  - Algunas herramientas de agentes marcan el 1 o el 3 como "fallo": **no lo es**. Compruébalo con `$LASTEXITCODE`.
- **Salida larga:** aunque lleva `/NFL /NDL`, robocopy lista los `*Directorio EXTRA` y `*Archivo EXTRA` que borra (por ejemplo, la caché de CMake de `android\app\.cxx`). Es normal. Para no verla, añade `/LOG:C:\Users\torog\daspot-robocopy.log`.
- **Duración:** de segundos a un par de minutos (copia `node_modules`, que es grande, pero solo lo cambiado).
- **Comprueba:**

  ```powershell
  Test-Path C:\Users\torog\daspot-compilar\.env.local   # True (si no, no habrá Mapillary)
  ```

### Paso 2. Generar `android/` con prebuild

```powershell
cd C:\Users\torog\daspot-compilar
$env:CI = '1'; npx expo prebuild --platform android --no-install
```

- **Qué hace:** borra y vuelve a crear `android\` a partir de `app.json`, `package.json` y `plugins/` (Continuous Native Generation). Tarda unos 20 segundos (17 s el 2026-11-14). Sale `- Clearing android` / `✔ Cleared android code`: es normal.
- **`$env:CI = '1'`:** que no pregunte nada. **`--no-install`:** que no toque `node_modules` (ya vienen copiados y parcheados).
- **Debe terminar con** `✔ Finished prebuild`.
- **Aviso normal, que no afecta:** `» android: userInterfaceStyle: Install expo-system-ui in your project to enable this feature.` PowerShell lo pinta en rojo como `NativeCommandError`, pero **no es un error**.
- **Comprueba** que el plugin `withCmakeRutasLargas` escribió `local.properties`:

  ```powershell
  Get-Content C:\Users\torog\daspot-compilar\android\local.properties
  # sdk.dir=C:/Users/torog/AppData/Local/Android/Sdk
  # cmake.dir=C:/Users/torog/AppData/Local/Android/Sdk/cmake/4.1.2
  ```

- Como `prebuild` regenera `android\` entera, **siempre se hace** antes de compilar: así nunca se compila con un `android\` viejo.

### Paso 3. Parar los demonios de Gradle (P19)

```powershell
cd C:\Users\torog\daspot-compilar\android
.\gradlew.bat --stop
```

- Los demonios de Gradle y de Kotlin de una compilación anterior dejan ficheros abiertos, y la siguiente falla con `Unable to delete file '…\classes.jar'`. Pararlos antes lo evita.
- Si no había ninguno, sale `No Gradle daemons are running.` Es normal.

### Paso 4. Compilar la release

```powershell
.\gradlew.bat app:assembleRelease -x lint -x test --configure-on-demand --build-cache -PreactNativeArchitectures=arm64-v8a
```

- **Qué significa cada parte:**
  - `app:assembleRelease`: genera el APK release del módulo `app`;
  - `-x lint -x test`: se salta el lint y las pruebas de Android (no hay; ahorran minutos);
  - `--configure-on-demand`: configura solo los módulos necesarios;
  - `--build-cache`: reutiliza lo compilado otras veces;
  - `-PreactNativeArchitectures=arm64-v8a`: **solo la arquitectura de los móviles reales** (Galaxy S25 y OPPO A98 son ARM de 64 bits). Sin esto compilaría también `armeabi-v7a`, `x86` y `x86_64` (`gradle.properties`), y tardaría unas 4 veces más.
- **Duración:** de 5 a 15 minutos (más la primera vez tras borrar cachés). **Agentes:** ejecútalo en segundo plano o con un tiempo de espera largo (20 min), y guarda la salida en un fichero para leer el final:

  ```powershell
  .\gradlew.bat app:assembleRelease -x lint -x test --configure-on-demand --build-cache -PreactNativeArchitectures=arm64-v8a *> C:\Users\torog\daspot-gradle.log
  Get-Content C:\Users\torog\daspot-gradle.log -Tail 20
  ```

- **Debe terminar con** `BUILD SUCCESSFUL in …`. Avisos de Kotlin o de *deprecation* durante la compilación son normales.
- **Referencia real (2026-11-14):** `BUILD SUCCESSFUL in 8m 4s`, `897 actionable tasks: 579 executed, 318 from cache`, tras un `prebuild` que regeneró `android\`. APK de unos 48 MB.
- **Si sale `BUILD FAILED`:** busca la primera línea `* What went wrong:` en el log y mira la sección 9.

### Paso 5. Comprobar el APK

```powershell
Get-Item C:\Users\torog\daspot-compilar\android\app\build\outputs\apk\release\app-release.apk | Select-Object Length, LastWriteTime
```

- La fecha debe ser **la de ahora**. Si es antigua, la compilación no terminó bien.

### Paso 6. Instalar en el móvil

1. **Conecta el móvil por USB** con la depuración USB activada (Ajustes > Opciones de desarrollador). La primera vez, acepta en el móvil "¿Permitir depuración USB?".
2. **Comprueba que se ve:**

   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices
   # List of devices attached
   # RFCY214WZMV	device      <- Galaxy S25
   # a2bd2f0a	device         <- OPPO A98 5G
   ```

   - `unauthorized`: acepta el aviso en la pantalla del móvil.
   - No sale nada: cable, modo USB, o (en el S25) el **Bloqueador automático** de Samsung, que corta la depuración USB; el usuario lo desactiva (P3).
3. **Instala** (con `-r` = reemplazar conservando los datos):

   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r C:\Users\torog\daspot-compilar\android\app\build\outputs\apk\release\app-release.apk
   # Performing Streamed Install
   # Success
   ```

   - Con **dos móviles conectados**, elige uno con `-s`: `adb -s RFCY214WZMV install -r …`.
4. **Comprueba qué versión quedó instalada:**

   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" shell dumpsys package com.daspot.app | Select-String -Pattern 'lastUpdateTime|pkgFlags'
   ```

   - `lastUpdateTime` debe ser la hora de ahora.
   - Si `pkgFlags` **no** incluye `DEBUGGABLE`, es la **release**; si lo incluye, es la de desarrollo.
   - Los permisos siguen concedidos (`granted=true`): señal de que la app se actualizó con sus datos.
5. **Abre la app** desde el móvil, o con:

   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" shell monkey -p com.daspot.app -c android.intent.category.LAUNCHER 1
   ```

- **Nunca** desinstales la app (`adb uninstall`, o desinstalar desde el móvil) para "arreglar" una instalación: **se borran los spots, rutas y ajustes del usuario**. Si `install -r` falla, mira la sección 9 y pregunta al usuario.
- **No hagas capturas de pantalla del móvil del usuario** (privacidad). Para ver errores, usa `logcat` (sección 8).

---

## 5. Paso a paso: versión de desarrollo (con Metro)

Los pasos 0 a 3 son **iguales**. Cambian el 4, el 6 y se añade Metro.

1. **Compilar:**

   ```powershell
   cd C:\Users\torog\daspot-compilar\android
   .\gradlew.bat --stop
   .\gradlew.bat app:assembleDebug -x lint -x test --configure-on-demand --build-cache -PreactNativeArchitectures=arm64-v8a
   ```

2. **Instalar:**

   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r C:\Users\torog\daspot-compilar\android\app\build\outputs\apk\debug\app-debug.apk
   ```

3. **Arrancar Metro** en el **proyecto** (no en la copia), **sin** `CI=1` (con `CI=1` no hay recarga en caliente):

   ```powershell
   cd C:\Users\torog\Documents\daspot\dspot-app
   Remove-Item Env:CI -ErrorAction SilentlyContinue
   npx expo start -c --port 8081
   ```

   - Metro **sí** funciona dentro de Documentos: solo lo nativo está bloqueado.
   - `-c` limpia la caché. Úsalo siempre tras cambiar `.env.local` o imágenes de `assets/`.
4. **Conectar el móvil a Metro por USB y abrir la app:**

   ```powershell
   $adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
   & $adb reverse tcp:8081 tcp:8081
   & $adb shell am start -a android.intent.action.VIEW -d "exp+daspot://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081" com.daspot.app
   ```

   - El puerto de Metro, el del `reverse` y el del enlace **tienen que coincidir** (8081). Con dos Metro abiertos (8081 y 8082) la app no arranca (P2).
   - Para reiniciar la app: `& $adb shell am force-stop com.daspot.app` y repetir el `am start`.

**Solo cambia JavaScript o TypeScript:** no hace falta recompilar; Metro lo recarga solo.

---

## 6. Pasar de una versión a la otra

- **De desarrollo a release:** pasos 0 a 6 de la sección 4. `install -r` sustituye la de desarrollo y conserva los datos.
- **De release a desarrollo:** instala `app-debug.apk` con `install -r`. Ojo: `prebuild` (paso 2) **borra `android\` entera**, también el `app-debug.apk` anterior. Si ya no existe, compila otra vez con `assembleDebug` (sección 5).
- **Sin el PC, la de desarrollo no abre** (pantalla de error del dev client). Para salir de casa, instala la release.

---

## 7. Licencias de lo nativo (solo al cambiar dependencias)

Si se añadieron, quitaron o actualizaron dependencias (ADR-0064), tras el paso 2:

```powershell
cd C:\Users\torog\daspot-compilar\android
.\gradlew.bat app:dependencies --configuration releaseRuntimeClasspath > C:\Users\torog\daspot-dependencias.txt
cd C:\Users\torog\Documents\daspot\dspot-app
node scripts/licencias/nativas-android.mjs C:\Users\torog\daspot-dependencias.txt
npm run licencias
```

Esto regenera `src/licencias-terceros.json`. Después hay que volver a compilar para que entre en el APK.

---

## 8. Ver errores de la app instalada

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
$appPid = (& $adb shell pidof com.daspot.app).Trim()
& $adb logcat --pid=$appPid
```

- No uses `$pid` como nombre de variable: es una variable reservada de PowerShell.
- En la release no hay pantalla roja de errores; todo va a `logcat` (busca `ReactNativeJS` y `FATAL`).

---

## 9. Problemas conocidos

| Síntoma | Causa | Solución |
| --- | --- | --- |
| `Acceso denegado`, `NoSuchFileException … .salive`, `hermesc` no escribe | Compilar dentro de Documentos (Acceso controlado a carpetas) | Compilar en `C:\Users\torog\daspot-compilar` ([P9](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P9-compilacion-bloqueada-en-documentos.md)) |
| `Unable to delete file '…\classes.jar'` | Demonio de Gradle o Kotlin vivo con el fichero abierto | `.\gradlew.bat --stop`, comprobar `Get-Process java` y repetir ([P19](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P19-gradle-no-puede-borrar-classes-jar.md)) |
| Errores de CMake o de rutas de más de 260 caracteres | Rutas largas | `LongPathsEnabled` y CMake 4.1.2 en `local.properties`; lo escribe `plugins/withCmakeRutasLargas.js` en cada `prebuild` (ADR-0009) |
| Falta algo de `node_modules\…\android` al compilar | `robocopy /XD android` sin ruta | Usar las exclusiones exactas del paso 1 ([P10](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P10-trampas-de-powershell.md)) |
| robocopy "falla" con código 1, 2 o 3 | Así indica que copió o borró ficheros | Es correcto; solo 8 o más es error |
| `npx expo lint` o `prebuild` se quedan esperando | Modo interactivo | `$env:CI = '1'` antes |
| La release no tiene fotos de Mapillary | Faltaba `.env.local` en la copia al compilar | Comprobar `Test-Path …\daspot-compilar\.env.local` y recompilar |
| El parche de `expo-image` no está en el APK | Expo usa `expo-image` ya compilado | `package.json` → `expo.autolinking.android.buildFromSource: ["expo-image"]` ([P6](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P6-parche-de-expo-image-no-entra-en-el-apk.md)) |
| `adb` no se reconoce | No está en el PATH | Ruta completa: `& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"` |
| `adb devices` vacío o `device not found` en el S25 | Bloqueador automático de Samsung | El usuario lo desactiva; reintentar ([P3](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P3-movil-desconectado-o-pantalla-apagada.md)) |
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | El APK instalado está firmado con otra clave | **No desinstales** (se pierden los datos). Pregunta al usuario |
| La app de desarrollo se queda en blanco | Metro colgado, o puertos distintos | `npx expo start -c` y `adb reverse tcp:8081 tcp:8081` ([P2](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P2-app-en-blanco-metro-colgado.md)) |
| Sin recarga en caliente | Metro arrancado con `CI=1` | Arrancar Metro sin `CI` |
| El mapa no carga en el OPPO | Fecha del móvil mal (certificados) | Poner la fecha automática en el móvil |
| Textos con tildes rotas o BOM tras editar con PowerShell | `Set-Content` de PowerShell 5.1 | Ver [P10](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P10-trampas-de-powershell.md) |

---

## 10. Notas para agentes externos (Codex u otros)

- **La consola es Windows PowerShell 5.1**: no existen `&&` ni `||`. Encadena con `;` o con `if ($?) { … }`.
- **Rutas absolutas siempre.** Si cambias de carpeta con `cd`, puede que la siguiente orden vuelva a empezar en el proyecto.
- **Tiempos de espera:** robocopy, hasta 10 min; `prebuild`, 2 min; Gradle, **20 min** (mejor en segundo plano, con la salida en un fichero).
- **No edites** nada en `C:\Users\torog\daspot-compilar` ni en `android\`: se pierde en la siguiente compilación. Los cambios van al proyecto (`app.json`, `plugins/`, `src/`).
- **No toques** los ajustes de seguridad de Windows (Defender), ni hagas `adb uninstall`, ni `eas build`, ni commit o push, sin que el usuario lo pida.
- **No enseñes** el contenido de `.env.local`.
- **Al terminar,** di al usuario qué APK instalaste (release o desarrollo), en qué móvil y si la instalación devolvió `Success`.


