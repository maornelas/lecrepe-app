import RNBluetoothClassic, {
  BluetoothDevice,
  BluetoothEventSubscription,
} from 'react-native-bluetooth-classic';

/**
 * Bluetooth Service - Handles Bluetooth printer connections and printing
 */
export class BluetoothService {
  private static connectedDevice: BluetoothDevice | null = null;
  private static eventSubscriptions: BluetoothEventSubscription[] = [];

  /**
   * Check if Bluetooth is available
   */
  static async isBluetoothAvailable(): Promise<boolean> {
    try {
      return await RNBluetoothClassic.isBluetoothEnabled();
    } catch (error) {
      console.error('Error checking Bluetooth availability:', error);
      return false;
    }
  }

  /**
   * Request Bluetooth permissions (Android)
   */
  static async requestPermissions(): Promise<boolean> {
    try {
      // On Android, permissions are handled by the manifest
      // This is mainly for iOS or future permission handling
      return true;
    } catch (error) {
      console.error('Error requesting Bluetooth permissions:', error);
      return false;
    }
  }

  /**
   * Get paired Bluetooth devices
   */
  static async getPairedDevices(): Promise<BluetoothDevice[]> {
    try {
      const devices = await RNBluetoothClassic.getBondedDevices();
      console.log('📱 Paired devices:', devices);
      return devices;
    } catch (error) {
      console.error('Error getting paired devices:', error);
      throw error;
    }
  }

  /**
   * Discover Bluetooth devices
   */
  static async discoverDevices(): Promise<BluetoothDevice[]> {
    try {
      // Start discovery and wait for devices
      await RNBluetoothClassic.startDiscovery();
      
      // Wait a bit for devices to be discovered
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Get discovered devices
      const devices = await RNBluetoothClassic.getDiscoveredDevices();
      console.log('🔍 Discovered devices:', devices);
      
      // Cancel discovery
      await RNBluetoothClassic.cancelDiscovery();
      
      return devices;
    } catch (error) {
      console.error('Error discovering devices:', error);
      // Try to cancel discovery even if there was an error
      try {
        await RNBluetoothClassic.cancelDiscovery();
      } catch (e) {
        // Ignore cancel errors
      }
      throw error;
    }
  }

  /**
   * Connect to a Bluetooth device
   */
  static async connectToDevice(deviceAddress: string): Promise<boolean> {
    try {
      console.log('🔌 Connecting to device:', deviceAddress);
      
      // Disconnect from previous device if connected
      if (this.connectedDevice) {
        await this.disconnect();
      }

      const device = await RNBluetoothClassic.connectToDevice(deviceAddress);
      this.connectedDevice = device;
      
      console.log('✅ Connected to device:', device.name || deviceAddress);
      return true;
    } catch (error: any) {
      console.error('❌ Error connecting to device:', error);
      this.connectedDevice = null;
      throw new Error(`Error al conectar: ${error.message || 'Error desconocido'}`);
    }
  }

  /**
   * Disconnect from current device
   */
  static async disconnect(): Promise<void> {
    try {
      if (this.connectedDevice) {
        await this.connectedDevice.disconnect();
        console.log('🔌 Disconnected from device');
      }
      
      // Remove all event subscriptions
      this.eventSubscriptions.forEach((subscription) => {
        subscription.remove();
      });
      this.eventSubscriptions = [];
      
      this.connectedDevice = null;
    } catch (error) {
      console.error('Error disconnecting:', error);
      this.connectedDevice = null;
    }
  }

  /**
   * Check if a device is connected
   */
  static isConnected(): boolean {
    if (!this.connectedDevice) {
      return false;
    }
    try {
      return this.connectedDevice.isConnected();
    } catch (error) {
      return false;
    }
  }

  /**
   * Get connected device info
   */
  static getConnectedDevice(): BluetoothDevice | null {
    return this.connectedDevice;
  }

  /**
   * Send data to connected printer
   */
  static async sendData(data: string | Uint8Array): Promise<boolean> {
    try {
      if (!this.connectedDevice) {
        throw new Error('No hay dispositivo conectado');
      }

      if (!this.connectedDevice.isConnected()) {
        throw new Error('El dispositivo no está conectado');
      }

      console.log('📤 Sending data to printer...');
      
      // Convert to string if needed
      let dataToSend: string;
      if (typeof data === 'string') {
        dataToSend = data;
      } else {
        // Convert Uint8Array to string
        dataToSend = String.fromCharCode(...Array.from(data));
      }

      // Write data to device
      await this.connectedDevice.write(dataToSend);
      console.log('✅ Data sent successfully');
      return true;
    } catch (error: any) {
      console.error('❌ Error sending data:', error);
      throw new Error(`Error al enviar datos: ${error.message || 'Error desconocido'}`);
    }
  }

  /**
   * Print test receipt
   */
  static async printTestReceipt(): Promise<boolean> {
    try {
      if (!this.isConnected()) {
        throw new Error('No hay impresora conectada');
      }

      console.log('🖨️ Printing test receipt...');

      // ESC/POS commands for test receipt
      const ESC = '\x1B';
      const GS = '\x1D';
      
      let commands = '';
      
      // Initialize printer
      commands += ESC + '@'; // Initialize
      
      // Center align
      commands += ESC + 'a' + '\x01'; // Center
      
      // Title
      commands += ESC + '!' + '\x08'; // Double height and width
      commands += 'LECREPE APP\n';
      commands += ESC + '!' + '\x00'; // Normal size
      commands += '----------------\n';
      commands += '\n';
      
      // Test text
      commands += ESC + 'a' + '\x00'; // Left align
      commands += 'Impresion de Prueba\n';
      commands += '\n';
      commands += 'Fecha: ' + new Date().toLocaleString('es-MX') + '\n';
      commands += '\n';
      commands += '----------------\n';
      commands += '\n';
      
      // Center align
      commands += ESC + 'a' + '\x01'; // Center
      commands += '✅ Conexion exitosa\n';
      commands += '\n';
      
      // Cut paper
      commands += GS + 'V' + '\x41' + '\x03'; // Partial cut
      
      // Feed paper
      commands += '\n\n\n';
      
      await this.sendData(commands);
      console.log('✅ Test receipt printed successfully');
      return true;
    } catch (error: any) {
      console.error('❌ Error printing test receipt:', error);
      throw error;
    }
  }
}

