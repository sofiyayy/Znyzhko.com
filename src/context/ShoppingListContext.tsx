import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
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
  addItem: (deal: DealWithDistance) => void;
  removeItem: (dealId: string) => void;
  updateQuantity: (dealId: string, delta: number) => void;
  clearList: () => void;
  isInList: (dealId: string) => boolean;
  totalItemsCount: number;
  totalNewPrice: number;
  totalSavings: number;
}

const ShoppingListContext = createContext<ShoppingListContextValue | undefined>(undefined);

export const ShoppingListProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const addItem = useCallback((deal: DealWithDistance) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.deal.id === deal.id);
      if (existing) {
        return prev.map((item) =>
          item.deal.id === deal.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { deal, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((dealId: string) => {
    setItems((prev) => prev.filter((item) => item.deal.id !== dealId));
  }, []);

  const updateQuantity = useCallback((dealId: string, delta: number) => {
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
    (dealId: string) => items.some((item) => item.deal.id === dealId),
    [items]
  );

  const summary = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        acc.count += item.quantity;
        acc.totalNew += item.deal.newPrice * item.quantity;
        acc.totalSavings += (item.deal.oldPrice - item.deal.newPrice) * item.quantity;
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
