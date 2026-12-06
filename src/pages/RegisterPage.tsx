import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useAuth } from '../context/AuthContext';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register({ name, email, password, phone, address });
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Помилка реєстрації');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={[{ label: 'Реєстрація' }]} />

      <div className="max-w-md mx-auto bg-white rounded-2xl border border-[#E2E8DF] p-6 sm:p-8 space-y-6 shadow-card">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold text-brand-dark">Реєстрація покупця</h1>
          <p className="text-sm text-[#4E6358]">
            Створіть акаунт для замовлень, списку обраного та збереження адреси.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Ім’я *
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Іван Петренко"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Електронна пошта *
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Телефон
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+380671234567"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
            </div>

            <div>
              <label htmlFor="reg-address" className="block text-xs font-semibold text-brand-dark mb-1.5">
                Місто / адреса
              </label>
              <input
                id="reg-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="м. Львів, вул. ..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Пароль (від 6 символів) *
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-dark hover:bg-[#09593E] disabled:opacity-60 text-white text-sm font-bold transition-colors"
          >
            <UserPlus className="w-4 h-4 text-brand-lime" />
            {submitting ? 'Реєстрація...' : 'Створити акаунт'}
          </button>
        </form>

        <p className="text-xs text-center text-[#4E6358]">
          Вже маєте акаунт?{' '}
          <Link to="/login" className="font-bold text-brand-dark hover:underline">
            Увійти
          </Link>
        </p>
      </div>
    </div>
  );
};
