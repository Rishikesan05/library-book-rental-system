import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';

const GUEST_CART_KEY = 'library_guest_cart';
const FLAT_RENTAL_FEE = 250;

const CartContext = createContext(null);

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchServerCart = useCallback(async () => {
    setCartLoading(true);
    try {
      const res = await api.get('/cart');
      setItems(res.data.cart?.items || []);
    } catch {
      setItems([]);
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (user) {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        setCartLoading(true);
        api
          .post('/cart/merge', {
            items: guestItems.map((g) => ({
              bookId: g.book._id,
              format: g.format,
              quantity: g.quantity,
            })),
          })
          .then((res) => {
            localStorage.removeItem(GUEST_CART_KEY);
            setItems(res.data.cart?.items || []);
          })
          .catch(() => fetchServerCart())
          .finally(() => setCartLoading(false));
      } else {
        fetchServerCart();
      }
    } else {
      setItems(readGuestCart());
    }
  }, [user, authLoading, fetchServerCart]);

  const addItem = async (book, format, quantity = 1) => {
    const selectedFormat = format || book.formats?.[0] || 'Paperback';

    if (user) {
      const res = await api.post('/cart/items', {
        bookId: book._id,
        format: selectedFormat,
        quantity,
      });
      setItems(res.data.cart?.items || []);
      return;
    }

    const current = readGuestCart();
    const idx = current.findIndex(
      (i) => i.book._id === book._id && i.format === selectedFormat
    );

    if (idx > -1) {
      const nextQty = current[idx].quantity + quantity;
      if (nextQty > book.availableCopies) {
        throw new Error(`Only ${book.availableCopies} copy/copies available for "${book.title}"`);
      }
      current[idx].quantity = nextQty;
    } else {
      if (book.availableCopies < quantity) {
        throw new Error(`Only ${book.availableCopies} copy/copies available for "${book.title}"`);
      }
      current.push({
        _id: `${book._id}_${selectedFormat}`,
        book,
        format: selectedFormat,
        quantity,
      });
    }

    writeGuestCart(current);
    setItems([...current]);
  };

  const updateItemQuantity = async (itemId, quantity) => {
    if (user) {
      const res = await api.put(`/cart/items/${itemId}`, { quantity });
      setItems(res.data.cart?.items || []);
      return;
    }

    const current = readGuestCart();
    const next = current
      .map((i) => {
        if (i._id !== itemId) return i;
        if (quantity > i.book.availableCopies) {
          throw new Error(`Only ${i.book.availableCopies} copy/copies available`);
        }
        return { ...i, quantity };
      })
      .filter((i) => i.quantity > 0);

    writeGuestCart(next);
    setItems(next);
  };

  const removeItem = async (itemId) => {
    if (user) {
      const res = await api.delete(`/cart/items/${itemId}`);
      setItems(res.data.cart?.items || []);
      return;
    }

    const next = readGuestCart().filter((i) => i._id !== itemId);
    writeGuestCart(next);
    setItems(next);
  };

  const clearCart = async () => {
    if (user) {
      await api.delete('/cart');
      setItems([]);
      return;
    }
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const estimatedTotalFee = totalCount * FLAT_RENTAL_FEE;

  return (
    <CartContext.Provider
      value={{
        items,
        cartLoading,
        totalCount,
        flatRentalFee: FLAT_RENTAL_FEE,
        estimatedTotalFee,
        addItem,
        updateItemQuantity,
        removeItem,
        clearCart,
        refreshCart: fetchServerCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
