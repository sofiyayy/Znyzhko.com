import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Search, ShieldCheck, ShoppingBag, Store, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { ROLE_META } from '../utils/orderStatus';
import { BrandLogo } from './BrandLogo';

export const Header: React.FC = () => {
  const { totalItemsCount, openDrawer } = useShoppingList();
  const { user } = useAuth();
  const navigate = useNavigate();

  const renderAccountButton = () => {
    if (!user) {
      return (
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E2E8DF] bg-white hover:bg-brand-mint text-brand-dark text-sm font-semibold transition-colors"
        >
          <LogIn className="w-4 h-4" />
          <span className="hidden sm:inline">Увійти</span>
        </Link>
      );
    }

    const roleTarget = ROLE_META[user.role];
    const Icon =
      user.role === 'admin' ? ShieldCheck : user.role === 'shop_admin' ? Store : User;

    return (
      <Link
        to={roleTarget.route}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E2E8DF] bg-brand-mint/70 hover:bg-brand-mint text-brand-dark text-sm font-semibold transition-colors max-w-[190px]"
        title={`${user.name} (${roleTarget.label})`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline truncate">
          {user.role === 'customer' ? user.name.split(' ')[0] : roleTarget.label}
        </span>
      </Link>
    );
  };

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

          {renderAccountButton()}

          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-dark hover:bg-[#09593E] text-white text-sm font-semibold transition-colors"
            aria-label="Кошик"
          >
            <ShoppingBag className="w-4 h-4 text-brand-lime" />
            <span className="hidden sm:inline">Кошик</span>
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
