#!/bin/bash

# Script para iniciar Metro bundler antes de ejecutar desde Xcode

echo "🚀 Iniciando Metro Bundler..."
echo "📱 Asegúrate de ejecutar este script antes de Build & Run en Xcode"
echo ""

# Verificar si Metro ya está corriendo
if lsof -ti:8081 > /dev/null 2>&1; then
    echo "✅ Metro bundler ya está corriendo en el puerto 8081"
    echo "   Puedes ejecutar la app desde Xcode ahora"
else
    echo "🔄 Iniciando Metro bundler..."
    cd "$(dirname "$0")"
    npm start
fi

