import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import TcpSocket from 'react-native-tcp-socket';
import NetInfo from '@react-native-community/netinfo';
import RNBluetoothClassic, { BluetoothDevice } from 'react-native-bluetooth-classic';
import { StorageService } from '../services/storageService';

// Declaración de tipos para TextEncoder (disponible en React Native)
declare const TextEncoder: {
  new (): {
    encode(input: string): Uint8Array;
  };
};

interface ConfigScreenProps {
  navigation?: any;
}

const ConfigScreen: React.FC<ConfigScreenProps> = ({ navigation }) => {
  const [printerIP, setPrinterIP] = useState('192.168.1.26');
  const [printerPort, setPrinterPort] = useState('9100');
  const [isPrinting, setIsPrinting] = useState(false);
  const [localIP, setLocalIP] = useState('Obteniendo...');
  
  // Bluetooth state
  const [useBluetooth, setUseBluetooth] = useState(false);
  const [bluetoothDevice, setBluetoothDevice] = useState<BluetoothDevice | null>(null);
  const [bluetoothDevices, setBluetoothDevices] = useState<BluetoothDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [bluetoothAvailable, setBluetoothAvailable] = useState(true);

  useEffect(() => {
    loadSavedSettings();
    getLocalIP();
    checkBluetooth();
  }, []);

  const loadSavedSettings = async () => {
    try {
      const savedIP = await StorageService.getItem('printerIP');
      const savedPort = await StorageService.getItem('printerPort');
      const savedUseBluetooth = await StorageService.getItem('useBluetooth');
      const savedDeviceAddress = await StorageService.getItem('bluetoothDeviceAddress');

      if (savedIP) setPrinterIP(savedIP);
      if (savedPort) setPrinterPort(savedPort);
      if (savedUseBluetooth === 'true') {
        setUseBluetooth(true);
        // Try to reconnect to saved device
        if (savedDeviceAddress) {
          try {
            const devices = await RNBluetoothClassic.getBondedDevices();
            const savedDevice = devices.find(d => d.address === savedDeviceAddress);
            if (savedDevice) {
              await connectBluetoothDevice(savedDevice);
            }
          } catch (error) {
            console.error('Error reconnecting to saved device:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error loading saved settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      await StorageService.setItem('printerIP', printerIP);
      await StorageService.setItem('printerPort', printerPort);
      await StorageService.setItem('useBluetooth', useBluetooth.toString());
      if (bluetoothDevice) {
        await StorageService.setItem('bluetoothDeviceAddress', bluetoothDevice.address);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const getLocalIP = async () => {
    try {
      const state = await NetInfo.fetch();
      if (state.details && 'ipAddress' in state.details && typeof state.details.ipAddress === 'string') {
        setLocalIP(state.details.ipAddress || 'No disponible');
      } else {
        setLocalIP('No disponible');
      }
    } catch (error) {
      setLocalIP('Error al obtener IP');
    }
  };

  const checkBluetooth = async () => {
    try {
      const isEnabled = await RNBluetoothClassic.isBluetoothEnabled();
      setBluetoothAvailable(isEnabled !== undefined && isEnabled !== null);
    } catch (error) {
      console.warn('Bluetooth check failed:', error);
      setBluetoothAvailable(false);
    }
  };

  const requestBluetoothPermissions = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ];

      const granted = await PermissionsAndroid.requestMultiple(permissions);
      
      return (
        granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] === PermissionsAndroid.RESULTS.GRANTED &&
        granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === PermissionsAndroid.RESULTS.GRANTED &&
        granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED
      );
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const scanBluetoothDevices = async () => {
    const hasPermission = await requestBluetoothPermissions();
    if (!hasPermission) {
      Alert.alert('Permisos', 'Se necesitan permisos de Bluetooth para escanear dispositivos');
      return;
    }

    setIsScanning(true);
    setBluetoothDevices([]);

    try {
      const isEnabled = await RNBluetoothClassic.isBluetoothEnabled();
      if (!isEnabled) {
        Alert.alert('Bluetooth', 'Por favor activa Bluetooth en tu dispositivo');
        setIsScanning(false);
        return;
      }

      const devices = await RNBluetoothClassic.getBondedDevices();
      setBluetoothDevices(devices);
      
      if (devices.length === 0) {
        Alert.alert('Dispositivos', 'No se encontraron dispositivos Bluetooth emparejados. Por favor empareja tu impresora primero en la configuración de Bluetooth del dispositivo.');
      }
    } catch (error: any) {
      console.error('Bluetooth scan error:', error);
      Alert.alert('Error', 'Error al escanear dispositivos: ' + (error.message || 'Error desconocido'));
    } finally {
      setIsScanning(false);
    }
  };

  const connectBluetoothDevice = async (device: BluetoothDevice) => {
    setIsConnecting(true);
    try {
      const connected = await device.connect();
      if (connected) {
        setBluetoothDevice(device);
        setUseBluetooth(true);
        await saveSettings();
        Alert.alert('Éxito', `Conectado a ${device.name || device.address}`);
      } else {
        throw new Error('No se pudo establecer la conexión');
      }
    } catch (error: any) {
      console.error('Bluetooth connect error:', error);
      Alert.alert('Error', 'Error al conectar: ' + (error.message || 'Error desconocido'));
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectBluetoothDevice = async () => {
    try {
      if (bluetoothDevice) {
        await bluetoothDevice.disconnect();
        setBluetoothDevice(null);
        setUseBluetooth(false);
        await saveSettings();
        Alert.alert('Desconectado', 'Dispositivo Bluetooth desconectado');
      }
    } catch (error: any) {
      Alert.alert('Error', 'Error al desconectar: ' + error.message);
    }
  };

  const sendToBluetooth = async (content: string) => {
    if (!bluetoothDevice) {
      throw new Error('No hay dispositivo Bluetooth conectado');
    }

    try {
      const isConnected = await bluetoothDevice.isConnected();
      if (!isConnected) {
        throw new Error('Dispositivo Bluetooth desconectado');
      }

      await bluetoothDevice.write(content);
    } catch (error: any) {
      console.error('Error sending to Bluetooth:', error);
      throw error;
    }
  };

  const handleTestPrint = async () => {
    if (!useBluetooth && (!printerIP || !printerPort)) {
      Alert.alert('Error', 'Por favor configura la impresora (IP/Puerto o Bluetooth)');
      return;
    }
    
    if (useBluetooth && !bluetoothDevice) {
      Alert.alert('Error', 'Por favor conecta un dispositivo Bluetooth');
      return;
    }

    setIsPrinting(true);

    const currentDate = new Date().toLocaleString('es-MX', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    // Comandos ESC/POS
    const ESC = '\x1B';
    const centerText = ESC + 'a' + '\x01'; // Centrar
    const leftAlign = ESC + 'a' + '\x00'; // Izquierda
    const resetFormat = ESC + '@'; // Reset
    const lineFeed = '\n';
    const doubleSizeBold = ESC + '!' + '\x38'; // Doble tamaño y negritas
    const normalSize = ESC + '!' + '\x00'; // Tamaño normal

    try {
      // Generar encabezado con LECREPE en grande y negritas
      const header = resetFormat + centerText + 
                     doubleSizeBold + 'LECREPE APP' + normalSize;

      // Crear el contenido completo del ticket
      const testContent = resetFormat + 
        header + lineFeed + // LECREPE APP en grande y negritas
        centerText + `
CD. MANUEL DOBLADO
Tel: 432-100-4990
` + leftAlign + `
---------------------------------------------
ESTA ES UNA IMPRESION DE PRUEBA 
IP: ${printerIP}
NOMBRE:  XPRINTER 8MM
PUERTO: ${printerPort}
FECHA: ${currentDate}
---------------------------------------------
` + centerText + `
		GRACIAS POR TU COMPRA
		VUELVE PRONTO :)
` + leftAlign + `
---------------------------------------------

${'\n'.repeat(10)}
` + resetFormat;

      // Usar Bluetooth o TCP según la configuración
      if (useBluetooth && bluetoothDevice) {
        sendToBluetooth(testContent)
          .then(() => {
            setIsPrinting(false);
            Alert.alert('Éxito', 'Impresión de prueba enviada correctamente a Bluetooth');
          })
          .catch((error: any) => {
            setIsPrinting(false);
            Alert.alert('Error', 'Error al enviar a impresora Bluetooth: ' + error.message);
          });
      } else {
        const client = TcpSocket.createConnection(
          {
            host: printerIP,
            port: parseInt(printerPort, 10),
          },
          () => {
            try {
              const encoder = new TextEncoder();
              const uint8Array = encoder.encode(testContent);
              client.write(uint8Array as any);
            
              setTimeout(() => {
                client.destroy();
                setIsPrinting(false);
                Alert.alert('Éxito', 'Impresión de prueba enviada correctamente');
              }, 500);
            } catch (error: any) {
              client.destroy();
              setIsPrinting(false);
              Alert.alert('Error', 'Error al enviar datos: ' + error.message);
            }
          }
        );

        client.on('error', (error: any) => {
          client.destroy();
          setIsPrinting(false);
          Alert.alert(
            'Error de conexión',
            'No se pudo conectar a la impresora.\n\nVerifica:\n- IP correcta: ' + printerIP + '\n- Puerto: ' + printerPort + '\n- Que la tablet esté en la misma red WiFi'
          );
        });

        client.on('close', () => {
          setIsPrinting(false);
        });

        setTimeout(() => {
          if (client && !client.destroyed) {
            client.destroy();
            setIsPrinting(false);
            Alert.alert('Timeout', 'La impresora no respondió. Verifica la conexión.');
          }
        }, 10000);
      }
    } catch (error: any) {
      setIsPrinting(false);
      Alert.alert('Error', 'Error al generar la impresión: ' + error.message);
    }
  };

  const handleConnectionTypeChange = (useBT: boolean) => {
    setUseBluetooth(useBT);
    saveSettings();
  };

  const handleIPChange = (ip: string) => {
    setPrinterIP(ip);
    saveSettings();
  };

  const handlePortChange = (port: string) => {
    setPrinterPort(port);
    saveSettings();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
        >
          <Text style={styles.backButtonText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configuración</Text>
      </View>

      <ScrollView style={styles.settingsContainer}>
        <View style={styles.settingsSection}>
          <Text style={styles.settingsSectionTitle}>Tipo de Conexión</Text>
          <View style={styles.configRow}>
            <TouchableOpacity
              style={[
                styles.connectionTypeButton,
                !useBluetooth && styles.connectionTypeButtonActive,
              ]}
              onPress={() => handleConnectionTypeChange(false)}>
              <Text style={[
                styles.connectionTypeButtonText,
                !useBluetooth && styles.connectionTypeButtonTextActive,
              ]}>
                WiFi (TCP)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.connectionTypeButton,
                useBluetooth && styles.connectionTypeButtonActive,
              ]}
              onPress={() => handleConnectionTypeChange(true)}>
              <Text style={[
                styles.connectionTypeButtonText,
                useBluetooth && styles.connectionTypeButtonTextActive,
              ]}>
                Bluetooth
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {!useBluetooth ? (
          <View style={styles.settingsSection}>
            <Text style={styles.settingsSectionTitle}>Configuración de Impresora WiFi</Text>
            <Text style={styles.infoLabel}>Formato: 80mm (automático con WiFi)</Text>
            <View style={styles.configRow}>
              <View style={[styles.configInput, {marginRight: 10}]}>
                <Text style={styles.label}>IP de la Impresora</Text>
                <TextInput
                  style={styles.input}
                  value={printerIP}
                  onChangeText={handleIPChange}
                  placeholder="192.168.1.26"
                  keyboardType="numeric"
                  autoCapitalize="none"
                />
              </View>
              <View style={styles.configInput}>
                <Text style={styles.label}>Puerto</Text>
                <TextInput
                  style={styles.input}
                  value={printerPort}
                  onChangeText={handlePortChange}
                  placeholder="9100"
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.settingsSection}>
            <Text style={styles.settingsSectionTitle}>Configuración de Impresora Bluetooth</Text>
            {!bluetoothAvailable ? (
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Bluetooth no disponible</Text>
                <Text style={styles.infoValue}>La funcionalidad Bluetooth no está disponible en este dispositivo o no se pudo inicializar correctamente.</Text>
              </View>
            ) : bluetoothDevice ? (
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Dispositivo Conectado</Text>
                <Text style={styles.infoValue}>{bluetoothDevice.name || bluetoothDevice.address}</Text>
                <TouchableOpacity
                  style={styles.disconnectButton}
                  onPress={disconnectBluetoothDevice}>
                  <Text style={styles.disconnectButtonText}>Desconectar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text style={styles.infoLabel}>Formato: 58mm (automático con Bluetooth)</Text>
                <TouchableOpacity
                  style={[
                    styles.scanButton,
                    isScanning && styles.scanButtonDisabled,
                  ]}
                  onPress={scanBluetoothDevices}
                  disabled={isScanning}>
                  {isScanning ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.scanButtonText}>Escanear Dispositivos</Text>
                  )}
                </TouchableOpacity>
                
                {bluetoothDevices.length > 0 && (
                  <View style={styles.devicesList}>
                    {bluetoothDevices.map((device) => (
                      <TouchableOpacity
                        key={device.address}
                        style={styles.deviceItem}
                        onPress={() => connectBluetoothDevice(device)}
                        disabled={isConnecting}>
                        <Text style={styles.deviceName}>{device.name || 'Dispositivo sin nombre'}</Text>
                        <Text style={styles.deviceAddress}>{device.address}</Text>
                        {isConnecting && (
                          <ActivityIndicator size="small" color="#2196F3" style={{ marginTop: 5 }} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </>
            )}
          </View>
        )}

        <View style={styles.settingsSection}>
          <TouchableOpacity
            style={[
              styles.testPrintButton,
              isPrinting && styles.testPrintButtonDisabled,
            ]}
            onPress={handleTestPrint}
            disabled={isPrinting}>
            {isPrinting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.testPrintButtonText}>Impresión de Prueba</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.settingsSectionTitle}>Información del Dispositivo</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>IP Local del Dispositivo</Text>
            <Text style={styles.infoValue}>{localIP}</Text>
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.settingsSectionTitle}>Acerca de</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Versión</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Lecrepe 2025 todos los derechos</Text>
          <Text style={styles.footerText}>Elaborado por Ketxal Solution</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    paddingTop: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: '#E8A334',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  settingsContainer: {
    flex: 1,
    padding: 15,
  },
  settingsSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  settingsSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  configRow: {
    flexDirection: 'row',
  },
  configInput: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
  },
  infoCard: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  testPrintButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  testPrintButtonDisabled: {
    backgroundColor: '#ccc',
  },
  testPrintButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginBottom: 4,
  },
  connectionTypeButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  connectionTypeButtonActive: {
    backgroundColor: '#2196F3',
  },
  connectionTypeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  connectionTypeButtonTextActive: {
    color: '#fff',
  },
  scanButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  scanButtonDisabled: {
    backgroundColor: '#ccc',
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  devicesList: {
    marginTop: 15,
  },
  deviceItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  deviceAddress: {
    fontSize: 12,
    color: '#666',
  },
  disconnectButton: {
    backgroundColor: '#f44336',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  disconnectButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ConfigScreen;
