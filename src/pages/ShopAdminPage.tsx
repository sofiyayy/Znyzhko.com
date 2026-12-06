import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogOut, Package, Pencil, Plus, ShoppingBag, Trash2, Upload } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, getCategoryName } from '../data/categories';
import { STORE_CHAINS } from '../data/stores';
import { apiRequest } from '../services/api';
import { fetchProducts } from '../services/catalogService';
import { CategoryId, Order, OrderStatus, ProductDeal, StoreId } from '../types';
import { formatPrice } from '../utils/format';
import { ORDER_STATUS_META } from '../utils/orderStatus';

interface ProductFormState {
  id: number | null;
  title: string;
  description: string;
  price: string;
  old_price: string;
  category: CategoryId;
  stock: string;
  image_url: string;
  brand: string;
  unit: string;
  store_id: StoreId;
  valid_until: string;
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  title: '',
  description: '',
  price: '',
  old_price: '',
  category: 'dairy',
  stock: '20',
  image_url: '',
  brand: '',
  unit: '1 шт',
  store_id: 'atb',
  valid_until: '2026-12-31',
};

export const ShopAdminPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<ProductDeal[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, ordRes] = await Promise.all([
        fetchProducts(),
        apiRequest<{ orders: Order[] }>('/orders'),
      ]);
      setProducts(prods);
      setOrders(ordRes.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити дані');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append('image', file);
      const res = await apiRequest<{ image_url: string }>('/upload', {
        method: 'POST',
        body,
      });
      setForm((prev) => ({ ...prev, image_url: res.image_url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Помилка завантаження фото');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        old_price: form.old_price ? Number(form.old_price) : Number(form.price),
        category: form.category,
        stock: Number(form.stock),
        image_url: form.image_url,
        brand: form.brand,
        unit: form.unit,
        store_id: form.store_id,
        valid_until: form.valid_until,
      };

      if (form.id) {
        await apiRequest(`/products/${form.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося зберегти товар');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (deal: ProductDeal) => {
    setForm({
      id: deal.id,
      title: deal.title,
      description: deal.description,
      price: String(deal.newPrice),
      old_price: String(deal.oldPrice),
      category: deal.categoryId,
      stock: String(deal.stock),
      image_url: deal.imageUrl,
      brand: deal.brand ?? '',
      unit: deal.unit,
      store_id: deal.storeId,
      valid_until: deal.validUntil,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося видалити товар');
    }
  };

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      const res = await apiRequest<{ order: Order }>(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: res.order.status } : o))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося оновити статус');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={[{ label: 'Кабінет магазину' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8DF]">
        <div>
          <span className="inline-flex px-2.5 py-1 rounded-lg bg-brand-lime text-brand-dark text-xs font-bold mb-2">
            Адмін магазину
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark">
            Керування асортиментом і замовленнями
          </h1>
          <p className="text-sm text-[#4E6358] mt-1">{user?.email}</p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setShowForm((prev) => !prev);
              setTab('products');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-dark hover:bg-[#09593E] text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4 text-brand-lime" />
            Додати товар
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8DF] bg-white hover:bg-red-50 text-brand-dark hover:text-[#991B1B] text-sm font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Вийти
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
            tab === 'products'
              ? 'bg-brand-dark text-white border-brand-dark'
              : 'bg-white text-brand-dark border-[#E2E8DF] hover:bg-brand-mint/50'
          }`}
        >
          <Package className="w-4 h-4" />
          Товари ({products.length})
        </button>

        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
            tab === 'orders'
              ? 'bg-brand-dark text-white border-brand-dark'
              : 'bg-white text-brand-dark border-[#E2E8DF] hover:bg-brand-mint/50'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Замовлення ({orders.length})
        </button>
      </div>

      {tab === 'products' && showForm && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-6 space-y-4"
        >
          <h2 className="text-lg font-extrabold text-brand-dark">
            {form.id ? 'Редагувати товар' : 'Новий товар'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">Назва *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">Категорія</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as CategoryId }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">Мережа</label>
              <select
                value={form.store_id}
                onChange={(e) => setForm((p) => ({ ...p, store_id: e.target.value as StoreId }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              >
                {STORE_CHAINS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">
                Акційна ціна (грн) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                required
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">
                Стара ціна (грн)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.old_price}
                onChange={(e) => setForm((p) => ({ ...p, old_price: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">
                Залишок (шт)
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">Бренд</label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">Одиниця / вага</label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">Діє до</label>
              <input
                type="date"
                value={form.valid_until}
                onChange={(e) => setForm((p) => ({ ...p, valid_until: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark mb-1">Опис</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-white border border-[#E2E8DF] p-1 overflow-hidden shrink-0">
              <ProductImage src={form.image_url} alt={form.title || 'Прев’ю'} />
            </div>

            <div className="flex-1 min-w-[220px] space-y-1.5">
              <label className="block text-xs font-semibold text-brand-dark">
                URL зображення або завантажте файл
              </label>
              <input
                type="text"
                value={form.image_url}
                onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
                placeholder="/products/milk.svg"
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8DF] bg-white text-xs"
              />
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E2E8DF] hover:bg-brand-mint text-xs font-semibold text-brand-dark cursor-pointer">
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              <span>{uploading ? 'Завантаження...' : 'Завантажити фото'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadImage}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-brand-dark text-white text-sm font-bold hover:bg-[#09593E]"
            >
              {saving ? 'Збереження...' : 'Зберегти'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(EMPTY_FORM);
              }}
              className="px-4 py-2.5 rounded-xl border border-[#E2E8DF] bg-white text-sm font-semibold text-brand-dark"
            >
              Скасувати
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-12 text-center text-sm text-[#4E6358] flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Завантаження...
        </div>
      ) : tab === 'products' ? (
        <div className="bg-white rounded-2xl border border-[#E2E8DF] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-brand-surface border-b border-[#E2E8DF] text-xs text-[#4E6358]">
                <th className="py-3.5 px-4">Товар</th>
                <th className="py-3.5 px-4">Категорія</th>
                <th className="py-3.5 px-4">Ціна</th>
                <th className="py-3.5 px-4">Залишок</th>
                <th className="py-3.5 px-4 text-right">Дії</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8DF]">
              {products.map((prod) => (
                <tr key={prod.id} className="hover:bg-brand-surface/40">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-brand-surface border border-[#E2E8DF] p-1 shrink-0 overflow-hidden">
                        <ProductImage src={prod.imageUrl} alt={prod.title} />
                      </div>
                      <div>
                        <div className="font-bold text-brand-dark">{prod.title}</div>
                        <div className="text-xs text-[#4E6358]">{prod.unit}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4E6358]">
                    {getCategoryName(prod.categoryId)}
                  </td>
                  <td className="py-3 px-4 font-bold text-brand-dark whitespace-nowrap">
                    {formatPrice(prod.newPrice)}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-brand-dark">
                    {prod.stock} шт.
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(prod)}
                        className="p-2 rounded-lg border border-[#E2E8DF] hover:bg-brand-mint text-brand-dark"
                        aria-label="Редагувати"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod.id)}
                        className="p-2 rounded-lg border border-[#E2E8DF] hover:bg-red-50 text-[#991B1B]"
                        aria-label="Видалити"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-10 text-center text-sm text-[#4E6358]">
              Замовлень ще немає.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-[#E2E8DF] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-extrabold text-brand-dark text-sm">
                      Замовлення №{order.id} · {order.customer_name || 'Клієнт'}
                    </div>
                    <div className="text-xs text-[#4E6358]">
                      {order.customer_email} · {order.shipping_address}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-brand-dark text-sm">
                      {formatPrice(order.total_price)}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className="px-3 py-1.5 rounded-xl border border-[#E2E8DF] bg-brand-surface text-xs font-semibold text-brand-dark"
                    >
                      {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8DF]">
                  {order.items.map((item, idx) => (
                    <span
                      key={`${item.productId}-${idx}`}
                      className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-brand-surface text-xs text-brand-dark"
                    >
                      {item.title} × {item.quantity}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
