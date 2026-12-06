import { OrderStatus, UserRole } from '../types';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Очікує підтвердження',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  processing: {
    label: 'В обробці',
    badgeClass: 'bg-brand-mint text-brand-dark border-brand-dark/15',
  },
  shipped: {
    label: 'Передано в доставку',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  delivered: {
    label: 'Виконано',
    badgeClass: 'bg-brand-lime/40 text-brand-dark border-brand-dark/20',
  },
  cancelled: {
    label: 'Скасовано',
    badgeClass: 'bg-red-50 text-[#991B1B] border-red-200',
  },
};

export const ROLE_META: Record<UserRole, { label: string; route: string }> = {
  customer: { label: 'Покупець', route: '/profile' },
  shop_admin: { label: 'Адмін магазину', route: '/shop-admin' },
  admin: { label: 'Головний адмін', route: '/admin' },
};
