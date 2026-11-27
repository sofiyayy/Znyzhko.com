import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useShoppingList } from '../context/ShoppingListContext';
import { formatPrice } from '../utils/format';

export const ShoppingListDrawer: React.FC = () => {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearList,
    totalNewPrice,
    totalSavings,
  } = useShoppingList();

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-brand-dark/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Список покупок"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        <div className="px-5 py-4 bg-brand-mint border-b border-brand-dark/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brand-dark" />
            <h2 className="text-base font-bold text-brand-dark">Список покупок</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-1.5 rounded-lg text-brand-dark/70 hover:text-brand-dark hover:bg-white/70 transition-colors"
            aria-label="Закрити список покупок"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-brand-mint text-brand-dark flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-brand-dark">Ваш список покупок порожній</p>
              <p className="text-xs text-brand-dark/70 leading-relaxed">
                Додавайте товари з каталогу або головної сторінки, щоб планувати покупки та бачити
                орієнтовну економію.
              </p>
            </div>
          ) : (
            items.map(({ deal, quantity }) => (
              <div
                key={deal.id}
                className="p-3.5 rounded-2xl border border-brand-dark/10 bg-brand-surface/70 flex items-start gap-3"
              >
                <img
                  src={deal.imageUrl}
                  alt={deal.title}
                  className="w-14 h-14 rounded-xl bg-white p-1 object-contain shrink-0 border border-brand-dark/10"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-brand-dark/70">{deal.storeName}</div>
                  <div className="text-sm font-bold text-brand-dark leading-snug line-clamp-2">
                    {deal.title}
                  </div>
                  <div className="text-xs font-bold text-brand-dark mt-1">
                    {formatPrice(deal.newPrice * quantity)}
                    <span className="ml-2 font-normal text-brand-dark/55 line-through">
                      {formatPrice(deal.oldPrice * quantity)}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1 bg-white rounded-lg border border-brand-dark/15 p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(deal.id, -1)}
                        className="p-1 rounded hover:bg-brand-mint text-brand-dark"
                        aria-label="Зменшити кількість"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-xs font-bold text-brand-dark">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(deal.id, 1)}
                        className="p-1 rounded hover:bg-brand-mint text-brand-dark"
                        aria-label="Збільшити кількість"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(deal.id)}
                      className="p-1.5 text-brand-dark/55 hover:text-[#991B1B] transition-colors"
                      aria-label="Видалити товар"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-brand-dark/10 bg-brand-surface space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-brand-dark/75">Орієнтовна сума (тестові ціни):</span>
              <span className="font-extrabold text-brand-dark">{formatPrice(totalNewPrice)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-brand-dark/75">Економія за знижками:</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-brand-lime text-brand-dark font-bold">
                {formatPrice(totalSavings)}
              </span>
            </div>
            <button
              type="button"
              onClick={clearList}
              className="w-full py-2.5 rounded-xl border border-brand-dark/20 text-xs font-semibold text-brand-dark hover:bg-white transition-colors"
            >
              Очистити список
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
