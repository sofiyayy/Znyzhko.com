import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-dark text-white mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-3">
            <Link to="/" className="inline-block">
              <BrandLogo variant="light" />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              Знаходь вигідні пропозиції поруч. Зручний пошук знижок на щоденні продукти у
              магазинах АТБ, Сільпо, Близенько, Рукавичка та Аврора.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-lime">
              Сторінки
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Головна
                </Link>
              </li>
              <li>
                <Link to="/discounts" className="hover:text-white transition-colors">
                  Товари
                </Link>
              </li>
              <li>
                <Link to="/stores" className="hover:text-white transition-colors">
                  Магазини
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Про нас
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-lime">
              Партнерам і підтримка
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/partnership" className="hover:text-white transition-colors">
                  Співпраця
                </Link>
              </li>
              <li>
                <Link to="/contacts" className="hover:text-white transition-colors">
                  Контакти та FAQ
                </Link>
              </li>
            </ul>
            <p className="text-xs text-white/55 pt-2 leading-relaxed">
              Демонстраційний режим: ціни, знижки та адреси на карті є тестовими даними й не
              оновлюються в реальному часі.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Znyzhko.com. Усі права захищено.</p>
          <p>Знаходь вигідні пропозиції поруч</p>
        </div>
      </div>
    </footer>
  );
};
