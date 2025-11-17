import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import { OrderLecrepeService } from '../services/orderLecrepeService';
import { StorageService } from '../services/storageService';
import { Order } from '../types';

interface KitchenScreenProps {
  navigation?: any;
}

const KitchenScreen: React.FC<KitchenScreenProps> = ({ navigation }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderDetailOpen, setOrderDetailOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadOrders();
    // Auto-refresh every 5 seconds
    const interval = setInterval(() => {
      loadOrders(true);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async (silent: boolean = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }
      const idStore = await StorageService.getItem('idStore');
      if (!idStore) {
        Alert.alert('Error', 'No se encontró el ID de la tienda');
        return;
      }

      const response = await OrderLecrepeService.getAllOrdersLecrepe(parseInt(idStore));
      if (response.data) {
        setOrders(response.data);
      }
    } catch (error: any) {
      console.error('Error loading orders:', error);
      if (!silent) {
        Alert.alert('Error', 'No se pudieron cargar las órdenes');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const getPendingOrders = () => {
    return orders.filter((order) => order.status === 'Pendiente');
  };

  const getReadyOrders = () => {
    return orders.filter((order) => order.status === 'Lista');
  };

  const getClosedOrders = () => {
    return orders.filter(
      (order) => order.status === 'Cerrada' || order.status === 'Entregada'
    );
  };

  const getCanceledOrders = () => {
    return orders.filter((order) => order.status === 'Cancelada');
  };

  const getCurrentOrders = () => {
    switch (activeTab) {
      case 0:
        return getPendingOrders();
      case 1:
        return getReadyOrders();
      case 2:
        return getClosedOrders();
      case 3:
        return getCanceledOrders();
      default:
        return getPendingOrders();
    }
  };

  const handleMarkAsReady = async (orderId: number) => {
    try {
      await OrderLecrepeService.markOrderAsReady(orderId);
      Alert.alert('Éxito', 'Orden marcada como lista');
      loadOrders();
    } catch (error: any) {
      Alert.alert('Error', 'No se pudo marcar la orden como lista');
    }
  };

  const handleMarkAsDelivered = async (orderId: number) => {
    try {
      await OrderLecrepeService.markOrderAsDelivered(orderId);
      Alert.alert('Éxito', 'Orden marcada como entregada');
      loadOrders();
    } catch (error: any) {
      Alert.alert('Error', 'No se pudo marcar la orden como entregada');
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    Alert.alert(
      'Cancelar Orden',
      '¿Estás seguro de que deseas cancelar esta orden?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí',
          style: 'destructive',
          onPress: async () => {
            try {
              await OrderLecrepeService.cancelOrderLecrepe(orderId);
              Alert.alert('Éxito', 'Orden cancelada');
              loadOrders();
            } catch (error: any) {
              Alert.alert('Error', 'No se pudo cancelar la orden');
            }
          },
        },
      ]
    );
  };

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
    setOrderDetailOpen(true);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Cargando órdenes...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentOrders = getCurrentOrders();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
        >
          <Text style={styles.backButtonText}>← Regresar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>COCINA</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 0 && styles.tabActive]}
          onPress={() => setActiveTab(0)}
        >
          <Text
            style={[styles.tabText, activeTab === 0 && styles.tabTextActive]}
          >
            Pendientes ({getPendingOrders().length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 1 && styles.tabActive]}
          onPress={() => setActiveTab(1)}
        >
          <Text
            style={[styles.tabText, activeTab === 1 && styles.tabTextActive]}
          >
            Listas ({getReadyOrders().length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 2 && styles.tabActive]}
          onPress={() => setActiveTab(2)}
        >
          <Text
            style={[styles.tabText, activeTab === 2 && styles.tabTextActive]}
          >
            Cerradas ({getClosedOrders().length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 3 && styles.tabActive]}
          onPress={() => setActiveTab(3)}
        >
          <Text
            style={[styles.tabText, activeTab === 3 && styles.tabTextActive]}
          >
            Canceladas ({getCanceledOrders().length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Orders List */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {currentOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay órdenes en esta categoría</Text>
          </View>
        ) : (
          <View style={styles.ordersContainer}>
            {currentOrders.map((order) => (
              <TouchableOpacity
                key={order._id || order.id_order}
                style={[
                  styles.orderCard,
                  order.status === 'Lista' && styles.orderCardReady,
                  order.status === 'Pendiente' && styles.orderCardPending,
                ]}
                onPress={() => handleOrderClick(order)}
              >
                <View style={styles.orderHeader}>
                  <Text style={styles.orderNumber}>#{order.id_order}</Text>
                  <Text style={styles.orderTime}>
                    {formatDate(order.creation_date || order.date)}
                  </Text>
                </View>
                <Text style={styles.orderName}>
                  {order.client?.name || order.name || 'Cliente General'}
                </Text>
                {order.togo ? (
                  <View style={styles.togoBadge}>
                    <Text style={styles.togoText}>PARA LLEVAR</Text>
                  </View>
                ) : (
                  <Text style={styles.tableText}>Mesa: {order.id_place || 'N/A'}</Text>
                )}
                <View style={styles.productsContainer}>
                  {order.items?.slice(0, 3).map((item, index) => (
                    <Text key={index} style={styles.productText}>
                      • {item.product_name} - {item.type_name} x{item.units}
                    </Text>
                  ))}
                  {order.products?.slice(0, 3).map((product, index) => (
                    <Text key={index} style={styles.productText}>
                      • {product.product_name} - {product.type_name} x{product.units}
                    </Text>
                  ))}
                  {(order.items?.length || order.products?.length || 0) > 3 && (
                    <Text style={styles.moreProductsText}>
                      +{(order.items?.length || order.products?.length || 0) - 3} más
                    </Text>
                  )}
                </View>
                <View style={styles.orderActions}>
                  {order.status === 'Pendiente' && (
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleMarkAsReady(order.id_order)}
                    >
                      <Text style={styles.actionButtonText}>✓ Lista</Text>
                    </TouchableOpacity>
                  )}
                  {order.status === 'Lista' && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.actionButtonDelivered]}
                      onPress={() => handleMarkAsDelivered(order.id_order)}
                    >
                      <Text style={styles.actionButtonText}>✓ Entregada</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Order Detail Modal */}
      <Modal
        visible={orderDetailOpen}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setOrderDetailOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Orden #{selectedOrder?.id_order}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setOrderDetailOpen(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            {selectedOrder && (
              <ScrollView style={styles.modalBody}>
                <Text style={styles.detailLabel}>Cliente:</Text>
                <Text style={styles.detailValue}>
                  {selectedOrder.client?.name || selectedOrder.name || 'N/A'}
                </Text>
                <Text style={styles.detailLabel}>Estado:</Text>
                <Text style={styles.detailValue}>{selectedOrder.status}</Text>
                <Text style={styles.detailLabel}>Productos:</Text>
                {selectedOrder.items?.map((item, index) => (
                  <View key={index} style={styles.productItem}>
                    <Text style={styles.productName}>
                      {item.product_name} - {item.type_name}
                    </Text>
                    <Text style={styles.productDetails}>
                      Cantidad: {item.units} | Precio: ${item.type_price.toFixed(2)}
                    </Text>
                    {item.toppings && item.toppings.length > 0 && (
                      <Text style={styles.toppingsText}>
                        Toppings: {item.toppings.map((t: any) => t.name).join(', ')}
                      </Text>
                    )}
                    {item.extras && item.extras.length > 0 && (
                      <Text style={styles.extrasText}>
                        Extras: {item.extras.map((e: any) => e.name).join(', ')}
                      </Text>
                    )}
                  </View>
                ))}
                {selectedOrder.products?.map((product, index) => (
                  <View key={index} style={styles.productItem}>
                    <Text style={styles.productName}>
                      {product.product_name} - {product.type_name}
                    </Text>
                    <Text style={styles.productDetails}>
                      Cantidad: {product.units} | Precio: ${product.type_price.toFixed(2)}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: '#2196F3',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#FF9800',
  },
  tabText: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  tabTextActive: {
    color: '#FF9800',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  ordersContainer: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  orderCardPending: {
    borderColor: '#F44336',
    backgroundColor: '#ffebee',
  },
  orderCardReady: {
    borderColor: '#FF9800',
    backgroundColor: '#fff3e0',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  orderTime: {
    fontSize: 12,
    color: '#666',
  },
  orderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  togoBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFC107',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },
  togoText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#333',
  },
  tableText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  productsContainer: {
    marginBottom: 12,
  },
  productText: {
    fontSize: 13,
    color: '#333',
    marginBottom: 4,
  },
  moreProductsText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  orderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#FF9800',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  actionButtonDelivered: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#666',
  },
  modalBody: {
    padding: 16,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 12,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  productItem: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  productDetails: {
    fontSize: 12,
    color: '#666',
  },
  toppingsText: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  extrasText: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
    fontStyle: 'italic',
  },
});

export default KitchenScreen;

