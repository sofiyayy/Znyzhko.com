import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
      <Breadcrumbs items={[{ label: 'Сторінку не знайдено' }]} className="justify-center" />
      <div className="inline-flex px-4 py-1.5 rounded-full bg-brand-mint text-brand-dark text-xs font-bold">
        Помилка 404
      </div>
      <h1 className="text-3xl font-extrabold text-brand-dark">Сторінку не знайдено</h1>
      <p className="text-sm text-brand-dark/75">
        Схоже, такої сторінки не існує або посилання застаріло. Поверніться на головну або до
        каталогу знижок.
      </p>
      <div className="flex items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-dark text-white text-sm font-semibold hover:bg-[#09593E] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          На головну
        </Link>
        <Link
          to="/discounts"
          className="px-5 py-2.5 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold hover:bg-[#99C827] transition-colors"
        >
          До знижок
        </Link>
      </div>
    </div>
  );
};
