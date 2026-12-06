import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Compass, PiggyBank, Users } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      <Breadcrumbs items={[{ label: 'Про нас' }]} />
      <section className="max-w-3xl space-y-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
          Про Znyzhko.com
        </h1>
        <p className="text-base sm:text-lg text-[#3B5246] leading-relaxed">
          Znyzhko.com — це сервіс для пошуку вигідних пропозицій на продукти харчування поруч.
          Ми об’єднуємо акції популярних торгових мереж у чистому інтерфейсі, щоб планувати
          покупки було просто та зручно.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-7 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-mint text-brand-dark flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-brand-dark">Яку проблему вирішує сервіс</h2>
          <p className="text-sm text-[#4E6358] leading-relaxed">
            Замість перегляду десятків паперових каталогів і різних сайтів, покупець бачить
            знижки в одному місці з урахуванням відстані до найближчого магазину.
          </p>
        </div>

        <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-7 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-mint text-brand-dark flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-brand-dark">Для кого створено платформу</h2>
          <p className="text-sm text-[#4E6358] leading-relaxed">
            Сервіс орієнтований на молодь, студентів, сім’ї та всіх, хто хоче раціонально
            витрачати бюджет на щоденні покупки.
          </p>
        </div>

        <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-7 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-mint text-brand-dark flex items-center justify-center">
            <PiggyBank className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-brand-dark">Основні переваги</h2>
          <ul className="text-sm text-[#4E6358] space-y-1.5 list-disc list-inside">
            <li>Порівняння цін у мережах АТБ, Сільпо, Близенько, Рукавичка та Аврора</li>
            <li>Сортування за знижкою, найнижчою ціною та відстанню</li>
            <li>Список покупок із підрахунком орієнтовної економії</li>
          </ul>
        </div>

        <div className="bg-brand-mint/60 rounded-2xl border border-[#E2E8DF] p-7 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-white text-brand-dark flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-brand-dark">Демонстраційний етап та API</h2>
          <p className="text-sm text-[#3B5246] leading-relaxed">
            Зараз сервіс працює на демонстраційному наборі тестових товарів і координат.
            Архітектура сервісного шару (
            <code className="px-1.5 py-0.5 rounded bg-white text-brand-dark font-mono text-xs">
              catalogService
            </code>
            ) підготовлена для підключення реальних API магазинів у майбутньому.
          </p>
        </div>
      </section>

      <div className="bg-brand-dark text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-extrabold">Переглянути актуальний демо-каталог</h2>
          <p className="text-sm text-white/75 mt-1">
            Оберіть категорію, порівняйте ціни та перевірте магазини на карті.
          </p>
        </div>
        <Link
          to="/discounts"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-lime hover:bg-[#99C827] text-brand-dark text-sm font-bold transition-colors shrink-0"
        >
          Знайти знижки
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
