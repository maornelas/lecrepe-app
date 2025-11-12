#!/bin/bash

# Script para iniciar Metro bundler para dispositivos físicos iOS
# Este script obtiene la IP de tu Mac y configura Metro para aceptar conexiones desde dispositivos físicos

echo "🔍 Obteniendo la IP de tu Mac..."
MAC_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | head -1 | awk '{print $2}')

if [ -z "$MAC_IP" ]; then
    echo "❌ No se pudo obtener la IP de tu Mac"
    echo "   Asegúrate de estar conectado a una red Wi-Fi"
    exit 1
fi

echo "✅ IP de tu Mac: $MAC_IP"
echo ""
echo "📱 Para conectar desde tu iPhone:"
echo "   1. Asegúrate de que tu iPhone esté en la misma red Wi-Fi"
echo "   2. La app se conectará automáticamente a: http://$MAC_IP:8081"
echo ""
echo "🚀 Iniciando Metro bundler..."
echo ""

cd "$(dirname "$0")"
npm start -- --host 0.0.0.0

