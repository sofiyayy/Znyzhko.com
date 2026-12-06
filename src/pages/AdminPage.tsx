import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, Loader2, LogOut, Package, ShoppingBag, Store, Users } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { AdminStats, User, UserRole } from '../types';
import { formatPrice } from '../utils/format';
import { ROLE_META } from '../utils/orderStatus';

export const AdminPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiRequest<{ users: User[] }>('/admin/users'),
      apiRequest<{ stats: AdminStats }>('/admin/stats'),
    ])
      .then(([uRes, sRes]) => {
        if (!active) return;
        setUsers(uRes.users);
        setStats(sRes.stats);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Помилка завантаження адмін-даних');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRoleChange = async (userId: number, role: UserRole) => {
    setError(null);
    try {
      const res = await apiRequest<{ user: User }>(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося змінити роль');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={[{ label: 'Адмін-панель' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8DF]">
        <div>
          <span className="inline-flex px-2.5 py-1 rounded-lg bg-brand-dark text-brand-lime text-xs font-bold mb-2">
            Головний адміністратор
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark">
            Загальне управління платформою
          </h1>
          <p className="text-sm text-[#4E6358] mt-1">{user?.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <Link
            to="/shop-admin"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-mint text-brand-dark text-sm font-semibold hover:bg-[#DFECCF]"
          >
            <Store className="w-4 h-4" />
            Товари та замовлення
          </Link>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8DF] bg-white hover:bg-red-50 text-brand-dark hover:text-[#991B1B] text-sm font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Вийти
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-sm text-[#4E6358] flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Завантаження статистики...
        </div>
      ) : (
        <>
          {stats && (
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#4E6358]">
                  <span>Користувачів</span>
                  <Users className="w-4 h-4 text-brand-dark" />
                </div>
                <div className="text-2xl font-extrabold text-brand-dark">{stats.usersTotal}</div>
              </div>

              <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#4E6358]">
                  <span>Товарів у каталозі</span>
                  <Package className="w-4 h-4 text-brand-dark" />
                </div>
                <div className="text-2xl font-extrabold text-brand-dark">{stats.productsTotal}</div>
              </div>

              <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#4E6358]">
                  <span>Замовлень</span>
                  <ShoppingBag className="w-4 h-4 text-brand-dark" />
                </div>
                <div className="text-2xl font-extrabold text-brand-dark">{stats.ordersTotal}</div>
              </div>

              <div className="bg-brand-mint/70 rounded-2xl border border-[#E2E8DF] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-brand-dark">
                  <span>Оборот (без скасованих)</span>
                  <BarChart3 className="w-4 h-4 text-brand-dark" />
                </div>
                <div className="text-2xl font-extrabold text-brand-dark">
                  {formatPrice(stats.totalRevenue)}
                </div>
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-brand-dark">Користувачі та ролі</h2>
            <div className="bg-white rounded-2xl border border-[#E2E8DF] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-brand-surface border-b border-[#E2E8DF] text-xs text-[#4E6358]">
                    <th className="py-3.5 px-4">ID</th>
                    <th className="py-3.5 px-4">Ім’я</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Телефон</th>
                    <th className="py-3.5 px-4">Роль</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8DF]">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-brand-surface/40">
                      <td className="py-3 px-4 text-xs text-[#4E6358]">#{u.id}</td>
                      <td className="py-3 px-4 font-bold text-brand-dark">{u.name}</td>
                      <td className="py-3 px-4 text-xs text-[#4E6358]">{u.email}</td>
                      <td className="py-3 px-4 text-xs text-[#4E6358]">{u.phone || '—'}</td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          disabled={u.id === user?.id}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                          className="px-3 py-1.5 rounded-xl border border-[#E2E8DF] bg-brand-surface text-xs font-semibold text-brand-dark disabled:opacity-60"
                        >
                          {(Object.keys(ROLE_META) as UserRole[]).map((role) => (
                            <option key={role} value={role}>
                              {ROLE_META[role].label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
