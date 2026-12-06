import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DealWithDistance } from '../types';

export interface ShoppingListItem {
  deal: DealWithDistance;
  quantity: number;
}

interface ShoppingListContextValue {
  items: ShoppingListItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (deal: DealWithDistance, quantity?: number) => void;
  removeItem: (dealId: number) => void;
  updateQuantity: (dealId: number, delta: number) => void;
  clearList: () => void;
  isInList: (dealId: number) => boolean;
  totalItemsCount: number;
  totalNewPrice: number;
  totalSavings: number;
}

const CART_STORAGE_KEY = 'znyzhko_cart_v1';

const ShoppingListContext = createContext<ShoppingListContextValue | undefined>(undefined);

function readInitialCart(): ShoppingListItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ShoppingListItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const ShoppingListProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ShoppingListItem[]>(readInitialCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback((deal: DealWithDistance, quantity = 1) => {
    const safeQty = Math.max(1, quantity);
    setItems((prev) => {
      const existing = prev.find((item) => item.deal.id === deal.id);
      if (existing) {
        return prev.map((item) =>
          item.deal.id === deal.id
            ? { ...item, deal, quantity: item.quantity + safeQty }
            : item
        );
      }
      return [...prev, { deal, quantity: safeQty }];
    });
  }, []);

  const removeItem = useCallback((dealId: number) => {
    setItems((prev) => prev.filter((item) => item.deal.id !== dealId));
  }, []);

  const updateQuantity = useCallback((dealId: number, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.deal.id === dealId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const clearList = useCallback(() => {
    setItems([]);
  }, []);

  const isInList = useCallback(
    (dealId: number) => items.some((item) => item.deal.id === dealId),
    [items]
  );

  const summary = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        acc.count += item.quantity;
        acc.totalNew += item.deal.newPrice * item.quantity;
        acc.totalSavings += Math.max(0, item.deal.oldPrice - item.deal.newPrice) * item.quantity;
        return acc;
      },
      { count: 0, totalNew: 0, totalSavings: 0 }
    );
  }, [items]);

  return (
    <ShoppingListContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        removeItem,
        updateQuantity,
        clearList,
        isInList,
        totalItemsCount: summary.count,
        totalNewPrice: summary.totalNew,
        totalSavings: summary.totalSavings,
      }}
    >
      {children}
    </ShoppingListContext.Provider>
  );
};

export function useShoppingList(): ShoppingListContextValue {
  const ctx = useContext(ShoppingListContext);
  if (!ctx) {
    throw new Error('useShoppingList must be used within a ShoppingListProvider');
  }
  return ctx;
}
