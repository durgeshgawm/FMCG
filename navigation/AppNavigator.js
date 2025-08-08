import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, StyleSheet, Text } from 'react-native';

// Import screens
import LoginScreen from '../Screens/Auth/LoginScreen';

// Customer screens
import HomeScreen from '../Screens/Userscreens/HomeScreen';
import ProductListScreen from '../Screens/Userscreens/ProductListScreen';
import ProductDetailScreen from '../Screens/Userscreens/ProductDetailScreen';
import CartScreen from '../Screens/Userscreens/CartScreen';
import CheckoutScreen from '../Screens/Userscreens/CheckoutScreen';
import MyOrdersScreen from '../Screens/Userscreens/MyOrdersScreen';
import OrderDetailScreen from '../Screens/Userscreens/OrderDetailScreen';

// Admin screens
import DashboardScreen from '../Screens/Adminscreens/DashboardScreen';
import AdminOrderDetailScreen from '../Screens/Adminscreens/AdminOrderDetailScreen';
import InventoryScreen from '../Screens/Adminscreens/InventoryScreen';
import AddProductScreen from '../Screens/Adminscreens/AddProductScreen';
import EditProductScreen from '../Screens/Adminscreens/EditProductScreen';

import { storage } from '../services/api';
import CartIcon from '../components/CartIcon';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
  </Stack.Navigator>
);

// Home Stack for Customer
const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="ProductList" component={ProductListScreen} />
    <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
  </Stack.Navigator>
);

// Cart Stack for Customer
const CartStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Cart" component={CartScreen} />
    <Stack.Screen name="Checkout" component={CheckoutScreen} />
  </Stack.Navigator>
);

// Orders Stack for Customer
const OrdersStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
    <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
  </Stack.Navigator>
);

// Customer Tab Navigator
const CustomerTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#2e7d32',
      tabBarInactiveTintColor: '#666',
      tabBarStyle: {
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        height: 60,
        paddingBottom: 5,
        paddingTop: 5,
      },
    }}
  >
    <Tab.Screen
      name="HomeTab"
      component={HomeStack}
      options={{
        tabBarLabel: 'Home',
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 20, color }}>🏠</Text>
        ),
      }}
    />
    <Tab.Screen
      name="CartTab"
      component={CartStack}
      options={{
        tabBarLabel: 'Cart',
        tabBarIcon: ({ color }) => (
          <CartIcon color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="OrdersTab"
      component={OrdersStack}
      options={{
        tabBarLabel: 'Orders',
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 20, color }}>📦</Text>
        ),
      }}
    />
  </Tab.Navigator>
);

// Dashboard Stack for Admin
const DashboardStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Dashboard" component={DashboardScreen} />
    <Stack.Screen name="AdminOrderDetail" component={AdminOrderDetailScreen} />
  </Stack.Navigator>
);

// Inventory Stack for Admin
const InventoryStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Inventory" component={InventoryScreen} />
    <Stack.Screen name="AddProduct" component={AddProductScreen} />
    <Stack.Screen name="EditProduct" component={EditProductScreen} />
  </Stack.Navigator>
);

// Admin Tab Navigator
const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#1976d2',
      tabBarInactiveTintColor: '#666',
      tabBarStyle: {
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        height: 60,
        paddingBottom: 5,
        paddingTop: 5,
      },
    }}
  >
    <Tab.Screen
      name="DashboardTab"
      component={DashboardStack}
      options={{
        tabBarLabel: 'Orders',
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 20, color }}>📊</Text>
        ),
      }}
    />
    <Tab.Screen
      name="InventoryTab"
      component={InventoryStack}
      options={{
        tabBarLabel: 'Products',
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 20, color }}>📦</Text>
        ),
      }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const { token, role } = await storage.getAuthData();
      if (token && role) {
        setUserRole(role);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2e7d32" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!userRole ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : userRole === 'admin' ? (
          <Stack.Screen name="AdminStack" component={AdminTabs} />
        ) : (
          <Stack.Screen name="CustomerStack" component={CustomerTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
});

export default AppNavigator;
