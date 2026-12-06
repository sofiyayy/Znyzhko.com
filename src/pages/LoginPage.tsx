import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useAuth } from '../context/AuthContext';
import { ROLE_META } from '../utils/orderStatus';

const DEMO_ACCOUNTS = [
  { label: 'Покупець', email: 'customer@znyzhko.com', pass: 'Customer123!' },
  { label: 'Адмін магазину', email: 'shop@znyzhko.com', pass: 'Shop123!' },
  { label: 'Головний адмін', email: 'admin@znyzhko.com', pass: 'Admin123!' },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email, password);
      navigate(from || ROLE_META[user.role].route, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Помилка входу');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={[{ label: 'Вхід' }]} />

      <div className="max-w-md mx-auto bg-white rounded-2xl border border-[#E2E8DF] p-6 sm:p-8 space-y-6 shadow-card">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold text-brand-dark">Вхід у Znyzhko.com</h1>
          <p className="text-sm text-[#4E6358]">
            Увійдіть, щоб оформлювати замовлення та керувати кабінетом.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Електронна пошта
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@znyzhko.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8DF] bg-brand-surface/50 text-sm text-brand-dark focus:outline-none focus:bg-white focus:border-brand-dark"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-brand-dark mb-1.5">
              Пароль
            </label>
            <input
              id="login-password"
              type="password"
              required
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
            <LogIn className="w-4 h-4 text-brand-lime" />
            {submitting ? 'Вхід...' : 'Увійти'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E2E8DF] space-y-2.5">
          <p className="text-xs font-semibold text-[#4E6358]">Тестові акаунти (швидкий вхід):</p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-brand-surface hover:bg-brand-mint border border-[#E2E8DF] text-xs font-semibold text-brand-dark transition-colors"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-center text-[#4E6358]">
          Немає акаунта?{' '}
          <Link to="/register" className="font-bold text-brand-dark hover:underline">
            Зареєструватися
          </Link>
        </p>
      </div>
    </div>
  );
};
