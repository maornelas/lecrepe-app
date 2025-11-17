# Instalar Android SDK para Compilar APK

## Opción 1: Instalar Android Studio (Recomendado)

1. **Descargar Android Studio**
   - Visita: https://developer.android.com/studio
   - Descarga e instala Android Studio

2. **Configurar Android SDK**
   - Abre Android Studio
   - Ve a: Android Studio → Settings → Appearance & Behavior → System Settings → Android SDK
   - Instala:
     - Android SDK Platform (última versión)
     - Android SDK Build-Tools
     - Android SDK Platform-Tools
   - Anota la ubicación del SDK (normalmente: `~/Library/Android/sdk`)

3. **Configurar Variables de Entorno**
   
   Agrega a tu `~/.zshrc`:
   ```bash
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   export PATH=$PATH:$ANDROID_HOME/tools
   export PATH=$PATH:$ANDROID_HOME/tools/bin
   ```

   Luego ejecuta:
   ```bash
   source ~/.zshrc
   ```

## Opción 2: Instalar Solo Command Line Tools

1. **Descargar Command Line Tools**
   ```bash
   cd ~/Library/Android
   mkdir -p sdk
   cd sdk
   
   # Descargar command line tools
   curl -o commandlinetools.zip https://dl.google.com/android/repository/commandlinetools-mac-11076708_latest.zip
   unzip commandlinetools.zip
   mkdir -p cmdline-tools/latest
   mv cmdline-tools/* cmdline-tools/latest/ 2>/dev/null || true
   ```

2. **Instalar SDK Components**
   ```bash
   export ANDROID_HOME=$HOME/Library/Android/sdk
   $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --sdk_root=$ANDROID_HOME "platform-tools" "platforms;android-34" "build-tools;34.0.0"
   ```

3. **Configurar Variables de Entorno** (igual que Opción 1)

## Verificar Instalación

```bash
# Verificar Android SDK
echo $ANDROID_HOME
adb version

# Verificar Java
java -version
```

## Compilar APK Después de Instalar SDK

```bash
cd /Users/marko/Code/lecrepe/lecrepe-app/android

# Configurar Java
export JAVA_HOME=$(brew --prefix openjdk@17)/libexec/openjdk.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH

# Compilar
./gradlew assembleRelease
```

El APK estará en: `android/app/build/outputs/apk/release/app-release.apk`

