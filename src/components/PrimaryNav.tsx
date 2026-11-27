import React from 'react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/discounts', label: 'Товари' },
  { to: '/stores', label: 'Магазини' },
  { to: '/about', label: 'Про нас' },
  { to: '/partnership', label: 'Співпраця' },
  { to: '/contacts', label: 'Контакти' },
];

export const PrimaryNav: React.FC = () => {
  return (
    <nav
      aria-label="Основна навігація"
      className="bg-white border-b border-[#E2E8DF]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 sm:gap-2 py-2.5 overflow-x-auto no-scrollbar whitespace-nowrap">
          {NAV_ITEMS.map((item, index) => (
            <React.Fragment key={item.to}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block text-[#C5D3C8] select-none px-1"
                >
                  |
                </span>
              )}
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors shrink-0 ${
                    isActive
                      ? 'bg-brand-lime text-brand-dark'
                      : 'text-brand-dark hover:bg-brand-mint/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            </React.Fragment>
          ))}
        </div>
      </div>
    </nav>
  );
};
