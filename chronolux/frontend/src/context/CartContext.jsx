import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const CART_KEY = 'chronolux_cart';

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [discount, setDiscount] = useState(0);

  const calcTotals = useCallback((items) => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    setCartCount(count);
    setCartTotal(total);
  }, []);

  const fetchCart = useCallback(async () => {
    if (user) {
      try {
        setLoading(true);
        const { data } = await api.get('/cart');
        const items = data.items || [];
        setCartItems(items);
        calcTotals(items);
      } catch {
        // fallback to localStorage
        const local = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        setCartItems(local);
        calcTotals(local);
      } finally {
        setLoading(false);
      }
    } else {
      const local = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      setCartItems(local);
      calcTotals(local);
    }
  }, [user, calcTotals]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const saveLocal = (items) => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  };

  const addToCart = useCallback(async (product, quantity = 1) => {
    if (user) {
      try {
        const { data } = await api.post('/cart', { productId: product._id, quantity });
        const items = data.items || [];
        setCartItems(items);
        calcTotals(items);
        toast.success('Added to cart!');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to add to cart');
      }
    } else {
      setCartItems((prev) => {
        const existing = prev.find((i) => i._id === product._id);
        let updated;
        if (existing) {
          updated = prev.map((i) =>
            i._id === product._id ? { ...i, quantity: i.quantity + quantity } : i
          );
        } else {
          updated = [...prev, { ...product, quantity }];
        }
        saveLocal(updated);
        calcTotals(updated);
        return updated;
      });
      toast.success('Added to cart!');
    }
  }, [user, calcTotals]);

  const removeFromCart = useCallback(async (productId) => {
    if (user) {
      try {
        const { data } = await api.delete(`/cart/${productId}`);
        const items = data.items || [];
        setCartItems(items);
        calcTotals(items);
        toast.success('Item removed');
      } catch {
        toast.error('Failed to remove item');
      }
    } else {
      setCartItems((prev) => {
        const updated = prev.filter((i) => i._id !== productId);
        saveLocal(updated);
        calcTotals(updated);
        return updated;
      });
      toast.success('Item removed');
    }
  }, [user, calcTotals]);

  const updateQuantity = useCallback(async (productId, quantity) => {
    if (quantity < 1) return;
    if (user) {
      try {
        const { data } = await api.put(`/cart/${productId}`, { quantity });
        const items = data.items || [];
        setCartItems(items);
        calcTotals(items);
      } catch {
        toast.error('Failed to update quantity');
      }
    } else {
      setCartItems((prev) => {
        const updated = prev.map((i) => i._id === productId ? { ...i, quantity } : i);
        saveLocal(updated);
        calcTotals(updated);
        return updated;
      });
    }
  }, [user, calcTotals]);

  const clearCart = useCallback(async () => {
    if (user) {
      try {
        await api.delete('/cart');
      } catch {}
    }
    setCartItems([]);
    setCartTotal(0);
    setCartCount(0);
    setCoupon(null);
    setDiscount(0);
    localStorage.removeItem(CART_KEY);
  }, [user]);

  const applyCoupon = useCallback(async (code) => {
    try {
      const { data } = await api.post('/coupons/apply', { code, total: cartTotal });
      setCoupon(data.coupon);
      setDiscount(data.discount);
      toast.success(`Coupon applied! You save ₹${data.discount}`);
      return { success: true };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
      return { success: false };
    }
  }, [cartTotal]);

  return (
    <CartContext.Provider value={{
      cartItems, cartTotal, cartCount, loading, coupon, discount,
      addToCart, removeFromCart, updateQuantity, clearCart, fetchCart, applyCoupon
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
