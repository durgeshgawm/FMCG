import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { storage } from '../services/api';

const CartIcon = ({ color }) => {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadCartCount();
    
    // Listen for cart updates
    const interval = setInterval(loadCartCount, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadCartCount = async () => {
    try {
      const cartItems = await storage.getCartData();
      const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
      setCartCount(totalItems);
    } catch (error) {
      console.error('Error loading cart count:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.icon, { color }]}>🛒</Text>
      {cartCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {cartCount > 99 ? '99+' : cartCount}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  icon: {
    fontSize: 20,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default CartIcon;
