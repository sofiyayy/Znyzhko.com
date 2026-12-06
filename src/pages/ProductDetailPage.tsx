import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, Loader2, MapPin, Minus, PackageCheck, Plus, ShoppingBag } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { getCategoryName } from '../data/categories';
import { DEMO_STORE_BRANCHES } from '../data/stores';
import { enrichDealsWithDistance, fetchProductById } from '../services/catalogService';
import { ProductDeal } from '../types';
import { formatDateUk, formatPrice } from '../utils/format';
import { formatDistance } from '../utils/geo';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userCoords } = useLocationContext();
  const { addItem, isInList, openDrawer } = useShoppingList();
  const { user, isFavorite, toggleFavorite } = useAuth();

  const [product, setProduct] = useState<ProductDeal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const numericId = Number(id);
    if (!numericId) {
      setError('Некоректний ідентифікатор товару');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    fetchProductById(numericId)
      .then((item) => {
        if (active) setProduct(item);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Не вдалося завантажити товар');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const deal = useMemo(() => {
    if (!product) return null;
    return enrichDealsWithDistance([product], DEMO_STORE_BRANCHES, userCoords)[0];
  }, [product, userCoords]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center gap-3 text-sm text-[#4E6358]">
        <Loader2 className="w-5 h-5 animate-spin text-brand-dark" />
        Завантаження інформації про товар...
      </div>
    );
  }

  if (error || !deal) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <Breadcrumbs items={[{ label: 'Каталог', to: '/discounts' }, { label: 'Товар не знайдено' }]} />
        <p className="text-base font-bold text-[#991B1B]">{error || 'Товар не знайдено'}</p>
        <Link
          to="/discounts"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-dark text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Повернутися до каталогу
        </Link>
      </div>
    );
  }

  const categoryName = getCategoryName(deal.categoryId);
  const favorited = isFavorite(deal.id);
  const inCart = isInList(deal.id);
  const outOfStock = deal.stock <= 0;

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleFavorite(deal.id);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Breadcrumbs
        items={[
          { label: categoryName, to: `/discounts?category=${deal.categoryId}` },
          { label: deal.title },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-brand-surface rounded-2xl border border-[#E2E8DF] p-8 aspect-square flex items-center justify-center relative">
          <ProductImage src={deal.imageUrl} alt={deal.title} className="w-full h-full object-contain" />
          {deal.discountPercent > 0 && (
            <span className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-extrabold">
              -{deal.discountPercent}%
            </span>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8DF] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#4E6358]">
              <span className="px-2.5 py-1 rounded-lg bg-brand-mint text-brand-dark">
                {deal.storeName}
              </span>
              {deal.brand && <span>Бренд: {deal.brand}</span>}
              <span>· {deal.unit}</span>
              <span>· Діє до {formatDateUk(deal.validUntil)}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">
              {deal.title}
            </h1>
          </div>

          <p className="text-sm sm:text-base text-[#3B5246] leading-relaxed">
            {deal.description || 'Якісний товар за акційною ціною у мережі магазинів поруч.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="p-3.5 rounded-xl bg-brand-surface border border-[#E2E8DF] flex items-center gap-2.5">
              <PackageCheck className="w-4 h-4 text-brand-dark shrink-0" />
              <span>
                Наявність:{' '}
                <strong className={outOfStock ? 'text-[#991B1B]' : 'text-brand-dark'}>
                  {outOfStock ? 'Немає в наявності' : `${deal.stock} шт.`}
                </strong>
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-brand-surface border border-[#E2E8DF] flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-brand-dark shrink-0" />
              <span className="truncate">
                {deal.branchName}
                {deal.distanceKm !== null ? ` (${formatDistance(deal.distanceKm)})` : ''}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E8DF] flex flex-wrap items-center justify-between gap-4">
            <div>
              {deal.oldPrice > deal.newPrice && (
                <span className="block text-sm text-[#4E6358]/80 line-through">
                  {formatPrice(deal.oldPrice)}
                </span>
              )}
              <span className="text-3xl font-extrabold text-brand-dark">
                {formatPrice(deal.newPrice)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!outOfStock && (
                <div className="inline-flex items-center gap-1 bg-brand-surface rounded-xl border border-[#E2E8DF] p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 rounded-lg hover:bg-white text-brand-dark"
                    aria-label="Зменшити кількість"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-bold text-brand-dark">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(deal.stock, q + 1))}
                    className="p-2 rounded-lg hover:bg-white text-brand-dark"
                    aria-label="Збільшити кількість"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  addItem(deal, quantity);
                  openDrawer();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-dark hover:bg-[#09593E] disabled:opacity-50 text-white text-sm font-bold transition-colors"
              >
                {inCart ? (
                  <>
                    <Check className="w-4 h-4 text-brand-lime" />
                    Додати ще в кошик
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-brand-lime" />
                    Додати в кошик
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors ${
                  favorited
                    ? 'bg-brand-mint border-brand-dark text-brand-dark'
                    : 'bg-white border-[#E2E8DF] text-brand-dark hover:bg-brand-surface'
                }`}
              >
                <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
                {favorited ? 'В обраному' : 'В обране'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
