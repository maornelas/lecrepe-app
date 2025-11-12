# Instrucciones para Agregar el Icono de la App

## Requisitos
- Una imagen del logo en formato PNG
- Tamaño recomendado: **1024x1024 píxeles**
- La imagen debe ser cuadrada (misma altura y ancho)

## Método 1: Usando el Script Automático (Recomendado)

1. **Coloca tu imagen del logo** en la raíz del proyecto con el nombre `logo.png` (o cualquier otro nombre)

2. **Ejecuta el script** desde la terminal:
   ```bash
   cd /Users/maornelas/PrinterAppBluetooth
   ./generate-ios-icons.sh logo.png
   ```
   
   O si tu imagen tiene otro nombre:
   ```bash
   ./generate-ios-icons.sh ruta/a/tu/logo.png
   ```

3. **Verifica que los iconos se generaron** correctamente en:
   ```
   ios/PrinterAppBluetooth/Images.xcassets/AppIcon.appiconset/
   ```

4. **Compila la app** desde Xcode o usando:
   ```bash
   npm run ios
   ```

## Método 2: Agregar Manualmente desde Xcode

1. Abre el proyecto en Xcode:
   ```bash
   open ios/PrinterAppBluetooth.xcworkspace
   ```

2. En el navegador de proyectos, ve a:
   ```
   PrinterAppBluetooth → Images.xcassets → AppIcon
   ```

3. Arrastra tu imagen de 1024x1024 al espacio "iOS Marketing" (1024x1024)

4. Xcode generará automáticamente todos los tamaños necesarios

## Método 3: Agregar Manualmente los Archivos

Si prefieres crear los iconos manualmente, necesitas generar estos tamaños:

- `icon-20@2x.png` - 40x40 píxeles
- `icon-20@3x.png` - 60x60 píxeles
- `icon-29@2x.png` - 58x58 píxeles
- `icon-29@3x.png` - 87x87 píxeles
- `icon-40@2x.png` - 80x80 píxeles
- `icon-40@3x.png` - 120x120 píxeles
- `icon-60@2x.png` - 120x120 píxeles
- `icon-60@3x.png` - 180x180 píxeles
- `icon-1024.png` - 1024x1024 píxeles

Coloca todos estos archivos en:
```
ios/PrinterAppBluetooth/Images.xcassets/AppIcon.appiconset/
```

## Notas Importantes

- **Formato**: Los iconos deben ser PNG sin transparencia (o con fondo sólido)
- **Tamaño**: El icono de 1024x1024 es obligatorio para publicar en el App Store
- **Diseño**: Evita texto pequeño, ya que el icono se mostrará en diferentes tamaños
- **Fondo**: iOS puede redondear los bordes automáticamente, pero es mejor diseñar el icono pensando en esto

## Verificar que Funciona

Después de agregar los iconos:

1. Limpia el build en Xcode: `Cmd + Shift + K`
2. Reconstruye: `Cmd + B`
3. Ejecuta en tu dispositivo: `Cmd + R`
4. El icono debería aparecer en la pantalla de inicio de tu iPhone

## Solución de Problemas

Si el icono no aparece:

1. Verifica que todos los archivos estén en la carpeta correcta
2. Asegúrate de que el `Contents.json` tenga las rutas correctas
3. Limpia el DerivedData:
   ```bash
   rm -rf ~/Library/Developer/Xcode/DerivedData/PrinterAppBluetooth-*
   ```
4. Reinstala la app en tu dispositivo (elimínala y vuelve a instalarla)

