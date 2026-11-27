import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { StoreChain } from '../types';
import { pluralizeOffers } from '../utils/format';

interface StoreCardProps {
  chain: StoreChain;
  dealsCount: number;
  branchesCount?: number;
  compact?: boolean;
}

export const StoreCard: React.FC<StoreCardProps> = ({
  chain,
  dealsCount,
  branchesCount,
  compact = false,
}) => {
  return (
    <article className="bg-white rounded-2xl border border-[#E2E8DF] hover:border-brand-dark/30 hover:shadow-card transition-all p-6 flex flex-col justify-between gap-5 h-full">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span
            className={`px-3.5 py-1.5 rounded-xl font-extrabold text-sm tracking-tight ${chain.accentBg} ${chain.accentText} border border-brand-dark/10`}
          >
            {chain.name}
          </span>
          <span className="text-xs font-semibold text-[#4E6358]">
            {pluralizeOffers(dealsCount)}
          </span>
        </div>

        <h3 className="text-base font-bold text-brand-dark leading-snug">{chain.tagline}</h3>

        {!compact && (
          <p className="text-sm text-[#4E6358] leading-relaxed">{chain.description}</p>
        )}
      </div>

      <div className="pt-4 border-t border-[#E2E8DF] flex items-center justify-between gap-2">
        {branchesCount !== undefined ? (
          <span className="text-xs text-[#4E6358] whitespace-nowrap">{branchesCount} тест. точок</span>
        ) : (
          <span className="text-xs text-[#4E6358] whitespace-nowrap">Тестові дані</span>
        )}
        <Link
          to={`/discounts?store=${chain.id}`}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-brand-dark hover:text-[#09593E] transition-colors whitespace-nowrap"
        >
          До товарів
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </Link>
      </div>
    </article>
  );
};
