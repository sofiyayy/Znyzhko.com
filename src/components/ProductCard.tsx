import React from 'react';
import { Check, Plus } from 'lucide-react';
import { DealWithDistance } from '../types';
import { formatDateUk, formatPrice } from '../utils/format';
import { formatDistance } from '../utils/geo';
import { useShoppingList } from '../context/ShoppingListContext';

interface ProductCardProps {
  deal: DealWithDistance;
}

export const ProductCard: React.FC<ProductCardProps> = ({ deal }) => {
  const { addItem, removeItem, isInList } = useShoppingList();
  const inList = isInList(deal.id);

  return (
    <article className="bg-white rounded-2xl border border-[#E2E8DF] hover:border-brand-dark/30 hover:shadow-card transition-all flex flex-col overflow-hidden h-full">
      <div className="relative bg-brand-surface aspect-[4/3] p-5 flex items-center justify-center">
        <img
          src={deal.imageUrl}
          alt={deal.title}
          className="w-full h-full object-contain"
          loading="lazy"
        />

        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-brand-lime text-brand-dark text-xs font-extrabold">
          -{deal.discountPercent}%
        </span>

        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-white/90 text-[#4E6358] text-[11px] font-medium">
          Тест
        </span>
      </div>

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

          <h3 className="text-[15px] font-bold text-brand-dark leading-snug line-clamp-2 min-h-[2.625rem]">
            {deal.title}
          </h3>

          <p className="text-xs text-[#4E6358] truncate">
            {deal.brand ? `${deal.brand} · ${deal.unit}` : deal.unit}
            {deal.distanceKm !== null ? ` · до ${formatDateUk(deal.validUntil)}` : ''}
          </p>
        </div>

        <div className="pt-3 border-t border-[#E2E8DF] flex items-end justify-between gap-3">
          <div>
            <span className="block text-xs text-[#4E6358]/80 line-through">
              {formatPrice(deal.oldPrice)}
            </span>
            <span className="text-base sm:text-lg font-extrabold text-brand-dark leading-none whitespace-nowrap">
              {formatPrice(deal.newPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => (inList ? removeItem(deal.id) : addItem(deal))}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors shrink-0 ${
              inList
                ? 'bg-brand-mint text-brand-dark'
                : 'bg-brand-dark hover:bg-[#09593E] text-white'
            }`}
          >
            {inList ? (
              <>
                <Check className="w-3.5 h-3.5" />У списку
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 text-brand-lime" />У список
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
