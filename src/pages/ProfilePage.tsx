import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Loader2, LogOut, Package, Save, User as UserIcon } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { apiRequest } from '../services/api';
import { enrichDealsWithDistance, mapApiProductToDeal } from '../services/catalogService';
import { Order, ProductApiRow, ProductDeal } from '../types';
import { formatPrice } from '../utils/format';
import { ORDER_STATUS_META, ROLE_META } from '../utils/orderStatus';

export const ProfilePage: React.FC = () => {
  const { user, logout, updateProfile, toggleFavorite } = useAuth();
  const { addItem, openDrawer } = useShoppingList();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'orders' | 'favorites' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [favorites, setFavorites] = useState<ProductDeal[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [profileStatus, setProfileStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone);
    setAddress(user.address);

    let active = true;
    setLoading(true);
    Promise.all([
      apiRequest<{ orders: Order[] }>('/orders/my'),
      apiRequest<{ favorites: ProductApiRow[] }>('/favorites'),
    ])
      .then(([ordersRes, favRes]) => {
        if (!active) return;
        setOrders(ordersRes.orders);
        setFavorites(favRes.favorites.map(mapApiProductToDeal));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatus(null);
    setSaving(true);
    try {
      await updateProfile({
        name,
        phone,
        address,
        password: newPassword.trim() ? newPassword.trim() : undefined,
      });
      setNewPassword('');
      setProfileStatus({ type: 'ok', msg: 'Дані профілю збережено.' });
    } catch (err) {
      setProfileStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Не вдалося оновити профіль',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFavorite = async (productId: number) => {
    await toggleFavorite(productId);
    setFavorites((prev) => prev.filter((item) => item.id !== productId));
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={[{ label: 'Кабінет покупця' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8DF]">
        <div>
          <span className="inline-flex px-2.5 py-1 rounded-lg bg-brand-mint text-brand-dark text-xs font-bold mb-2">
            {ROLE_META[user.role].label}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark">
            Вітаємо, {user.name}
          </h1>
          <p className="text-sm text-[#4E6358] mt-1">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8DF] bg-white hover:bg-red-50 text-brand-dark hover:text-[#991B1B] text-sm font-semibold transition-colors self-start"
        >
          <LogOut className="w-4 h-4" />
          Вийти
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'orders' as const, label: `Історія замовлень (${orders.length})`, icon: Package },
          { id: 'favorites' as const, label: `Обране (${favorites.length})`, icon: Heart },
          { id: 'profile' as const, label: 'Редагувати профіль', icon: UserIcon },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                tab === item.id
                  ? 'bg-brand-dark text-white border-brand-dark'
                  : 'bg-white text-brand-dark border-[#E2E8DF] hover:bg-brand-mint/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'orders' && (
        <section className="space-y-4">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#4E6358] flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Завантаження замовлень...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-10 text-center space-y-3">
              <p className="text-base font-bold text-brand-dark">Замовлень ще немає</p>
              <Link
                to="/discounts"
                className="inline-flex px-5 py-2.5 rounded-xl bg-brand-dark text-white text-sm font-semibold"
              >
                Перейти до каталогу
              </Link>
            </div>
          ) : (
            orders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status];
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#E2E8DF] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8DF]">
                    <div>
                      <span className="text-sm font-extrabold text-brand-dark">
                        Замовлення №{order.id}
                      </span>
                      <span className="ml-3 text-xs text-[#4E6358]">
                        {new Date(order.created_at).toLocaleString('uk-UA')}
                      </span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-lg border text-xs font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {order.items.map((item, idx) => (
                      <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-brand-surface border border-[#E2E8DF] p-1 shrink-0 overflow-hidden">
                          <ProductImage src={item.image_url} alt={item.title} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/product/${item.productId}`}
                            className="text-sm font-bold text-brand-dark hover:underline truncate block"
                          >
                            {item.title}
                          </Link>
                          <div className="text-xs text-[#4E6358]">
                            {item.quantity} шт. × {formatPrice(item.price)}
                          </div>
                        </div>
                        <div className="text-sm font-bold text-brand-dark">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#E2E8DF] flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-xs text-[#4E6358]">
                      Адреса: <strong className="text-brand-dark">{order.shipping_address}</strong>
                    </span>
                    <span className="font-extrabold text-brand-dark">
                      Разом: {formatPrice(order.total_price)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}

      {tab === 'favorites' && (
        <section>
          {favorites.length === 0 ? (
            <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-10 text-center space-y-3">
              <p className="text-base font-bold text-brand-dark">Список обраного порожній</p>
              <Link
                to="/discounts"
                className="inline-flex px-5 py-2.5 rounded-xl bg-brand-dark text-white text-sm font-semibold"
              >
                Обрати товари
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((prod) => {
                const deal = enrichDealsWithDistance([prod])[0];
                return (
                  <div
                    key={prod.id}
                    className="bg-white rounded-2xl border border-[#E2E8DF] p-4 flex flex-col gap-3"
                  >
                    <Link
                      to={`/product/${prod.id}`}
                      className="h-36 bg-brand-surface rounded-xl p-3 flex items-center justify-center"
                    >
                      <ProductImage src={prod.imageUrl} alt={prod.title} />
                    </Link>
                    <div className="flex-1 space-y-1">
                      <Link
                        to={`/product/${prod.id}`}
                        className="text-sm font-bold text-brand-dark hover:underline line-clamp-2"
                      >
                        {prod.title}
                      </Link>
                      <div className="text-base font-extrabold text-brand-dark">
                        {formatPrice(prod.newPrice)}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          addItem(deal);
                          openDrawer();
                        }}
                        className="flex-1 py-2 rounded-xl bg-brand-dark text-white text-xs font-semibold hover:bg-[#09593E]"
                      >
                        У кошик
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFavorite(prod.id)}
                        className="px-3 py-2 rounded-xl border border-[#E2E8DF] text-xs font-semibold text-[#991B1B] hover:bg-red-50"
                      >
                        Прибрати
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl bg-white rounded-2xl border border-[#E2E8DF] p-6 sm:p-8 space-y-4"
        >
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Ім’я *
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Телефон
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
          </div>

          <div>
            <label htmlFor="prof-address" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Адреса доставки
            </label>
            <input
              id="prof-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
          </div>

          <div>
            <label htmlFor="prof-pass" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Новий пароль (за бажанням)
            </label>
            <input
              id="prof-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Залиште порожнім, щоб не змінювати"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
          </div>

          {profileStatus && (
            <div
              className={`p-3 rounded-xl border text-xs ${
                profileStatus.type === 'ok'
                  ? 'bg-brand-mint border-brand-dark/20 text-brand-dark'
                  : 'bg-red-50 border-red-200 text-[#991B1B]'
              }`}
            >
              {profileStatus.msg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-dark hover:bg-[#09593E] disabled:opacity-60 text-white text-sm font-bold transition-colors"
          >
            <Save className="w-4 h-4 text-brand-lime" />
            {saving ? 'Збереження...' : 'Зберегти зміни'}
          </button>
        </form>
      )}
    </div>
  );
};
