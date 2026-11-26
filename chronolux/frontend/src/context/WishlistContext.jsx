import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

const WISHLIST_KEY = 'chronolux_wishlist';

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (user) {
      try {
        const { data } = await api.get('/wishlist');
        setWishlistItems(data.items || []);
      } catch {
        const local = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
        setWishlistItems(local);
      }
    } else {
      const local = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      setWishlistItems(local);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const addToWishlist = useCallback(async (product) => {
    if (user) {
      try {
        const { data } = await api.post('/wishlist', { productId: product._id });
        setWishlistItems(data.items || []);
        toast.success('Added to wishlist!');
      } catch {
        toast.error('Failed to add to wishlist');
      }
    } else {
      setWishlistItems((prev) => {
        if (prev.find((i) => i._id === product._id)) return prev;
        const updated = [...prev, product];
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
        return updated;
      });
      toast.success('Added to wishlist!');
    }
  }, [user]);

  const removeFromWishlist = useCallback(async (productId) => {
    if (user) {
      try {
        const { data } = await api.delete(`/wishlist/${productId}`);
        setWishlistItems(data.items || []);
        toast.success('Removed from wishlist');
      } catch {
        toast.error('Failed to remove');
      }
    } else {
      setWishlistItems((prev) => {
        const updated = prev.filter((i) => i._id !== productId);
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
        return updated;
      });
      toast.success('Removed from wishlist');
    }
  }, [user]);

  const toggleWishlist = useCallback(async (product) => {
    const inWishlist = wishlistItems.some((i) => i._id === product._id);
    if (inWishlist) {
      await removeFromWishlist(product._id);
    } else {
      await addToWishlist(product);
    }
  }, [wishlistItems, addToWishlist, removeFromWishlist]);

  const isInWishlist = useCallback((productId) => {
    return wishlistItems.some((i) => i._id === productId);
  }, [wishlistItems]);

  return (
    <WishlistContext.Provider value={{ wishlistItems, addToWishlist, removeFromWishlist, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
