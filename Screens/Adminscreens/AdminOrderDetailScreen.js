import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { orderAPI } from '../../services/api';

const AdminOrderDetailScreen = ({ route, navigation }) => {
  const [order, setOrder] = useState(route.params.order);
  const [loading, setLoading] = useState(false);
  
  // Status update state
  const [newStatus, setNewStatus] = useState(order.status);
  const [newPaymentStatus, setNewPaymentStatus] = useState(order.paymentStatus);
  
  // Tracking update state
  const [courier, setCourier] = useState(order.tracking.courier || '');
  const [trackingId, setTrackingId] = useState(order.tracking.trackingId || '');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');

  const statusOptions = [
    'placed',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ];

  const paymentStatusOptions = [
    'pending',
    'paid',
    'failed'
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'placed': return '#ff9800';
      case 'confirmed': return '#2196f3';
      case 'processing': return '#9c27b0';
      case 'shipped': return '#3f51b5';
      case 'delivered': return '#4caf50';
      case 'cancelled': return '#f44336';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return '#4caf50';
      case 'pending': return '#ff9800';
      case 'failed': return '#f44336';
      default: return '#666';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleUpdateStatus = async () => {
    if (newStatus === order.status) {
      Alert.alert('Info', 'Status is already set to this value.');
      return;
    }

    setLoading(true);
    try {
      const response = await orderAPI.updateStatus(order._id, newStatus);
      if (response.data.success) {
        setOrder(response.data.data.order);
        Alert.alert('Success', 'Order status updated successfully!');
      }
    } catch (error) {
      console.error('Update status error:', error);
      const message = error.response?.data?.message || 'Failed to update status.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePaymentStatus = async () => {
    if (newPaymentStatus === order.paymentStatus) {
      Alert.alert('Info', 'Payment status is already set to this value.');
      return;
    }

    setLoading(true);
    try {
      const response = await orderAPI.updatePayment(order._id, newPaymentStatus);
      if (response.data.success) {
        setOrder(response.data.data.order);
        Alert.alert('Success', 'Payment status updated successfully!');
      }
    } catch (error) {
      console.error('Update payment status error:', error);
      const message = error.response?.data?.message || 'Failed to update payment status.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTracking = async () => {
    if (!courier.trim() && !trackingId.trim()) {
      Alert.alert('Error', 'Please provide courier name or tracking ID.');
      return;
    }

    setLoading(true);
    try {
      const trackingData = {
        courier: courier.trim(),
        trackingId: trackingId.trim(),
      };

      if (estimatedDelivery) {
        trackingData.estimatedDelivery = new Date(estimatedDelivery).toISOString();
      }

      const response = await orderAPI.updateTracking(order._id, trackingData);
      if (response.data.success) {
        setOrder(response.data.data.order);
        Alert.alert('Success', 'Tracking information updated successfully!');
      }
    } catch (error) {
      console.error('Update tracking error:', error);
      const message = error.response?.data?.message || 'Failed to update tracking information.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Order</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Order Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Information</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order ID:</Text>
            <Text style={styles.infoValue}>#{order._id.slice(-8).toUpperCase()}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Customer:</Text>
            <Text style={styles.infoValue}>{order.customerName}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order Date:</Text>
            <Text style={styles.infoValue}>{formatDate(order.createdAt)}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Current Status:</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
              <Text style={styles.statusText}>{getStatusText(order.status)}</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment:</Text>
            <View style={[styles.statusBadge, { backgroundColor: getPaymentStatusColor(order.paymentStatus) }]}>
              <Text style={styles.statusText}>{getStatusText(order.paymentStatus)}</Text>
            </View>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {order.items.map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.productName}</Text>
                <Text style={styles.itemDetails}>
                  {item.quantity} {item.unit} × ₹{item.price}
                </Text>
              </View>
              <Text style={styles.itemTotal}>
                ₹{(item.quantity * item.price).toFixed(2)}
              </Text>
            </View>
          ))}
          
          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>
              Total Amount: ₹{order.totalAmount.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <Text style={styles.addressText}>
            {order.address.street}
          </Text>
          <Text style={styles.addressText}>
            {order.address.city}, {order.address.state}
          </Text>
          <Text style={styles.addressText}>
            Pincode: {order.address.pincode}
          </Text>
          <Text style={styles.addressText}>
            Mobile: {order.mobile}
          </Text>
        </View>

        {/* Update Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Update Order Status</Text>
          
          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Order Status</Text>
            <View style={styles.picker}>
              <Picker
                selectedValue={newStatus}
                onValueChange={setNewStatus}
              >
                {statusOptions.map(status => (
                  <Picker.Item 
                    key={status} 
                    label={getStatusText(status)} 
                    value={status} 
                  />
                ))}
              </Picker>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.updateButton, loading && styles.updateButtonDisabled]}
            onPress={handleUpdateStatus}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.updateButtonText}>Update Status</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Update Payment Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Update Payment Status</Text>
          
          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Payment Status</Text>
            <View style={styles.picker}>
              <Picker
                selectedValue={newPaymentStatus}
                onValueChange={setNewPaymentStatus}
              >
                {paymentStatusOptions.map(status => (
                  <Picker.Item 
                    key={status} 
                    label={getStatusText(status)} 
                    value={status} 
                  />
                ))}
              </Picker>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.updateButton, loading && styles.updateButtonDisabled]}
            onPress={handleUpdatePaymentStatus}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.updateButtonText}>Update Payment</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Update Tracking */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Update Tracking Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Courier Service</Text>
            <TextInput
              style={styles.input}
              value={courier}
              onChangeText={setCourier}
              placeholder="e.g., Blue Dart, DTDC, India Post"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Tracking ID</Text>
            <TextInput
              style={styles.input}
              value={trackingId}
              onChangeText={setTrackingId}
              placeholder="Enter tracking/AWB number"
            />
          </View>

          <TouchableOpacity
            style={[styles.updateButton, loading && styles.updateButtonDisabled]}
            onPress={handleUpdateTracking}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.updateButtonText}>Update Tracking</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#1976d2',
    padding: 20,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 15,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 14,
    color: '#666',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  totalContainer: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#1976d2',
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976d2',
    textAlign: 'right',
  },
  addressText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    lineHeight: 24,
  },
  pickerContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  picker: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  inputContainer: {
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  updateButton: {
    backgroundColor: '#1976d2',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  updateButtonDisabled: {
    backgroundColor: '#90caf9',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AdminOrderDetailScreen;
