import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
  FlatList,
  Platform,
} from 'react-native';
import RNBluetoothClassic, {
  BluetoothDevice,
} from 'react-native-bluetooth-classic';

const App = () => {
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [pairedDevices, setPairedDevices] = useState<BluetoothDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<BluetoothDevice | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [deviceName, setDeviceName] = useState('Xprinter');

  useEffect(() => {
    checkBluetoothEnabled();
    loadPairedDevices();
  }, []);

  const checkBluetoothEnabled = async () => {
    try {
      const enabled = await RNBluetoothClassic.isBluetoothEnabled();
      if (!enabled) {
        Alert.alert(
          'Bluetooth Desactivado',
          'Por favor activa Bluetooth en tu dispositivo'
        );
      }
    } catch (error) {
      console.error('Error checking Bluetooth:', error);
    }
  };

  const loadPairedDevices = async () => {
    try {
      // En iOS, usar getBondedDevices() en lugar de getPairedDevices()
      const paired = await RNBluetoothClassic.getBondedDevices();
      setPairedDevices(paired);
      
      // Buscar dispositivo Xprinter automáticamente
      const xprinter = paired.find(
        device => device.name?.toLowerCase().includes('xprinter') ||
                  device.name?.toLowerCase().includes('xp-') ||
                  device.address
      );
      if (xprinter) {
        setSelectedDevice(xprinter);
        setDeviceName(xprinter.name || 'Xprinter');
      }
    } catch (error: any) {
      // Silenciar errores en simulador (es esperado)
      const errorMessage = error.message || String(error);
      if (!errorMessage.includes('Method not implemented') && 
          !errorMessage.includes('not implemented')) {
        console.error('Error loading paired devices:', error);
      }
    }
  };

  const scanDevices = async () => {
    try {
      setIsScanning(true);
      setDevices([]);
      
      // En iOS, startDiscovery() no está disponible
      // Solo podemos acceder a dispositivos ya emparejados
      if (Platform.OS === 'ios') {
        Alert.alert(
          'iOS - Dispositivos Emparejados',
          'En iOS, solo puedes conectar a dispositivos Bluetooth que ya estén emparejados en Configuración → Bluetooth.\n\nPor favor:\n1. Ve a Configuración → Bluetooth\n2. Empareja tu impresora\n3. Regresa a la app\n4. La impresora aparecerá en "Dispositivos Emparejados"',
          [{ text: 'OK' }]
        );
        setIsScanning(false);
        // Recargar dispositivos emparejados
        await loadPairedDevices();
        return;
      }
      
      // Para Android, usar el método normal
      const isEnabled = await RNBluetoothClassic.isBluetoothEnabled();
      if (!isEnabled) {
        Alert.alert('Error', 'Bluetooth no está activado. Por favor, activa Bluetooth en Configuración.');
        setIsScanning(false);
        return;
      }

      const discovered = await RNBluetoothClassic.startDiscovery();
      if (discovered && discovered.length > 0) {
        setDevices(discovered);
      } else {
        Alert.alert('Info', 'No se encontraron dispositivos Bluetooth cercanos. Asegúrate de que la impresora esté encendida y en modo Bluetooth.');
      }
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      console.error('Error scanning devices:', error);
      
      // Detectar si el error es por estar en simulador
      if (errorMessage.includes('Method not implemented') || 
          errorMessage.includes('not implemented')) {
        Alert.alert(
          'Simulador Detectado',
          'El escaneo de Bluetooth no está disponible en el simulador de iOS. Por favor, prueba la aplicación en un dispositivo físico para usar las funciones de Bluetooth.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Error al Escanear', 
          `No se pudo escanear dispositivos Bluetooth.\n\nError: ${errorMessage}\n\nAsegúrate de que:\n• Bluetooth esté activado\n• Los permisos de Bluetooth estén concedidos\n• La impresora esté encendida y en modo Bluetooth`
        );
      }
    } finally {
      setIsScanning(false);
    }
  };

  const connectDevice = async (device: BluetoothDevice) => {
    try {
      setIsConnecting(true);
      
      // Usar el método connect() del objeto device
      // Este método internamente llama a connectToDevice con el address correcto
      const connected = await device.connect();
      if (connected) {
        setSelectedDevice(device);
        setIsConnected(true);
        setDeviceName(device.name || 'Xprinter');
        Alert.alert('Éxito', `Conectado a ${device.name || device.address}`);
      } else {
        Alert.alert('Error', 'No se pudo conectar al dispositivo');
      }
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      console.error('Error connecting device:', error);
      Alert.alert(
        'Error al Conectar', 
        `No se pudo conectar al dispositivo.\n\nError: ${errorMessage}\n\nAsegúrate de que:\n• El dispositivo esté emparejado en Configuración → Bluetooth\n• El dispositivo esté encendido\n• Bluetooth esté activado`
      );
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectDevice = async () => {
    try {
      if (selectedDevice) {
        await selectedDevice.disconnect();
        setIsConnected(false);
        setSelectedDevice(null);
        Alert.alert('Desconectado', 'Dispositivo desconectado');
      }
    } catch (error: any) {
      Alert.alert('Error', 'Error al desconectar: ' + error.message);
    }
  };

  const sendToPrinter = async (data: string) => {
    if (!selectedDevice || !isConnected) {
      Alert.alert('Error', 'No hay dispositivo conectado');
      return;
    }

    try {
      setIsPrinting(true);
      
      // Enviar datos directamente como string
      // La librería maneja la conversión internamente
      await selectedDevice.write(data);
      
      Alert.alert('Éxito', 'Datos enviados a la impresora');
    } catch (error: any) {
      Alert.alert('Error', 'Error al imprimir: ' + error.message);
    } finally {
      setIsPrinting(false);
    }
  };

  const handleTestPrint = async () => {
    if (!selectedDevice || !isConnected) {
      Alert.alert('Error', 'Por favor conecta la impresora primero');
      return;
    }

    setIsPrinting(true);

    // Comandos ESC/POS para impresora de 58mm
    const ESC = '\x1B';
    const centerText = ESC + 'a' + '\x01'; // Centrar
    const leftAlign = ESC + 'a' + '\x00'; // Izquierda
    const resetFormat = ESC + '@'; // Reset
    const lineFeed = '\n';
    const doubleSizeBold = ESC + '!' + '\x38'; // Doble tamaño y negritas
    const normalSize = ESC + '!' + '\x00'; // Tamaño normal

    // Generar encabezado
    const header = resetFormat + centerText + 
                   doubleSizeBold + 'LECREPE' + normalSize;

    const currentDate = new Date();

    const testContent = resetFormat + 
      header + lineFeed +
      centerText + `
-- LECREPE  --
CD. MANUEL DOBLADO
Tel: 432-100-4990
` + leftAlign + `
--------------------------------
ESTA ES UNA IMPRESION DE PRUEBA 
IMPRESORA: ${deviceName}
FECHA: ${currentDate.toLocaleString('es-MX')}
--------------------------------
` + centerText + `
  GRACIAS POR TU COMPRA
  VUELVE PRONTO :)
` + leftAlign + `
--------------------------------

${'\n'.repeat(10)}
` + resetFormat;

    await sendToPrinter(testContent);
  };

  const renderDeviceItem = (device: BluetoothDevice, isPaired: boolean = false) => (
    <TouchableOpacity
      key={device.address}
      style={styles.deviceItem}
      onPress={() => connectDevice(device)}
      disabled={isConnecting || isConnected}>
      <View style={styles.deviceInfo}>
        <Text style={styles.deviceName}>{device.name || 'Dispositivo Desconocido'}</Text>
        <Text style={styles.deviceAddress}>{device.address}</Text>
        {isPaired && <Text style={styles.pairedLabel}>Emparejado</Text>}
      </View>
      {isConnecting && device === selectedDevice ? (
        <ActivityIndicator size="small" color="#2196F3" />
      ) : (
        <Text style={styles.connectButton}>Conectar</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Lecrepe Printer</Text>
          <Text style={styles.subtitle}>Bluetooth - 58mm</Text>
        </View>

        {/* Estado de conexión */}
        <View style={styles.statusContainer}>
          <View style={[styles.statusIndicator, isConnected && styles.statusConnected]} />
          <Text style={styles.statusText}>
            {isConnected 
              ? `Conectado: ${deviceName}` 
              : 'Desconectado'}
          </Text>
        </View>

        {/* Dispositivos emparejados */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dispositivos Emparejados</Text>
          {pairedDevices.length === 0 ? (
            <Text style={styles.emptyText}>No hay dispositivos emparejados</Text>
          ) : (
            pairedDevices.map(device => renderDeviceItem(device, true))
          )}
        </View>

        {/* Botón escanear */}
        <TouchableOpacity
          style={[styles.button, isScanning && styles.buttonDisabled]}
          onPress={scanDevices}
          disabled={isScanning}>
          {isScanning ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Escanear Dispositivos</Text>
          )}
        </TouchableOpacity>

        {/* Dispositivos encontrados */}
        {devices.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Dispositivos Encontrados</Text>
            {devices.map(device => renderDeviceItem(device))}
          </View>
        )}

        {/* Botones de acción */}
        {isConnected && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.printButton]}
              onPress={handleTestPrint}
              disabled={isPrinting}>
              {isPrinting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.actionButtonText}>Impresión de Prueba</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.disconnectButton]}
              onPress={disconnectDevice}>
              <Text style={styles.actionButtonText}>Desconectar</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    marginTop: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#f44336',
    marginRight: 10,
  },
  statusConnected: {
    backgroundColor: '#4caf50',
  },
  statusText: {
    fontSize: 16,
    color: '#333',
  },
  section: {
    padding: 15,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  deviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  deviceAddress: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  pairedLabel: {
    fontSize: 10,
    color: '#4caf50',
    marginTop: 2,
  },
  connectButton: {
    color: '#2196F3',
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    margin: 15,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
  actionsContainer: {
    padding: 15,
  },
  actionButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  printButton: {
    backgroundColor: '#4caf50',
  },
  disconnectButton: {
    backgroundColor: '#f44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default App;
