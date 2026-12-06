import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection } from '../components/FaqSection';

interface ContactFormState {
  name: string;
  email: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactFormState, string>>;

export const ContactsPage: React.FC = () => {
  const [form, setForm] = useState<ContactFormState>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const validate = (): ContactErrors => {
    const nextErrors: ContactErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Введіть ваше ім’я (щонайменше 2 символи).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Введіть коректну електронну пошту.';
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = 'Повідомлення має містити щонайменше 10 символів.';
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

  const handleFieldChange = (field: keyof ContactFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (demoSubmitted) {
      setDemoSubmitted(false);
    }
  };

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
        <Breadcrumbs items={[{ label: 'Контакти' }]} />
        <div className="max-w-2xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
            Контакти
          </h1>
          <p className="text-base text-[#4E6358] leading-relaxed">
            Зворотний зв’язок щодо роботи сервісу Znyzhko.com та відповіді на поширені запитання.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-6 space-y-2.5">
              <h2 className="text-base font-bold text-brand-dark">Демонстраційний статус</h2>
              <p className="text-sm text-[#4E6358] leading-relaxed">
                Реальні контактні реквізити компанії не вигадуються на етапі прототипу та будуть
                опубліковані після офіційного запуску сервісу.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-brand-mint/70 border border-[#E2E8DF] text-xs text-brand-dark leading-relaxed flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Форма виконує клієнтську валідацію даних і працює в демонстраційному режимі без
                надсилання на сервер.
              </span>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8DF] p-6 sm:p-8 space-y-5"
          >
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Ім’я *
              </label>
              <input
                id="contact-name"
                type="text"
                value={form.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                placeholder="Ваше ім’я"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
              {errors.name && <p className="mt-1 text-xs text-[#991B1B]">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Електронна пошта *
              </label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
              {errors.email && <p className="mt-1 text-xs text-[#991B1B]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Повідомлення *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={form.message}
                onChange={(e) => handleFieldChange('message', e.target.value)}
                placeholder="Ваше запитання або пропозиція..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
              {errors.message && <p className="mt-1 text-xs text-[#991B1B]">{errors.message}</p>}
            </div>

            {demoSubmitted && (
              <div className="p-4 rounded-xl bg-brand-mint border border-brand-dark/20 text-xs sm:text-sm text-brand-dark space-y-1">
                <div className="font-bold">
                  Валідацію пройдено (демонстраційний режим)
                </div>
                <p>
                  Надсилання повідомлення наразі доступне лише в демонстраційному режимі, оскільки
                  сервер або поштовий сервіс ще не підключений.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-dark hover:bg-[#09593E] text-white text-sm font-bold transition-colors"
            >
              Надіслати (демо)
            </button>
          </form>
        </div>
      </div>

      <FaqSection id="faq" />
    </div>
  );
};
