import React from 'react';
import {
  Apple,
  Beef,
  Cookie,
  Croissant,
  CupSoda,
  Fish,
  Milk,
  Package,
  Snowflake,
  Wheat,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { CategoryId } from '../types';

const CATEGORY_ICON_MAP: Record<CategoryId, React.ComponentType<{ className?: string }>> = {
  dairy: Milk,
  meat: Beef,
  produce: Apple,
  bakery: Croissant,
  drinks: CupSoda,
  sweets: Cookie,
  grocery: Wheat,
  frozen: Snowflake,
  fish: Fish,
  other: Package,
};

interface CategoryPillsProps {
  selectedCategory: CategoryId | 'all';
  onSelectCategory: (categoryId: CategoryId | 'all') => void;
  layout?: 'wrap' | 'grid';
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  selectedCategory,
  onSelectCategory,
  layout = 'wrap',
}) => {
  if (layout === 'grid') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICON_MAP[category.id];
          const isActive = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(isActive ? 'all' : category.id)}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
                isActive
                  ? 'bg-brand-dark text-white border-brand-dark'
                  : 'bg-white text-brand-dark border-[#E2E8DF] hover:border-brand-dark/35 hover:bg-brand-mint/40'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive ? 'bg-brand-lime text-brand-dark' : 'bg-brand-mint text-brand-dark'
                }`}
              >
                <Icon className="w-5 h-5" />
              </span>
              <span className="text-sm font-semibold leading-snug">{category.name}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
          selectedCategory === 'all'
            ? 'bg-brand-dark text-white border-brand-dark'
            : 'bg-white text-brand-dark border-[#E2E8DF] hover:bg-brand-mint/60'
        }`}
      >
        Усі
      </button>
      {CATEGORIES.map((category) => {
        const isActive = selectedCategory === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelectCategory(category.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
              isActive
                ? 'bg-brand-dark text-white border-brand-dark'
                : 'bg-white text-brand-dark border-[#E2E8DF] hover:bg-brand-mint/60'
            }`}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
};
