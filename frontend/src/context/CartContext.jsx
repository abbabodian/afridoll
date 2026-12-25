// Contexte panier : géré côté client, persisté dans localStorage.
import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('afridoll_cart')) || [];
    } catch {
      return [];
    }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('afridoll_cart', JSON.stringify(items));
  }, [items]);

  // Clé unique d'une ligne : produit + longueur + couleur
  const lineKey = (p) => `${p.product_id}|${p.length || ''}|${p.color || ''}`;

  const addItem = useCallback((product, { length = '', color = '', quantity = 1 } = {}) => {
    setItems((prev) => {
      const key = lineKey({ product_id: product.id, length, color });
      const existing = prev.find((i) => lineKey(i) === key);
      if (existing) {
        return prev.map((i) =>
          lineKey(i) === key ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          slug: product.slug,
          name_fr: product.name_fr,
          name_en: product.name_en,
          price: product.price,
          image: product.images?.[0] || '',
          length,
          color,
          quantity,
          stock: product.stock,
        },
      ];
    });
    setOpen(true);
  }, []);

  const updateQty = useCallback((key, qty) => {
    setItems((prev) =>
      prev
        .map((i) => (lineKey(i) === key ? { ...i, quantity: Math.max(1, qty) } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((i) => lineKey(i) !== key));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clear, count, subtotal, open, setOpen, lineKey }}
    >
      {children}
    </CartContext.Provider>
  );
}
