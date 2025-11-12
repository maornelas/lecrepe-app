#!/bin/bash

# Script para generar todos los tamaños de iconos iOS desde una imagen de 1024x1024
# Uso: ./generate-ios-icons.sh logo.png

if [ -z "$1" ]; then
    echo "Error: Debes proporcionar la ruta a la imagen del logo"
    echo "Uso: ./generate-ios-icons.sh logo.png"
    echo ""
    echo "La imagen debe ser de 1024x1024 píxeles (PNG recomendado)"
    exit 1
fi

LOGO_FILE="$1"
ICONS_DIR="ios/PrinterAppBluetooth/Images.xcassets/AppIcon.appiconset"

# Verificar que el archivo existe
if [ ! -f "$LOGO_FILE" ]; then
    echo "Error: No se encontró el archivo: $LOGO_FILE"
    exit 1
fi

# Verificar que sips está disponible (herramienta de macOS para redimensionar imágenes)
if ! command -v sips &> /dev/null; then
    echo "Error: 'sips' no está disponible. Este script requiere macOS."
    exit 1
fi

echo "Generando iconos iOS desde: $LOGO_FILE"
echo "Destino: $ICONS_DIR"
echo ""

# Crear el directorio si no existe
mkdir -p "$ICONS_DIR"

# Generar todos los tamaños necesarios
echo "Generando iconos..."

# iPhone - 20pt
sips -z 40 40 "$LOGO_FILE" --out "$ICONS_DIR/icon-20@2x.png" > /dev/null 2>&1
sips -z 60 60 "$LOGO_FILE" --out "$ICONS_DIR/icon-20@3x.png" > /dev/null 2>&1

# iPhone - 29pt
sips -z 58 58 "$LOGO_FILE" --out "$ICONS_DIR/icon-29@2x.png" > /dev/null 2>&1
sips -z 87 87 "$LOGO_FILE" --out "$ICONS_DIR/icon-29@3x.png" > /dev/null 2>&1

# iPhone - 40pt
sips -z 80 80 "$LOGO_FILE" --out "$ICONS_DIR/icon-40@2x.png" > /dev/null 2>&1
sips -z 120 120 "$LOGO_FILE" --out "$ICONS_DIR/icon-40@3x.png" > /dev/null 2>&1

# iPhone - 60pt
sips -z 120 120 "$LOGO_FILE" --out "$ICONS_DIR/icon-60@2x.png" > /dev/null 2>&1
sips -z 180 180 "$LOGO_FILE" --out "$ICONS_DIR/icon-60@3x.png" > /dev/null 2>&1

# iOS Marketing (App Store)
sips -z 1024 1024 "$LOGO_FILE" --out "$ICONS_DIR/icon-1024.png" > /dev/null 2>&1

echo "✓ Iconos generados exitosamente!"
echo ""
echo "Iconos creados:"
echo "  - icon-20@2x.png (40x40)"
echo "  - icon-20@3x.png (60x60)"
echo "  - icon-29@2x.png (58x58)"
echo "  - icon-29@3x.png (87x87)"
echo "  - icon-40@2x.png (80x80)"
echo "  - icon-40@3x.png (120x120)"
echo "  - icon-60@2x.png (120x120)"
echo "  - icon-60@3x.png (180x180)"
echo "  - icon-1024.png (1024x1024)"
echo ""
echo "Ahora puedes compilar la app y el icono aparecerá en tu iPhone."

