import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { orderAPI, storage } from '../../services/api';

const CheckoutScreen = ({ route, navigation }) => {
  const { cartItems, totalAmount } = route.params;
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  
  // Address form state
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [mobile, setMobile] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const { userData: user } = await storage.getAuthData();
      setUserData(user);
      setMobile(user?.mobile || '');
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const validateForm = () => {
    if (!address.street.trim()) {
      Alert.alert('Error', 'Please enter street address');
      return false;
    }
    if (!address.city.trim()) {
      Alert.alert('Error', 'Please enter city');
      return false;
    }
    if (!address.state.trim()) {
      Alert.alert('Error', 'Please enter state');
      return false;
    }
    if (!address.pincode.trim()) {
      Alert.alert('Error', 'Please enter pincode');
      return false;
    }
    if (!/^[0-9]{6}$/.test(address.pincode)) {
      Alert.alert('Error', 'Please enter a valid 6-digit pincode');
      return false;
    }
    if (!mobile.trim()) {
      Alert.alert('Error', 'Please enter mobile number');
      return false;
    }
    if (!/^[0-9]{10}$/.test(mobile)) {
      Alert.alert('Error', 'Please enter a valid 10-digit mobile number');
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const orderData = {
        items: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        address,
        mobile,
      };

      const response = await orderAPI.create(orderData);
      
      if (response.data.success) {
        // Clear cart after successful order
        await storage.clearCartData();
        
        Alert.alert(
          'Order Placed Successfully!',
          `Your order has been placed. Order ID: ${response.data.data.order._id.slice(-8)}`,
          [
            {
              text: 'View Orders',
              onPress: () => {
                navigation.navigate('OrdersTab', { screen: 'MyOrders' });
              },
            },
          ]
        );
      }
    } catch (error) {
      console.error('Place order error:', error);
      const message = error.response?.data?.message || 'Failed to place order. Please try again.';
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
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {cartItems.map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <Text style={styles.orderItemName}>{item.productName}</Text>
              <Text style={styles.orderItemDetails}>
                {item.quantity} {item.unit} × ₹{item.price} = ₹{(item.quantity * item.price).toFixed(2)}
              </Text>
            </View>
          ))}
          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total Amount: ₹{totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Street Address *</Text>
            <TextInput
              style={styles.input}
              value={address.street}
              onChangeText={(text) => setAddress({...address, street: text})}
              placeholder="Enter your street address"
              multiline
              numberOfLines={2}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>City *</Text>
              <TextInput
                style={styles.input}
                value={address.city}
                onChangeText={(text) => setAddress({...address, city: text})}
                placeholder="City"
              />
            </View>
            
            <View style={styles.halfInput}>
              <Text style={styles.label}>State *</Text>
              <TextInput
                style={styles.input}
                value={address.state}
                onChangeText={(text) => setAddress({...address, state: text})}
                placeholder="State"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Pincode *</Text>
            <TextInput
              style={styles.input}
              value={address.pincode}
              onChangeText={(text) => setAddress({...address, pincode: text})}
              placeholder="6-digit pincode"
              keyboardType="numeric"
              maxLength={6}
            />
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Mobile Number *</Text>
            <TextInput
              style={styles.input}
              value={mobile}
              onChangeText={setMobile}
              placeholder="10-digit mobile number"
              keyboardType="numeric"
              maxLength={10}
            />
          </View>
        </View>

        {/* Payment Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment</Text>
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentText}>💰 Cash on Delivery (COD)</Text>
            <Text style={styles.paymentSubtext}>
              Pay when your order is delivered to your doorstep
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Place Order Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[styles.placeOrderButton, loading && styles.placeOrderButtonDisabled]}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeOrderButtonText}>
              Place Order - ₹{totalAmount.toFixed(2)}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2e7d32',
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
  orderItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  orderItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  orderItemDetails: {
    fontSize: 14,
    color: '#666',
  },
  totalContainer: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#2e7d32',
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32',
    textAlign: 'right',
  },
  inputContainer: {
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 0.48,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  paymentInfo: {
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  paymentText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 5,
  },
  paymentSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  bottomContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  placeOrderButton: {
    backgroundColor: '#2e7d32',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  placeOrderButtonDisabled: {
    backgroundColor: '#a5d6a7',
  },
  placeOrderButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default CheckoutScreen;
