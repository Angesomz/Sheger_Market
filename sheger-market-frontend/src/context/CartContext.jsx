import { createContext, useEffect, useState } from "react";

export const CartContext = createContext(undefined);
const storageKey = "sheger.market.basket.v1";

function readBasket() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved)
      ? saved.filter(
          (item) =>
            item &&
            Number.isInteger(item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 &&
            Number.isFinite(Number(item.price)),
        )
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readBasket);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      /* The basket remains available in memory if storage is full. */
    }
  }, [items]);
  const addToCart = (product) =>
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      const limit = Math.min(
        product.stock_quantity,
        product.max_order_quantity ?? Infinity,
      );
      const minimum = product.min_order_quantity || 1;
      if (!product.is_available || minimum > limit) return current;
      if (!existing) return [...current, { ...product, quantity: minimum }];
      return current.map((item) =>
        item.id === product.id
          ? { ...product, quantity: Math.min(limit, item.quantity + 1) }
          : item,
      );
    });
  const removeFromCart = (id) =>
    setItems((current) => current.filter((item) => item.id !== id));
  function updateQuantity(id, quantity) {
    if (quantity <= 0) return removeFromCart(id);
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(
                item.min_order_quantity || 1,
                Math.min(
                  quantity,
                  item.stock_quantity,
                  item.max_order_quantity ?? Infinity,
                ),
              ),
            }
          : item,
      ),
    );
  }
  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart: () => setItems([]),
    getCartTotal: () =>
      items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    getCartItemsCount: () =>
      items.reduce((sum, item) => sum + item.quantity, 0),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
