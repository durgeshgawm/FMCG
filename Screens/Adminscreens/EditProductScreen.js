import React, { useState } from 'react';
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
import { Picker } from '@react-native-picker/picker';
import { productAPI } from '../../services/api';

const EditProductScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: product.name,
    category: product.category,
    price: product.price.toString(),
    unit: product.unit,
    availableQty: product.availableQty.toString(),
    description: product.description || '',
    imageUrl: product.imageUrl || '',
    isActive: product.isActive,
  });

  const categories = [
    { label: 'Grains & Cereals', value: 'grains' },
    { label: 'Oils & Ghee', value: 'oils' },
    { label: 'Personal Care', value: 'personal_care' },
    { label: 'Spices & Masalas', value: 'spices' },
    { label: 'Pulses & Lentils', value: 'pulses' },
    { label: 'Dairy Products', value: 'dairy' },
    { label: 'Beverages', value: 'beverages' },
    { label: 'Healthy Snacks', value: 'snacks' },
    { label: 'Cleaning Products', value: 'cleaning' },
    { label: 'Other Products', value: 'other' },
  ];

  const units = [
    { label: 'Kilogram (kg)', value: 'kg' },
    { label: 'Gram (gm)', value: 'gm' },
    { label: 'Liter (ltr)', value: 'ltr' },
    { label: 'Milliliter (ml)', value: 'ml' },
    { label: 'Piece', value: 'piece' },
    { label: 'Pack', value: 'pack' },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter product name');
      return false;
    }
    if (!formData.price.trim()) {
      Alert.alert('Error', 'Please enter product price');
      return false;
    }
    if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return false;
    }
    if (!formData.availableQty.trim()) {
      Alert.alert('Error', 'Please enter available quantity');
      return false;
    }
    if (isNaN(formData.availableQty) || parseInt(formData.availableQty) < 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return false;
    }
    return true;
  };

  const handleUpdateProduct = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        availableQty: parseInt(formData.availableQty),
      };

      const response = await productAPI.update(product._id, productData);
      
      if (response.data.success) {
        Alert.alert(
          'Success',
          'Product updated successfully!',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } catch (error) {
      console.error('Update product error:', error);
      const message = error.response?.data?.message || 'Failed to update product. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = () => {
    const newStatus = !formData.isActive;
    const action = newStatus ? 'activate' : 'deactivate';
    
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} Product`,
      `Are you sure you want to ${action} this product?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          onPress: () => handleInputChange('isActive', newStatus),
        },
      ]
    );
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
        <Text style={styles.headerTitle}>Edit Product</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          {/* Product Status */}
          <View style={styles.statusContainer}>
            <Text style={styles.statusLabel}>Product Status:</Text>
            <TouchableOpacity
              style={[
                styles.statusButton,
                { backgroundColor: formData.isActive ? '#4caf50' : '#f44336' }
              ]}
              onPress={handleToggleActive}
            >
              <Text style={styles.statusButtonText}>
                {formData.isActive ? '✓ Active' : '✗ Inactive'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Product Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Product Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => handleInputChange('name', text)}
              placeholder="Enter product name"
            />
          </View>

          {/* Category */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Category *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.category}
                onValueChange={(value) => handleInputChange('category', value)}
                style={styles.picker}
              >
                {categories.map(cat => (
                  <Picker.Item key={cat.value} label={cat.label} value={cat.value} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Price and Unit */}
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Price *</Text>
              <TextInput
                style={styles.input}
                value={formData.price}
                onChangeText={(text) => handleInputChange('price', text)}
                placeholder="0.00"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.halfInput}>
              <Text style={styles.label}>Unit *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.unit}
                  onValueChange={(value) => handleInputChange('unit', value)}
                  style={styles.picker}
                >
                  {units.map(unit => (
                    <Picker.Item key={unit.value} label={unit.label} value={unit.value} />
                  ))}
                </Picker>
              </View>
            </View>
          </View>

          {/* Available Quantity */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Available Quantity *</Text>
            <TextInput
              style={styles.input}
              value={formData.availableQty}
              onChangeText={(text) => handleInputChange('availableQty', text)}
              placeholder="Enter quantity"
              keyboardType="numeric"
            />
          </View>

          {/* Description */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => handleInputChange('description', text)}
              placeholder="Enter product description (optional)"
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Image URL */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Image URL</Text>
            <TextInput
              style={styles.input}
              value={formData.imageUrl}
              onChangeText={(text) => handleInputChange('imageUrl', text)}
              placeholder="Enter image URL (optional)"
            />
          </View>

          {/* Update Product Button */}
          <TouchableOpacity
            style={[styles.updateButton, loading && styles.updateButtonDisabled]}
            onPress={handleUpdateProduct}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.updateButtonText}>Update Product</Text>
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
  form: {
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
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statusButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  inputContainer: {
    marginBottom: 20,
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  picker: {
    height: 50,
  },
  updateButton: {
    backgroundColor: '#1976d2',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  updateButtonDisabled: {
    backgroundColor: '#90caf9',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default EditProductScreen;
