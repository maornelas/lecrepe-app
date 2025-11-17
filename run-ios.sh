#!/bin/bash

# Script para ejecutar la aplicación React Native en simulador iOS

set -e

echo "🔍 Verificando dependencias..."

# Verificar que Xcode esté configurado
if ! xcodebuild -version &>/dev/null; then
    echo "❌ Error: Xcode no está configurado correctamente"
    echo "Por favor ejecuta:"
    echo "  sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer"
    echo "  sudo xcodebuild -license accept"
    exit 1
fi

echo "✅ Xcode configurado"

# Verificar CocoaPods
if ! command -v pod &> /dev/null; then
    echo "📦 Instalando CocoaPods..."
    sudo gem install cocoapods
fi

echo "✅ CocoaPods instalado"

# Instalar dependencias de npm si no existen
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias de npm..."
    npm install
fi

echo "✅ Dependencias de npm instaladas"

# Instalar pods
echo "📦 Instalando dependencias de CocoaPods..."
cd ios
pod install
cd ..

echo "✅ Dependencias de iOS instaladas"

# Iniciar Metro bundler en background
echo "🚀 Iniciando Metro bundler..."
npm start &
METRO_PID=$!

# Esperar un momento para que Metro inicie
sleep 5

# Ejecutar en simulador iOS
echo "📱 Ejecutando aplicación en simulador iOS..."
npm run ios

# Limpiar proceso de Metro al salir
trap "kill $METRO_PID 2>/dev/null" EXIT

