import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useShoppingList } from '../context/ShoppingListContext';

export const Header: React.FC = () => {
  const { totalItemsCount, openDrawer } = useShoppingList();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E2E8DF]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0" aria-label="Znyzhko.com — на головну сторінку">
          <BrandLogo />
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/discounts')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E2E8DF] bg-brand-surface hover:bg-brand-mint text-brand-dark text-sm font-medium transition-colors"
            aria-label="Пошук товарів"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Пошук</span>
          </button>

          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-dark hover:bg-[#09593E] text-white text-sm font-semibold transition-colors"
            aria-label="Список покупок"
          >
            <ShoppingBag className="w-4 h-4 text-brand-lime" />
            <span className="hidden sm:inline">Список</span>
            {totalItemsCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-lime text-brand-dark text-xs font-bold">
                {totalItemsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
