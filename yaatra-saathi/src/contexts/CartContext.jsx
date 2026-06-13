import React, { createContext, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

// Helper to safely parse price strings like "₹3,500" or "₹500-800"
const parsePriceToNumber = (price) => {
  if (price == null) return 0;
  if (typeof price === 'number') return price;

  const str = String(price);

  // For ranges like "₹500-800" take the upper bound
  const rangeParts = str.split('-');
  const candidate = rangeParts[rangeParts.length - 1];

  const numeric = parseInt(candidate.replace(/[^0-9]/g, ''), 10);
  return Number.isNaN(numeric) ? 0 : numeric;
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [couponCode, setCouponCode] = useState('');

  const addToCart = (item) => {
    if (!item || !item.id) return;

    setItems((prev) => {
      const existing = prev.find((it) => it.id === item.id && it.type === item.type);
      if (existing) {
        return prev.map((it) =>
          it.id === item.id && it.type === item.type
            ? { ...it, quantity: it.quantity + (item.quantity || 1) }
            : it
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          type: item.type || 'generic',
          title: item.title || 'Item',
          subtitle: item.subtitle || '',
          price: parsePriceToNumber(item.price),
          displayPrice: item.displayPrice || item.price,
          quantity: item.quantity || 1,
          meta: item.meta || {},
        },
      ];
    });
  };

  const removeFromCart = (id, type) => {
    setItems((prev) => prev.filter((it) => !(it.id === id && it.type === type)));
  };

  const updateQuantity = (id, type, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id, type);
      return;
    }
    setItems((prev) =>
      prev.map((it) =>
        it.id === id && it.type === type ? { ...it, quantity } : it
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode('');
  };

  const applyCoupon = (code) => {
    setCouponCode(code.trim().toUpperCase());
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    let discountPercent = 0;
    if (couponCode === 'SAVE10') discountPercent = 10;
    if (couponCode === 'SAVE20') discountPercent = 20;

    const discountAmount = Math.round((subtotal * discountPercent) / 100);
    const total = Math.max(subtotal - discountAmount, 0);

    return {
      subtotal,
      discountAmount,
      discountPercent,
      total,
    };
  }, [items, couponCode]);

  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    couponCode,
    applyCoupon,
    totals,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
};


