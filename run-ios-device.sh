#!/bin/bash

# Script para ejecutar la aplicación en dispositivo físico iOS

set -e

echo "📱 Ejecutando aplicación en dispositivo físico iOS..."

# Configurar variables de entorno
export LANG=en_US.UTF-8
export LC_ALL=en_US.UTF-8
export PATH="/opt/homebrew/opt/ruby/bin:/opt/homebrew/lib/ruby/gems/3.4.0/bin:$PATH"

# Cambiar al directorio del proyecto
cd "$(dirname "$0")"

echo "🔍 Verificando dispositivos conectados..."

# Listar dispositivos disponibles
echo ""
echo "Dispositivos disponibles:"
xcrun xctrace list devices 2>/dev/null || xcodebuild -showdestinations -workspace ios/PrinterAppBluetooth.xcworkspace -scheme PrinterAppBluetooth 2>/dev/null | grep -i "iphone\|ipad" || echo "No se encontraron dispositivos"

echo ""
echo "🚀 Iniciando Metro bundler en segundo plano..."
npm start &
METRO_PID=$!

# Esperar un momento para que Metro inicie
sleep 3

echo ""
echo "📦 Compilando y ejecutando aplicación en dispositivo físico..."
echo ""

# Ejecutar en dispositivo físico
npx react-native run-ios --device

# Limpiar proceso de Metro al salir
trap "kill $METRO_PID 2>/dev/null" EXIT

