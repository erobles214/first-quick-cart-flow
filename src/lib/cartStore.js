// Simple cart state management
let cartItems = [];
let listeners = [];

function notify() {
  listeners.forEach(fn => fn(getCart()));
}

export function subscribeCart(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter(l => l !== fn); };
}

export function getCart() {
  const subtotal = cartItems.reduce((sum, item) => sum + item.item_price * item.quantity, 0);
  const tax = cartItems.reduce((sum, item) => {
    const rate = (item.tax_rate ?? 8.25) / 100;
    return sum + item.item_price * item.quantity * rate;
  }, 0);
  const total = subtotal + tax;
  return {
    items: [...cartItems],
    subtotal,
    tax,
    total,
    itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export function addToCart(menuItem) {
  const existing = cartItems.find(i => i.id === menuItem.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cartItems.push({ ...menuItem, quantity: 1 });
  }
  notify();
}

export function removeFromCart(itemId) {
  cartItems = cartItems.filter(i => i.id !== itemId);
  notify();
}

export function updateQuantity(itemId, quantity) {
  if (quantity <= 0) {
    removeFromCart(itemId);
    return;
  }
  const item = cartItems.find(i => i.id === itemId);
  if (item) item.quantity = quantity;
  notify();
}

export function clearCart() {
  cartItems = [];
  notify();
}

// React hook
import { useState, useEffect } from 'react';
export function useCart() {
  const [cart, setCart] = useState(getCart());
  useEffect(() => subscribeCart(setCart), []);
  return cart;
}