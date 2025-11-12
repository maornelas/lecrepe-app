# PrinterApp Bluetooth - Impresora Xprinter 58mm

Aplicación React Native para imprimir tickets en impresora Xprinter de 58mm vía Bluetooth.

## Características

- ✅ Conexión Bluetooth con impresoras Xprinter
- ✅ Escaneo de dispositivos Bluetooth
- ✅ Impresión de tickets en formato 58mm
- ✅ Comandos ESC/POS optimizados para impresoras térmicas
- ✅ Soporte iOS y Android

## Requisitos

- Node.js >= 20
- React Native 0.82.1
- iOS: Xcode 15+
- Android: Android Studio con SDK 24+

## Instalación

```bash
# Instalar dependencias
npm install

# iOS - Instalar CocoaPods
cd ios
pod install
cd ..
```

## Configuración

### iOS

Los permisos de Bluetooth ya están configurados en `Info.plist`:
- `NSBluetoothAlwaysUsageDescription`
- `NSBluetoothPeripheralUsageDescription`
- `NSLocationWhenInUseUsageDescription`

### Android

Los permisos de Bluetooth ya están configurados en `AndroidManifest.xml`:
- `BLUETOOTH`
- `BLUETOOTH_ADMIN`
- `BLUETOOTH_CONNECT`
- `BLUETOOTH_SCAN`
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`

## Uso

1. **Abrir la aplicación**
2. **Emparejar la impresora** en la configuración de Bluetooth del dispositivo
3. **Conectar** desde la app (los dispositivos emparejados aparecerán automáticamente)
4. **Escanear** para encontrar dispositivos cercanos si no está emparejado
5. **Imprimir** usando el botón de "Impresión de Prueba"

## Formato de Impresión

La aplicación está configurada para impresoras de **58mm** (más estrechas que las de 80mm).

Los comandos ESC/POS están optimizados para:
- Ancho de papel: 58mm
- Formato de texto ajustado
- Espaciado optimizado

## Desarrollo

```bash
# Iniciar Metro bundler
npm start

# Ejecutar en iOS
npm run ios

# Ejecutar en Android
npm run android
```

## Notas

- Asegúrate de que la impresora esté encendida y en modo Bluetooth
- La impresora debe estar emparejada antes de conectarse
- En Android 12+, se requieren permisos de ubicación para escanear Bluetooth

## Dependencias

- `react-native-bluetooth-classic`: Conexión Bluetooth
- `react-native-permissions`: Manejo de permisos
- `react-native-safe-area-context`: Manejo de áreas seguras
