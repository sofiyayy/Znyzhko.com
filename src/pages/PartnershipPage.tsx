import React, { useState } from 'react';
import { Eye, Info, Megaphone, Users } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';

interface PartnerFormState {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  message: string;
}

type FormErrors = Partial<Record<keyof PartnerFormState, string>>;

const PARTNER_BENEFITS = [
  {
    title: 'Залучення нових клієнтів',
    description:
      'Покупці поруч бачать ваші акції саме під час планування щоденного візиту до магазину.',
    icon: Users,
  },
  {
    title: 'Реклама пропозицій',
    description:
      'Акційні товари помітно виділяються у каталозі та привертають увагу зацікавлених покупців.',
    icon: Megaphone,
  },
  {
    title: 'Збільшення видимості магазину',
    description:
      'Точки вашої мережі відображаються на інтерактивній карті з переліком пропозицій.',
    icon: Eye,
  },
];

export const PartnershipPage: React.FC = () => {
  const [form, setForm] = useState<PartnerFormState>({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (form.companyName.trim().length < 2) {
      nextErrors.companyName = 'Вкажіть назву компанії або магазину (щонайменше 2 символи).';
    }
    if (form.contactPerson.trim().length < 2) {
      nextErrors.contactPerson = 'Вкажіть ім’я контактної особи.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Введіть коректну електронну пошту.';
    }
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (phoneDigits.length < 9 || phoneDigits.length > 13) {
      nextErrors.phone = 'Введіть коректний номер телефону (9–13 цифр).';
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = 'Опишіть запит детальніше (щонайменше 10 символів).';
    }

    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setDemoSubmitted(true);
    } else {
      setDemoSubmitted(false);
    }
  };

  const handleFieldChange = (field: keyof PartnerFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (demoSubmitted) {
      setDemoSubmitted(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      <Breadcrumbs items={[{ label: 'Співпраця' }]} />
      <section className="max-w-2xl space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
          Співпраця для магазинів і партнерів
        </h1>
        <p className="text-base text-[#4E6358] leading-relaxed">
          Допомагаємо продуктовим магазинам збільшувати видимість пропозицій та залучати
          покупців поруч.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PARTNER_BENEFITS.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <div
              key={benefit.title}
              className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-6 space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-mint text-brand-dark flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-brand-dark">{benefit.title}</h2>
              <p className="text-sm text-[#4E6358] leading-relaxed">{benefit.description}</p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-2xl font-extrabold text-brand-dark">Заявка на партнерство</h2>
          <p className="text-sm text-[#4E6358] leading-relaxed">
            Заповніть форму, щоб перевірити валідацію партнерського запиту.
          </p>
          <div className="p-4 rounded-2xl bg-brand-mint/70 border border-[#E2E8DF] text-xs text-brand-dark leading-relaxed flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Сервер та поштовий сервіс наразі не підключені — форма працює в демонстраційному
              режимі.
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8DF] p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="partner-company" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Назва компанії або магазину *
              </label>
              <input
                id="partner-company"
                type="text"
                value={form.companyName}
                onChange={(e) => handleFieldChange('companyName', e.target.value)}
                placeholder="Наприклад: «Свіжі продукти»"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-[#991B1B]">{errors.companyName}</p>
              )}
            </div>

            <div>
              <label htmlFor="partner-person" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Контактна особа *
              </label>
              <input
                id="partner-person"
                type="text"
                value={form.contactPerson}
                onChange={(e) => handleFieldChange('contactPerson', e.target.value)}
                placeholder="Ім’я та прізвище"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
              {errors.contactPerson && (
                <p className="mt-1 text-xs text-[#991B1B]">{errors.contactPerson}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="partner-email" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Електронна пошта *
              </label>
              <input
                id="partner-email"
                type="email"
                value={form.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                placeholder="name@company.example"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
              {errors.email && <p className="mt-1 text-xs text-[#991B1B]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="partner-phone" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Номер телефону *
              </label>
              <input
                id="partner-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                placeholder="+380 (XX) XXX-XX-XX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
              {errors.phone && <p className="mt-1 text-xs text-[#991B1B]">{errors.phone}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="partner-message" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Повідомлення *
            </label>
            <textarea
              id="partner-message"
              rows={4}
              value={form.message}
              onChange={(e) => handleFieldChange('message', e.target.value)}
              placeholder="Розкажіть про ваші магазини та формат співпраці..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
            {errors.message && <p className="mt-1 text-xs text-[#991B1B]">{errors.message}</p>}
          </div>

          {demoSubmitted && (
            <div className="p-4 rounded-xl bg-brand-mint border border-brand-dark/20 text-xs sm:text-sm text-brand-dark space-y-1">
              <div className="font-bold">
                Перевірку полів пройдено (демонстраційний режим)
              </div>
              <p>
                Надсилання заявки наразі доступне лише в демонстраційному режимі — форма ще не
                підключена до сервера або поштового сервісу.
              </p>
            </div>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-dark hover:bg-[#09593E] text-white text-sm font-bold transition-colors"
          >
            Надіслати заявку (демо)
          </button>
        </form>
      </section>
    </div>
  );
};
