# Guía para Ejecutar en Dispositivo Físico iOS

## Requisitos Previos

1. **Dispositivo iOS** (iPhone/iPad) con iOS 15.1 o superior
2. **Cable USB** para conectar el dispositivo a tu Mac
3. **Cuenta de Desarrollador Apple** (gratuita o de pago)
4. **Xcode** instalado y actualizado

## Paso 1: Conectar el Dispositivo

1. Conecta tu iPhone/iPad a tu Mac con el cable USB
2. Desbloquea tu dispositivo y confía en la computadora cuando aparezca el mensaje
3. Abre **Xcode** → **Window** → **Devices and Simulators** para verificar que el dispositivo esté conectado

## Paso 2: Configurar el Certificado de Desarrollo

1. Abre el proyecto en Xcode:
   ```bash
   open ios/PrinterAppBluetooth.xcworkspace
   ```

2. En Xcode:
   - Selecciona el proyecto **PrinterAppBluetooth** en el navegador izquierdo
   - Selecciona el target **PrinterAppBluetooth**
   - Ve a la pestaña **Signing & Capabilities**
   - Marca **"Automatically manage signing"**
   - Selecciona tu **Team** (cuenta de desarrollador)
   - Xcode generará automáticamente un perfil de aprovisionamiento

## Paso 3: Configurar Metro Bundler para Red Local

Para que tu dispositivo pueda conectarse a Metro bundler, necesitas:

1. **Obtener la IP de tu Mac:**
   ```bash
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```
   O simplemente ve a **Preferencias del Sistema** → **Red** y anota tu dirección IP (ejemplo: `192.168.1.100`)

2. **Iniciar Metro bundler con la IP de tu Mac:**
   ```bash
   cd /Users/maornelas/PrinterAppBluetooth
   npm start -- --host 0.0.0.0
   ```
   
   O edita el archivo `metro.config.js` para configurar la IP automáticamente.

## Paso 4: Compilar e Instalar en el Dispositivo

### Opción A: Desde Xcode (Recomendado)

1. En Xcode, en la barra superior, selecciona tu **dispositivo físico** (no el simulador)
2. Presiona **Cmd + R** o haz clic en el botón **Play** ▶️
3. Xcode compilará e instalará la app en tu dispositivo
4. La primera vez, necesitarás:
   - Ir a **Configuración** → **General** → **Gestión de VPN y Dispositivos**
   - Tocar tu perfil de desarrollador y confiar en él

### Opción B: Desde Terminal

```bash
cd /Users/maornelas/PrinterAppBluetooth
npx react-native run-ios --device
```

## Paso 5: Verificar la Conexión a Metro

Si la app no se conecta a Metro bundler:

1. Asegúrate de que Metro esté corriendo con `--host 0.0.0.0`
2. Verifica que tu Mac y tu iPhone estén en la **misma red Wi-Fi**
3. Si es necesario, edita `AppDelegate.swift` para usar la IP de tu Mac en lugar de localhost

## Paso 6: Emparejar la Impresora Bluetooth

1. Ve a **Configuración** → **Bluetooth** en tu iPhone
2. Enciende la impresora y ponla en modo Bluetooth
3. Busca la impresora en la lista y tócala para emparejarla
4. Una vez emparejada, regresa a la app **Lecrepe Printer**
5. La impresora debería aparecer en "Dispositivos Emparejados"
6. Toca **Conectar** para conectarte
7. Una vez conectada, podrás usar el botón **"Impresión de Prueba"**

## Solución de Problemas

### La app no se instala
- Verifica que confiaste en el certificado de desarrollador en tu iPhone
- Asegúrate de que el Bundle Identifier sea único

### No se conecta a Metro bundler
- Verifica que ambos dispositivos estén en la misma red Wi-Fi
- Asegúrate de que Metro esté corriendo con `--host 0.0.0.0`
- Revisa el firewall de tu Mac

### Bluetooth no funciona
- Verifica que Bluetooth esté activado en tu iPhone
- Asegúrate de que la impresora esté encendida y en modo Bluetooth
- Verifica que la impresora esté emparejada en Configuración → Bluetooth

## Notas Importantes

- **Primera vez**: Puede tardar varios minutos en compilar e instalar
- **Certificado**: El certificado de desarrollo gratuito expira cada 7 días
- **Wi-Fi**: Tu Mac y iPhone deben estar en la misma red Wi-Fi para Metro bundler
- **Bluetooth**: Solo funciona en dispositivos físicos, NO en simuladores

