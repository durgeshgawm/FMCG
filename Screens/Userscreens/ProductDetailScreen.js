import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import { storage } from '../../services/api';

const ProductDetailScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const [quantity, setQuantity] = useState(1);
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    loadCartItems();
  }, []);

  const loadCartItems = async () => {
    try {
      const items = await storage.getCartData();
      setCartItems(items);
    } catch (error) {
      console.error('Error loading cart items:', error);
    }
  };

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= product.availableQty) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = async () => {
    try {
      const existingItemIndex = cartItems.findIndex(
        item => item.productId === product._id
      );

      let updatedCartItems;
      
      if (existingItemIndex >= 0) {
        // Update existing item
        updatedCartItems = [...cartItems];
        const newQuantity = updatedCartItems[existingItemIndex].quantity + quantity;
        
        if (newQuantity > product.availableQty) {
          Alert.alert(
            'Insufficient Stock',
            `Only ${product.availableQty} ${product.unit} available. You already have ${updatedCartItems[existingItemIndex].quantity} in cart.`
          );
          return;
        }
        
        updatedCartItems[existingItemIndex].quantity = newQuantity;
      } else {
        // Add new item
        const cartItem = {
          productId: product._id,
          productName: product.name,
          price: product.price,
          unit: product.unit,
          quantity: quantity,
          availableQty: product.availableQty,
        };
        updatedCartItems = [...cartItems, cartItem];
      }

      await storage.setCartData(updatedCartItems);
      setCartItems(updatedCartItems);

      Alert.alert(
        'Success',
        `${product.name} added to cart!`,
        [
          { text: 'Continue Shopping', style: 'cancel' },
          { 
            text: 'View Cart', 
            onPress: () => navigation.navigate('CartTab', { screen: 'Cart' })
          }
        ]
      );
    } catch (error) {
      console.error('Error adding to cart:', error);
      Alert.alert('Error', 'Failed to add item to cart. Please try again.');
    }
  };

  const getCartQuantity = () => {
    const cartItem = cartItems.find(item => item.productId === product._id);
    return cartItem ? cartItem.quantity : 0;
  };

  const getTotalPrice = () => {
    return (product.price * quantity).toFixed(2);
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
        <Text style={styles.headerTitle}>Product Details</Text>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => navigation.navigate('CartTab', { screen: 'Cart' })}
        >
          <Text style={styles.cartButtonText}>🛒 Cart</Text>
          {cartItems.length > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Product Info */}
        <View style={styles.productContainer}>
          <View style={styles.productHeader}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productCategory}>
              Category: {product.category.replace('_', ' ').toUpperCase()}
            </Text>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.productPrice}>₹{product.price}</Text>
            <Text style={styles.productUnit}>per {product.unit}</Text>
          </View>

          <View style={styles.stockContainer}>
            <Text style={styles.stockLabel}>Available Stock:</Text>
            <Text style={[
              styles.stockValue,
              product.availableQty === 0 && styles.outOfStock
            ]}>
              {product.availableQty} {product.unit}
            </Text>
          </View>

          {getCartQuantity() > 0 && (
            <View style={styles.cartInfoContainer}>
              <Text style={styles.cartInfoText}>
                Already in cart: {getCartQuantity()} {product.unit}
              </Text>
            </View>
          )}

          {product.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>Description</Text>
              <Text style={styles.descriptionText}>{product.description}</Text>
            </View>
          )}
        </View>

        {/* Quantity Selector */}
        {product.availableQty > 0 && (
          <View style={styles.quantityContainer}>
            <Text style={styles.quantityLabel}>Quantity</Text>
            <View style={styles.quantitySelector}>
              <TouchableOpacity
                style={[styles.quantityButton, quantity <= 1 && styles.quantityButtonDisabled]}
                onPress={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              
              <TextInput
                style={styles.quantityInput}
                value={quantity.toString()}
                onChangeText={(text) => {
                  const num = parseInt(text) || 1;
                  if (num >= 1 && num <= product.availableQty) {
                    setQuantity(num);
                  }
                }}
                keyboardType="numeric"
                textAlign="center"
              />
              
              <TouchableOpacity
                style={[
                  styles.quantityButton,
                  quantity >= product.availableQty && styles.quantityButtonDisabled
                ]}
                onPress={() => handleQuantityChange(1)}
                disabled={quantity >= product.availableQty}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.totalPrice}>
              Total: ₹{getTotalPrice()}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Add to Cart Button */}
      {product.availableQty > 0 && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={handleAddToCart}
          >
            <Text style={styles.addToCartButtonText}>
              Add {quantity} {product.unit} to Cart - ₹{getTotalPrice()}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {product.availableQty === 0 && (
        <View style={styles.bottomContainer}>
          <View style={styles.outOfStockButton}>
            <Text style={styles.outOfStockButtonText}>Out of Stock</Text>
          </View>
        </View>
      )}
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
    justifyContent: 'space-between',
  },
  backButton: {
    flex: 1,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 2,
    textAlign: 'center',
  },
  cartButton: {
    flex: 1,
    alignItems: 'flex-end',
    position: 'relative',
  },
  cartButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cartBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  productContainer: {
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
  productHeader: {
    marginBottom: 15,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  productCategory: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 15,
  },
  productPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  productUnit: {
    fontSize: 16,
    color: '#666',
    marginLeft: 5,
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  stockLabel: {
    fontSize: 16,
    color: '#333',
    marginRight: 10,
  },
  stockValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  outOfStock: {
    color: '#ff4444',
  },
  cartInfoContainer: {
    backgroundColor: '#e8f5e8',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  cartInfoText: {
    color: '#2e7d32',
    fontWeight: '600',
    textAlign: 'center',
  },
  descriptionContainer: {
    marginTop: 10,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  quantityContainer: {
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
  quantityLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  quantityButton: {
    backgroundColor: '#2e7d32',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    backgroundColor: '#ccc',
  },
  quantityButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    width: 80,
    height: 40,
    marginHorizontal: 15,
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
    textAlign: 'center',
  },
  bottomContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  addToCartButton: {
    backgroundColor: '#2e7d32',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  addToCartButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  outOfStockButton: {
    backgroundColor: '#ccc',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  outOfStockButtonText: {
    color: '#666',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ProductDetailScreen;
