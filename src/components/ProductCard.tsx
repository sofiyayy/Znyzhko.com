import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Heart, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { DealWithDistance } from '../types';
import { formatDateUk, formatPrice } from '../utils/format';
import { formatDistance } from '../utils/geo';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  deal: DealWithDistance;
}

export const ProductCard: React.FC<ProductCardProps> = ({ deal }) => {
  const { addItem, removeItem, isInList } = useShoppingList();
  const { user, isFavorite, toggleFavorite } = useAuth();
  const navigate = useNavigate();

  const inList = isInList(deal.id);
  const favorited = isFavorite(deal.id);
  const outOfStock = deal.stock <= 0;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleFavorite(deal.id);
  };

  return (
    <article className="bg-white rounded-2xl border border-[#E2E8DF] hover:border-brand-dark/30 hover:shadow-card transition-all flex flex-col overflow-hidden h-full">
      <Link
        to={`/product/${deal.id}`}
        className="relative bg-brand-surface aspect-[4/3] p-5 flex items-center justify-center group"
      >
        <ProductImage
          src={deal.imageUrl}
          alt={deal.title}
          className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
        />

        {deal.discountPercent > 0 && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-brand-lime text-brand-dark text-xs font-extrabold">
            -{deal.discountPercent}%
          </span>
        )}

        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={favorited ? 'Прибрати з обраного' : 'Додати в обране'}
          className={`absolute top-3 right-3 p-1.5 rounded-lg border transition-colors ${
            favorited
              ? 'bg-brand-dark text-brand-lime border-brand-dark'
              : 'bg-white/90 text-[#4E6358] border-[#E2E8DF] hover:text-brand-dark'
          }`}
        >
          <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#4E6358]">
            <span className="font-semibold text-brand-dark">{deal.storeName}</span>
            <span>
              {deal.distanceKm !== null
                ? formatDistance(deal.distanceKm)
                : `до ${formatDateUk(deal.validUntil)}`}
            </span>
          </div>

          <Link to={`/product/${deal.id}`} className="block">
            <h3 className="text-[15px] font-bold text-brand-dark leading-snug line-clamp-2 min-h-[2.625rem] hover:underline">
              {deal.title}
            </h3>
          </Link>

          <p className="text-xs text-[#4E6358] truncate">
            {deal.brand ? `${deal.brand} · ${deal.unit}` : deal.unit}
            {outOfStock ? ' · Немає в наявності' : ` · В наявності: ${deal.stock}`}
          </p>
        </div>

        <div className="pt-3 border-t border-[#E2E8DF] flex items-end justify-between gap-3">
          <div>
            {deal.oldPrice > deal.newPrice && (
              <span className="block text-xs text-[#4E6358]/80 line-through">
                {formatPrice(deal.oldPrice)}
              </span>
            )}
            <span className="text-base sm:text-lg font-extrabold text-brand-dark leading-none whitespace-nowrap">
              {formatPrice(deal.newPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={outOfStock && !inList}
            onClick={() => (inList ? removeItem(deal.id) : addItem(deal))}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors shrink-0 disabled:opacity-50 ${
              inList
                ? 'bg-brand-mint text-brand-dark'
                : 'bg-brand-dark hover:bg-[#09593E] text-white'
            }`}
          >
            {inList ? (
              <>
                <Check className="w-3.5 h-3.5" />У кошику
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 text-brand-lime" />У кошик
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
