import React from 'react';
import { LocateFixed, Scale, SlidersHorizontal } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Дозволь доступ до місцезнаходження',
    description: 'Або обери місто чи район вручну, щоб бачити магазини поруч.',
    icon: LocateFixed,
  },
  {
    number: '02',
    title: 'Обери потрібні товари або категорії',
    description: 'Шукай за назвою чи переглядай знижки у 10 категоріях.',
    icon: SlidersHorizontal,
  },
  {
    number: '03',
    title: 'Порівняй пропозиції та знайди вигідні покупки поруч',
    description: 'Зіставляй ціни в АТБ, Сільпо, Близенько, Рукавичці та Аврорі.',
    icon: Scale,
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 bg-brand-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">
            Як це працює?
          </h2>
          <p className="text-sm sm:text-base text-[#4E6358] mt-2">
            Три прості кроки для швидкого пошуку вигідних покупок щодня.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="bg-white rounded-2xl border border-[#E2E8DF] p-6 sm:p-7 flex flex-col gap-5"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-brand-mint flex items-center justify-center text-brand-dark">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-[#4E6358]/60">{step.number}</span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-brand-dark leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#4E6358] leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
