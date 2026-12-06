import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { apiRequest } from '../services/api';
import { Order } from '../types';
import { formatPrice } from '../utils/format';
import { ProductImage } from './ProductImage';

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
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user?.address && !shippingAddress) {
      setShippingAddress(user.address);
    }
  }, [user, shippingAddress]);

  if (!isDrawerOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      closeDrawer();
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        shipping_address: shippingAddress.trim(),
        items: items.map((entry) => ({
          productId: entry.deal.id,
          quantity: entry.quantity,
        })),
      };
      const res = await apiRequest<{ order: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setCreatedOrder(res.order);
      clearList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося оформити замовлення');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-brand-dark/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Кошик"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        <div className="px-5 py-4 bg-brand-mint border-b border-brand-dark/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brand-dark" />
            <h2 className="text-base font-bold text-brand-dark">Кошик</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCreatedOrder(null);
              setError(null);
              closeDrawer();
            }}
            className="p-1.5 rounded-lg text-brand-dark/70 hover:text-brand-dark hover:bg-white/70 transition-colors"
            aria-label="Закрити кошик"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {createdOrder ? (
            <div className="rounded-2xl bg-brand-mint/70 border border-brand-dark/15 p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-brand-dark mx-auto" />
              <h3 className="text-base font-extrabold text-brand-dark">
                Замовлення №{createdOrder.id} оформлено!
              </h3>
              <p className="text-xs text-[#3B5246] leading-relaxed">
                Сума: <strong>{formatPrice(createdOrder.total_price)}</strong>. Ви можете
                відстежувати статус у своєму кабінеті.
              </p>
              <Link
                to="/profile"
                onClick={() => {
                  setCreatedOrder(null);
                  closeDrawer();
                }}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-brand-dark text-white text-xs font-semibold hover:bg-[#09593E] transition-colors"
              >
                Перейти до історії замовлень
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-brand-mint text-brand-dark flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-brand-dark">Ваш кошик порожній</p>
              <p className="text-xs text-brand-dark/70 leading-relaxed">
                Додавайте товари з каталогу або головної сторінки, щоб оформити замовлення та бачити
                економію.
              </p>
            </div>
          ) : (
            items.map(({ deal, quantity }) => (
              <div
                key={deal.id}
                className="p-3.5 rounded-2xl border border-brand-dark/10 bg-brand-surface/70 flex items-start gap-3"
              >
                <Link
                  to={`/product/${deal.id}`}
                  onClick={closeDrawer}
                  className="w-14 h-14 rounded-xl bg-white p-1 shrink-0 border border-brand-dark/10 overflow-hidden"
                >
                  <ProductImage src={deal.imageUrl} alt={deal.title} />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-brand-dark/70">{deal.storeName}</div>
                  <Link
                    to={`/product/${deal.id}`}
                    onClick={closeDrawer}
                    className="text-sm font-bold text-brand-dark leading-snug line-clamp-2 hover:underline"
                  >
                    {deal.title}
                  </Link>
                  <div className="text-xs font-bold text-brand-dark mt-1">
                    {formatPrice(deal.newPrice * quantity)}
                    {deal.oldPrice > deal.newPrice && (
                      <span className="ml-2 font-normal text-brand-dark/55 line-through">
                        {formatPrice(deal.oldPrice * quantity)}
                      </span>
                    )}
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

        {items.length > 0 && !createdOrder && (
          <form
            onSubmit={handleCheckout}
            className="p-5 border-t border-brand-dark/10 bg-brand-surface space-y-3"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-brand-dark/75">До сплати:</span>
              <span className="font-extrabold text-brand-dark">{formatPrice(totalNewPrice)}</span>
            </div>
            {totalSavings > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-brand-dark/75">Економія за знижками:</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-brand-lime text-brand-dark font-bold">
                  {formatPrice(totalSavings)}
                </span>
              </div>
            )}

            {user && (
              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-brand-dark mb-1"
                >
                  Адреса доставки або самовивозу
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="м. Львів, вул. ..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-xs text-brand-dark focus:outline-none focus:border-brand-dark"
                />
              </div>
            )}

            {error && (
              <p className="text-xs text-[#991B1B] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-brand-dark hover:bg-[#09593E] disabled:opacity-60 text-white text-xs font-bold transition-colors"
            >
              {submitting
                ? 'Оформлення...'
                : user
                  ? 'Оформити замовлення'
                  : 'Увійти та оформити замовлення'}
            </button>

            <button
              type="button"
              onClick={clearList}
              className="w-full py-2 rounded-xl border border-brand-dark/20 text-xs font-semibold text-brand-dark hover:bg-white transition-colors"
            >
              Очистити кошик
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
