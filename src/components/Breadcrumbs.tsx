import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  return (
    <nav aria-label="Хлібні крихти" className={`flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#4E6358] ${className}`}>
      <Link to="/" className="hover:text-brand-dark font-medium transition-colors">
        Головна
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            <ChevronRight className="w-3.5 h-3.5 text-[#4E6358]/60 shrink-0" />
            {item.to && !isLast ? (
              <Link to={item.to} className="hover:text-brand-dark font-medium transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-brand-dark truncate max-w-[260px]">
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
